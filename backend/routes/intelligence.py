
from pathlib import Path
from typing import Literal

from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

load_dotenv(Path(__file__).resolve().parents[2] / ".env")

from backend.security.dependencies import get_current_user

from backend.engines.intelligence.claim_engine import (
    ProductContext,
    ProductEvidence,
    analyze_claim,
)

from backend.engines.intelligence.claim_herd_engine import (
    screen_claim_privacy,
    detect_repeated_claims,
)

from backend.engines.intelligence.persuasion_engine import (
    investigate_persuasion,
)

from backend.engines.intelligence.voice_engine import (
    generate_voice_message,
)

from backend.engines.intelligence.product_identity_engine import (
    ProductIdentity,
    build_product_identity_report,
)

from backend.knowledge_base.vector_search import search_evidence


router = APIRouter(
    prefix="/intelligence",
    tags=["Intelligence"],
)


class ClaimHerdRecord(BaseModel):
    ad_id: str = Field(min_length=1)
    claim: str = Field(min_length=1)
    category: str = Field(min_length=1)
    topic: str = Field(min_length=1)


class IntelligenceRequest(BaseModel):
    claim_text: str = Field(min_length=1)
    product_context: ProductContext
    extracted_evidence: list[ProductEvidence] = Field(default_factory=list)
    language: Literal["en", "te", "hi"] = "en"
    claim_herd_records: list[ClaimHerdRecord] = Field(
        default_factory=list,
        max_length=500,
    )

    product_identity: ProductIdentity | None = None
    product_reference: ProductIdentity | None = None
    include_identity_regulatory_evidence: bool = False


@router.post("/analyze")
def analyze_intelligence(
    request: IntelligenceRequest,
    current_user: dict = Depends(get_current_user),
):
    try:
        claim_result = analyze_claim(
            claim_text=request.claim_text,
            product_context=request.product_context.model_dump(),
            extracted_evidence=[
                item.model_dump()
                for item in request.extracted_evidence
            ],
        )

        persuasion_result = investigate_persuasion(request.claim_text)
        influence_score = persuasion_result.get("influence_score", 0)

        pending_verification = (
            claim_result.get("verification_status") != "verified"
            or bool(persuasion_result.get("pending_verification"))
        )

        voice_result = generate_voice_message(
            influence_score=influence_score,
            language=request.language,
            pending_verification=pending_verification,
        )

        eligible_records = []
        excluded_records = []

        for record in request.claim_herd_records:
            privacy_result = screen_claim_privacy(record.claim)

            if privacy_result["eligible_for_hashing"]:
                eligible_records.append(record.model_dump())
            else:
                excluded_records.append({
                    "status": "excluded_for_privacy",
                    "detected_types": privacy_result["detected_types"],
                })

        repeated_claims = (
            detect_repeated_claims(eligible_records)
            if eligible_records
            else []
        )

        response = {
            "status": "success",
            "claim_analysis": claim_result,
            "persuasion_analysis": persuasion_result,
            "voice_response": voice_result,
            "claim_herd_analysis": {
                "records_received": len(request.claim_herd_records),
                "records_eligible": len(eligible_records),
                "records_excluded": len(excluded_records),
                "excluded_records": excluded_records,
                "repeated_claims": repeated_claims,
                "scope": "Submitted batch only; no persistent cross-ad tracking.",
            },
        }

        # Optional Product Identity analysis
        if request.product_identity is not None:
            regulatory_result = None

            if request.include_identity_regulatory_evidence:
                category = (
                    request.product_identity.category or ""
                ).strip().casefold()

                if category in {"food", "cosmetics"}:
                    fallback_queries = (
                        build_product_identity_report(
                            request.product_identity
                        ).get("fallback_queries", {})
                    )

                    queries = fallback_queries.get(
                        "regulatory_queries", []
                    )

                    if queries:
                        raw_result = search_evidence(
                            query=queries[0],
                            top_k=5,
                            include_demo=False,
                            filters={"product_category": category},
                        )

                        regulatory_result = {
                            **raw_result,
                            "retrieval_status": (
                                "error"
                                if raw_result.get("error")
                                else "success"
                                if raw_result.get("total_results", 0) > 0
                                else "no_results"
                            ),
                        }

            response["product_identity_analysis"] = (
                build_product_identity_report(
                    product=request.product_identity,
                    reference=request.product_reference,
                    regulatory_result=regulatory_result,
                )
            )

        return response

    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error))

    except RuntimeError:
        raise HTTPException(
            status_code=503,
            detail="Claim Herd security configuration is unavailable.",
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Intelligence analysis could not be completed.",
        )
