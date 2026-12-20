
from backend.engines.schemas import ExtractionResponse
from backend.engines.investigation.adapter import (
    build_evidence,
    register_evidence_record,
    save_extraction_summary,
)
from backend.engines.investigation.url_extraction import extract_url_details


def run_investigation_pipeline(
    investigation_id,
    product_name=None,
    product_url=None,
    claim_text=None,
):
    """
    Build and persist an extraction response from supplied inputs.

    This pipeline does not fetch webpages, perform OCR, or verify claims.
    """

    evidence_records = []
    field_evidence = {}
    claims = []

    url = str(product_url) if product_url else None

    product = {
        "name": product_name,
        "submitted_url": url,
        "identity_status": "user_supplied_unverified",
    }

    # 1. Record the user-submitted product name.
    if isinstance(product_name, str) and product_name.strip():
        evidence = build_evidence(
            evidence_type="product_identity_input",
            source_type="user_input",
            source_title="User-submitted product details",
            passage_text=f"User-provided product name: {product_name.strip()}",
            synthetic=False,
        )

        evidence_records.append(evidence)
        field_evidence["product.name"] = [evidence["evidence_id"]]

    # 2. Parse the submitted URL. This does not fetch its webpage.
    if url:
        url_details = extract_url_details(url)

        if url_details.get("status") != "invalid_url":
            domain = url_details["domain"]
            path = url_details["path"]

            evidence = build_evidence(
                evidence_type="product_url_reference",
                source_type="product_page",
                source_title=f"Submitted URL reference: {domain}",
                passage_text=(
                    f"User-submitted URL: {url}\n"
                    f"Parsed domain: {domain}\n"
                    f"Parsed path: {path}\n"
                    "Page content has not been fetched or verified."
                ),
                source_reference=url,
                source_url=url,
                synthetic=False,
            )

            evidence_records.append(evidence)
            field_evidence["product.url"] = [evidence["evidence_id"]]

    # 3. Preserve the submitted claim as an unverified assertion.
    if isinstance(claim_text, str) and claim_text.strip():
        evidence = build_evidence(
            evidence_type="user_claim",
            source_type="user_input",
            source_title="User-submitted claim",
            passage_text=f"Submitted claim: {claim_text.strip()}",
            synthetic=False,
        )

        evidence_records.append(evidence)

        claims.append({
            "text": claim_text.strip(),
            "status": "needs_verification",
            "evidence_ids": [evidence["evidence_id"]],
        })

    # 4. Register each evidence record independently.
    registration_errors = []
    registered_evidence = []

    for evidence in evidence_records:
        try:
            register_evidence_record(evidence, investigation_id)
            registered_evidence.append(evidence)
        except Exception as error:
            registration_errors.append({
                "evidence_id": evidence["evidence_id"],
                "error_type": type(error).__name__,
            })

    # 5. Reference only successfully registered evidence.
    registered_ids = {
        item["evidence_id"] for item in registered_evidence
    }

    field_evidence = {
        field: [
            evidence_id
            for evidence_id in evidence_ids
            if evidence_id in registered_ids
        ]
        for field, evidence_ids in field_evidence.items()
    }

    for claim in claims:
        claim["evidence_ids"] = [
            evidence_id
            for evidence_id in claim["evidence_ids"]
            if evidence_id in registered_ids
        ]

    extraction_status = (
        "partial" if registration_errors else "completed"
    )

    response = ExtractionResponse(
        product=product,
        claims=claims,
        evidence=registered_evidence,
        field_evidence=field_evidence,
        verification={
            "status": "pending",
            "authenticity_confirmed": False,
            "disclaimer": (
                "Submitted information is not independently verified. "
                "Product webpage content has not been fetched."
            ),
        },
        extraction_status=extraction_status,
        registration_errors=registration_errors,
    )

    save_extraction_summary(
        investigation_id,
        response,
        extraction_status=extraction_status,
    )

    return response
