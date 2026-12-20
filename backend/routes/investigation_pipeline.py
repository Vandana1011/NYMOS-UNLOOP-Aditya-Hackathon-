"""Frontend investigation endpoints backed by the existing analysis engines."""

from __future__ import annotations

import ipaddress
import importlib.util
import http.client
import os
import re
import socket
import tempfile
import uuid
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

from fastapi import APIRouter, Depends, HTTPException, Request
from starlette.datastructures import UploadFile

from backend.engines.intelligence.persuasion_engine import investigate_persuasion
from backend.engines.intelligence.voice_engine import build_voice_response
from backend.engines.intelligence.claim_engine import analyze_claim
from backend.engines.investigation.smart_input import extract_product_details
from backend.config import settings
from backend.security.dependencies import get_current_user

router = APIRouter(prefix="/investigations", tags=["Investigation pipeline"])
MAX_IMAGE_BYTES = 8 * 1024 * 1024
# Modern product pages often embed structured product/review data in HTML.
# Keep retrieval bounded, but allow ordinary storefront pages through.
MAX_PAGE_BYTES = 4_000_000


class _PageText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts: list[str] = []
        self.hidden = 0
        self.title: list[str] = []
        self.in_title = False

    def handle_starttag(self, tag, attrs):
        if tag in {"script", "style", "noscript", "svg"}:
            self.hidden += 1
        elif tag == "title":
            self.in_title = True

    def handle_endtag(self, tag):
        if tag in {"script", "style", "noscript", "svg"} and self.hidden:
            self.hidden -= 1
        elif tag == "title":
            self.in_title = False

    def handle_data(self, data):
        value = data.strip()
        if not value:
            return
        if self.in_title:
            self.title.append(value)
        if not self.hidden:
            self.parts.append(value)


def _safe_public_url(value: str):
    try:
        parsed = urlsplit(value.strip())
        if parsed.scheme not in {"http", "https"} or not parsed.hostname:
            raise ValueError
        if parsed.username or parsed.password:
            raise ValueError
        if parsed.port not in {None, 80, 443}:
            raise ValueError
        if (parsed.scheme == "https" and parsed.port == 80) or (parsed.scheme == "http" and parsed.port == 443):
            raise ValueError
        host = parsed.hostname
        port = parsed.port or (443 if parsed.scheme == "https" else 80)
        addresses = list(dict.fromkeys(item[4][0] for item in socket.getaddrinfo(host, port, type=socket.SOCK_STREAM)))
        if not addresses or any(not ipaddress.ip_address(ip).is_global for ip in addresses):
            raise ValueError
        return parsed, addresses[0]
    except (ValueError, OSError):
        raise HTTPException(status_code=422, detail="Enter a public HTTP or HTTPS URL.")


def _fetch_page(url: str) -> tuple[str, str]:
    parsed, address = _safe_public_url(url)
    port = parsed.port or (443 if parsed.scheme == "https" else 80)

    class _PinnedHTTPConnection(http.client.HTTPConnection):
        def connect(self):
            self.sock = socket.create_connection((address, port), timeout=8)

    class _PinnedHTTPSConnection(http.client.HTTPSConnection):
        def connect(self):
            raw_socket = socket.create_connection((address, port), timeout=8)
            self.sock = self._context.wrap_socket(raw_socket, server_hostname=parsed.hostname)

    connection_type = _PinnedHTTPSConnection if parsed.scheme == "https" else _PinnedHTTPConnection
    connection = connection_type(parsed.hostname, port, timeout=8)
    path = parsed.path or "/"
    if parsed.query:
        path += "?" + parsed.query
    try:
        connection.request("GET", path, headers={"Host": parsed.netloc, "User-Agent": "UNLOOP/1.0 (consumer ad analysis)"})
        response = connection.getresponse()
        if response.status != 200:
            raise HTTPException(status_code=422, detail="The page did not return a successful response.")
        content_type = response.getheader("Content-Type", "") or ""
        if "text/html" not in content_type.lower():
            raise HTTPException(status_code=422, detail="The URL must point to an HTML page.")
        body = response.read(MAX_PAGE_BYTES + 1)
        if len(body) > MAX_PAGE_BYTES:
            raise HTTPException(status_code=413, detail="The page is too large to analyze.")
        charset = "utf-8"
        match = re.search(r"charset=([\w.-]+)", content_type, re.IGNORECASE)
        if match:
            charset = match.group(1)
        markup = body.decode(charset, errors="replace")
    except HTTPException:
        raise
    except (TimeoutError, OSError, http.client.HTTPException, UnicodeError) as error:
        raise HTTPException(status_code=422, detail="Could not safely retrieve that page.") from error
    finally:
        connection.close()

    parser = _PageText()
    parser.feed(markup)
    text = " ".join(parser.parts)
    if not text:
        raise HTTPException(status_code=422, detail="No readable page text was found.")
    return text[:30_000], " ".join(parser.title)


async def _read_form_image(file: UploadFile) -> str:
    suffix = Path(file.filename or "image.png").suffix.lower()
    if suffix not in {".png", ".jpg", ".jpeg", ".webp"}:
        raise HTTPException(status_code=415, detail="Use a PNG, JPEG, or WebP image.")
    contents = await file.read(MAX_IMAGE_BYTES + 1)
    if not contents or len(contents) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Image must be between 1 byte and 8 MB.")
    try:
        from PIL import Image
        import pytesseract
        if os.getenv("TESSERACT_CMD"):
            pytesseract.pytesseract.tesseract_cmd = os.environ["TESSERACT_CMD"]

        temp_path = None
        try:
            with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as temp:
                temp.write(contents)
                temp_path = Path(temp.name)
            with Image.open(temp_path) as image:
                return pytesseract.image_to_string(image).strip()
        finally:
            if temp_path is not None:
                temp_path.unlink(missing_ok=True)
    except ImportError as error:
        raise HTTPException(status_code=503, detail="Image OCR dependencies are not installed.") from error
    except Exception as error:
        raise HTTPException(status_code=503, detail="Image OCR is unavailable; check the Tesseract installation.") from error


def _analysis(text: str, input_type: str, product_name: str | None = None, source_url: str | None = None):
    if not text.strip():
        raise HTTPException(status_code=422, detail="No readable advertisement text was provided.")
    text = text[:30_000]
    product = extract_product_details(text)
    persuasion = investigate_persuasion(text)
    claim_result = None
    evidence_ready = (
        all((settings.ORACLE_USER, settings.ORACLE_PASSWORD, settings.ORACLE_DSN))
        and importlib.util.find_spec("sentence_transformers") is not None
    )
    if evidence_ready:
        try:
            claim_result = analyze_claim(
                text,
                {"product_name": product_name or product.get("product_name")},
            )
        except Exception:
            # Keep the persuasion/OCR findings available when the evidence
            # index is unavailable. The response remains partial.
            claim_result = None
    try:
        voice = build_voice_response(persuasion, "en")
    except Exception:
        voice = {"voice_message": "Review the advertisement evidence before deciding. The final decision is yours.", "locale": "en-IN", "intervention_required": persuasion["intervention_required"]}

    explanations = {
        "urgency": "Time-limited wording can pressure shoppers to decide quickly.",
        "scarcity": "Low-stock wording can raise the perceived cost of waiting.",
        "fomo": "Loss-framed wording can create fear of missing an opportunity.",
        "social_proof": "Popularity claims need an independent source.",
        "emotional_appeal": "Emotional wording can affect purchasing decisions.",
        "fake_discount": "Historical prices are needed to verify a reference-price claim.",
    }
    techniques = []
    for name, result in persuasion["techniques"].items():
        triggers = [item["text"] for item in result.get("trigger_evidence", [])]
        detected = result["status"] == "detected"
        if name == "fake_discount" and re.search(r"\b(?:was|mrp|original(?:ly)?)\s*[:₹]?[\s₹]*\d[\d,.]*|\d+\s*%\s*off", text, re.IGNORECASE):
            detected = True
            triggers.append("Reference price or discount shown; historical prices not checked")
        techniques.append({"id": name, "detected": detected, "triggerWords": triggers, "explanation": explanations.get(name, "Review this signal with the underlying evidence.")})

    status_map = {
        "supported_by_evidence": "supported",
        "needs_verification": "needs_verification",
        "likely_misleading": "likely_misleading",
    }
    claim_status = status_map.get((claim_result or {}).get("claim_status"), "needs_verification")
    claim_explanation = (claim_result or {}).get(
        "explanation", "This claim has not been checked against a verified, product-specific source."
    )
    claims = [{
        "id": str(uuid.uuid4()), "originalClaim": text[:500], "status": claim_status,
        "explanation": claim_explanation,
    }]
    missing = list((claim_result or {}).get("missing_information", []))
    if not claim_result:
        missing.append("Independent sources relevant to each claim")
    missing.append("Product identity and packaging details")
    if persuasion["pending_verification"]:
        missing.append("Evidence needed to resolve detected marketing signals")
    observed = [text[:1000]]
    rag_available = bool(claim_result) and claim_result.get("reason_code") != "source_unavailable"
    return {
        "id": str(uuid.uuid4()), "createdAt": datetime.now(timezone.utc).isoformat(),
        "inputType": input_type, "isDemo": False, "isPartial": True,
        "pipelineStatus": {"ocr": "complete" if input_type == "screenshot" else "unavailable", "mlPersuasion": "complete", "ragEvidence": "complete" if rag_available else "unavailable", "llmSummary": "unavailable"},
        "productName": product_name or product.get("product_name"),
        "extractedText": text, "context": f"Analysis of text observed in the submitted advertisement.{f' Source URL: {source_url}' if source_url else ''}",
        "advertisingIntent": "Not independently determined.",
        "advertisedPrice": float(product["price"].replace(",", "")) if product.get("price") else None,
        "advertisedDiscountPct": int(product["discount"].rstrip("%")) if product.get("discount") else None,
        "influenceScore": persuasion["influence_score"], "voice_message": voice["voice_message"],
        "locale": voice.get("locale", "en-IN"), "intervention_required": persuasion["intervention_required"],
        "observedInfo": observed, "verifiedInfo": [claim_explanation] if claim_status == "supported" else [], "missingEvidence": list(dict.fromkeys(missing)),
        "claims": claims, "persuasionTechniques": techniques, "emotionalCues": [],
    }


@router.post("/text")
async def investigate_text(request: Request, _user: dict = Depends(get_current_user)):
    if "multipart/form-data" in request.headers.get("content-type", ""):
        form = await request.form()
        raw_text = form.get("text", "")
        text = raw_text if isinstance(raw_text, str) else ""
        for key in ("frontImage", "backImage"):
            image = form.get(key)
            if isinstance(image, UploadFile) and image.filename:
                text += "\n" + await _read_form_image(image)
    else:
        body = await request.json()
        raw_text = body.get("text", "")
        text = raw_text if isinstance(raw_text, str) else ""
    return _analysis(text, "text")


@router.post("/screenshot")
async def investigate_screenshot(request: Request, _user: dict = Depends(get_current_user)):
    form = await request.form()
    image = form.get("file")
    if not isinstance(image, UploadFile) or not image.filename:
        raise HTTPException(status_code=422, detail="Upload an advertisement screenshot.")
    text = await _read_form_image(image)
    for key in ("frontImage", "backImage"):
        extra = form.get(key)
        if isinstance(extra, UploadFile) and extra.filename:
            text += "\n" + await _read_form_image(extra)
    if not text:
        raise HTTPException(status_code=422, detail="No readable text was found in the image.")
    return _analysis(text, "screenshot")


@router.post("/url")
async def investigate_url(request: Request, _user: dict = Depends(get_current_user)):
    image_context = ""
    if "multipart/form-data" in request.headers.get("content-type", ""):
        form = await request.form()
        raw_url = form.get("url", "")
        url = raw_url if isinstance(raw_url, str) else ""
        for key in ("frontImage", "backImage"):
            image = form.get(key)
            if isinstance(image, UploadFile) and image.filename:
                image_context += "\n" + await _read_form_image(image)
    else:
        body = await request.json()
        raw_url = body.get("url", "")
        url = raw_url if isinstance(raw_url, str) else ""
    text, title = _fetch_page(url)
    if image_context.strip():
        text += "\nProduct packaging text: " + image_context.strip()
    return _analysis(text, "url", product_name=title or None, source_url=url)
