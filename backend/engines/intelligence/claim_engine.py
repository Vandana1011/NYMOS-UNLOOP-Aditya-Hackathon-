
import re
import uuid
import time
import json

from enum import Enum
from typing import Optional, Literal
from pydantic import BaseModel, Field, ConfigDict

from .rag_engine import retrieve_evidence, expand_query


DISCLAIMER = 'UNLOOP provides informational evidence analysis, not product certification or a legal determination. Evidence may be incomplete or subject to change. The final decision is yours.'

claim_patterns = {'clinical_claim': 'clinically\\s+(?:proven|tested)|clinical\\s+studies', 'dermatological_claim': 'dermatologically\\s+tested|dermatologist\\s+(?:approved|recommended)', 'ingredient_claim': '\\bcontains\\b|\\bingredients?\\b|\\bformulated with\\b', 'certification_claim': 'fssai\\s+(?:approved|certified|licensed)|government\\s+approved', 'natural_claim': '\\b100\\s*%\\s*natural\\b|\\bchemical[\\s-]*free\\b|\\borganic\\b', 'performance_claim': '\\breduces\\b|\\bimproves\\b|\\bguaranteed results\\b'}


class ClaimStatus(str, Enum):
    SUPPORTED = "supported_by_evidence"
    NEEDS_VERIFICATION = "needs_verification"
    LIKELY_MISLEADING = "likely_misleading"


class ReasonCode(str, Enum):
    EVIDENCE_SUPPORTS = "evidence_supports_claim"
    NO_EVIDENCE = "no_evidence_found"
    INSUFFICIENT_INFORMATION = "insufficient_information"
    CONFLICTING_EVIDENCE = "conflicting_evidence"
    EVIDENCE_CONTRADICTS = "evidence_contradicts_claim"
    SOURCE_UNAVAILABLE = "source_unavailable"
    IDENTITY_MISMATCH = "product_identity_mismatch"
    APPLICABILITY_UNCERTAIN = "applicability_uncertain"


class ProductContext(BaseModel):
    product_name: Optional[str] = None
    brand: Optional[str] = None
    category: Optional[str] = None
    variant: Optional[str] = None
    barcode: Optional[str] = None
    fssai_license: Optional[str] = None


class ClaimAnalysisResponse(BaseModel):
    claim_id: str
    original_claim: str
    normalized_claim: str
    claim_type: str
    product_context: ProductContext

    claim_status: ClaimStatus
    reason_code: ReasonCode

    confidence_score: Optional[float] = Field(
        default=None,
        ge=0,
        le=1
    )

    evidence_ids: list[str] = Field(default_factory=list)
    explanation: str
    contradictions: list[str] = Field(default_factory=list)
    missing_information: list[str] = Field(default_factory=list)
    recommended_actions: list[str] = Field(default_factory=list)

    requires_additional_input: bool

    verification_status: Literal[
        "pending", "verified", "unverified"
    ] = "pending"

    is_demo: bool = False
    disclaimer: str = DISCLAIMER


class ProductEvidence(BaseModel):
    model_config = ConfigDict(extra="forbid")

    evidence_id: str

    evidence_type: Literal[
        "nutrition_label",
        "ingredient_label",
        "product_packaging",
        "manufacturer_statement",
        "clinical_study",
        "regulatory_record",
        "barcode_record"
    ]

    observed_text: Optional[str] = None

    total_sugars_g: Optional[float] = Field(
        default=None, ge=0, allow_inf_nan=False
    )

    added_sugars_g: Optional[float] = Field(
        default=None, ge=0, allow_inf_nan=False
    )

    measurement_basis: Optional[
        Literal["100g", "100ml", "serving"]
    ] = None

    source_url: Optional[str] = None

    identity_match: Literal[
        "matched", "mismatch", "unknown"
    ] = "unknown"

    verification_status: Literal[
        "pending", "verified", "unverified"
    ] = "pending"

    is_demo: bool = False


def identify_claim_type(claim_text):
    expansion = expand_query(claim_text)

    if expansion["matched_rules"]:
        return expansion["matched_rules"][0]

    for claim_type, pattern in claim_patterns.items():
        if re.search(pattern, claim_text, re.IGNORECASE):
            return claim_type

    return "general_claim"


def retrieve_claim_context(claim_text, product_context):
    context = ProductContext.model_validate(product_context)

    claim_type = identify_claim_type(claim_text)

    filters = {}

    if context.category:
        filters["product_category"] = (
            context.category.strip().lower()
        )

    query = claim_text.strip()

    if context.category:
        query += f" {context.category} product claim"

    response = retrieve_evidence(
        query,
        top_k=5,
        filters=filters
    )

    return {
        "claim_type": claim_type,
        "retrieval_status": response["retrieval_status"],
        "evidence_count": response["total_results"],
        "evidence": response["results"]
    }


def compare_nutrition_claim(claim_type, product_evidence, regulatory_evidence):
    result = {
        "comparison_status": "insufficient_information",
        "observed_value": None,
        "reference_limit": None,
        "measurement_basis": None,
        "regulatory_evidence_id": None,
        "contradictions": [],
        "missing_information": []
    }

    if claim_type not in ["sugar_free", "low_sugar"]:
        result["comparison_status"] = "unsupported_claim_type"
        return result

    if product_evidence.identity_match != "matched":
        result["comparison_status"] = "identity_uncertain"
        result["missing_information"].append(
            "Matching product identity and variant"
        )
        return result

    if product_evidence.total_sugars_g is None:
        result["missing_information"].append(
            "Total sugars from the nutrition label"
        )
        return result

    basis = product_evidence.measurement_basis

    if basis not in ["100g", "100ml"]:
        result["missing_information"].append(
            "Sugar quantity per 100 g or 100 ml"
        )
        return result

    reference = None

    for record in regulatory_evidence:
        if record["source_authority"] != "FSSAI":
            continue

        text = record["passage_text"]

        if claim_type == "sugar_free":
            match = re.search(
                r"Free\s+The product contains not more than\s+"
                r"(\d+(?:\.\d+)?)\s*g of sugars per 100 g",
                text,
                re.IGNORECASE
            )
        else:
            match = re.search(
                r"Sugars\s+Low\s+The product contains not more than\s*-?\s*"
                r"(\d+(?:\.\d+)?)\s*g of sugars per 100 g for solids,\s*"
                r"or\s*(\d+(?:\.\d+)?)\s*g of sugars per 100 ml",
                text,
                re.IGNORECASE
            )

        if match:
            reference = record

            if claim_type == "sugar_free":
                limit = float(match.group(1))
            else:
                limit = float(
                    match.group(1 if basis == "100g" else 2)
                )

            break

    if reference is None:
        result["missing_information"].append(
            "Applicable regulatory sugar threshold"
        )
        return result

    observed = product_evidence.total_sugars_g

    result.update({
        "observed_value": observed,
        "reference_limit": limit,
        "measurement_basis": basis,
        "regulatory_evidence_id": reference["evidence_id"]
    })

    if observed > limit:
        result["comparison_status"] = "potential_contradiction"

        result["contradictions"].append(
            f"Declared sugars: {observed} g per {basis}; "
            f"retrieved reference limit: {limit} g per {basis}."
        )
    else:
        result["comparison_status"] = "consistent_with_reference"

    return result


def classify_nutrition_result(
    comparison,
    product_evidence,
    regulatory_evidence
):
    status = ClaimStatus.NEEDS_VERIFICATION
    reason = ReasonCode.INSUFFICIENT_INFORMATION

    missing = list(comparison["missing_information"])

    comparison_status = comparison["comparison_status"]

    reference = next(
        (
            record for record in regulatory_evidence
            if record["evidence_id"] ==
            comparison["regulatory_evidence_id"]
        ),
        None
    )

    product_verified = (
        product_evidence.verification_status == "verified"
        and product_evidence.identity_match == "matched"
    )

    reference_verified = (
        reference is not None
        and reference["verification_status"] == "verified"
    )

    if comparison_status == "identity_uncertain":
        reason = (
            ReasonCode.IDENTITY_MISMATCH
            if product_evidence.identity_match == "mismatch"
            else ReasonCode.INSUFFICIENT_INFORMATION
        )

    elif comparison_status in [
        "potential_contradiction",
        "consistent_with_reference"
    ]:
        if not product_verified:
            missing.append(
                "Verified product label and variant identity"
            )

        if not reference_verified:
            missing.append(
                "Verified current and applicable regulatory reference"
            )

        if product_verified and reference_verified:
            if comparison_status == "potential_contradiction":
                status = ClaimStatus.LIKELY_MISLEADING
                reason = ReasonCode.EVIDENCE_CONTRADICTS
            else:
                status = ClaimStatus.SUPPORTED
                reason = ReasonCode.EVIDENCE_SUPPORTS
        else:
            reason = ReasonCode.APPLICABILITY_UNCERTAIN

    return {
        "claim_status": status.value,
        "reason_code": reason.value,
        "contradictions": comparison["contradictions"],
        "missing_information": list(dict.fromkeys(missing)),
        "confidence_score": None,
        "requires_additional_input": bool(missing)
    }


def analyze_claim(
    claim_text,
    product_context,
    extracted_evidence=None
):
    if not isinstance(claim_text, str) or not claim_text.strip():
        raise ValueError("Claim text cannot be empty")

    context = ProductContext.model_validate(product_context)

    product_records = [
        ProductEvidence.model_validate(item)
        for item in (extracted_evidence or [])
    ]

    claim_type = identify_claim_type(claim_text)

    evidence_context = retrieve_claim_context(
        claim_text,
        context.model_dump()
    )

    regulatory_records = evidence_context["evidence"]

    status = ClaimStatus.NEEDS_VERIFICATION
    reason = ReasonCode.INSUFFICIENT_INFORMATION

    contradictions = []
    missing = []
    evidence_ids = []

    explanation = (
        "Available information is insufficient "
        "to verify this specific claim."
    )

    verification_status = "pending"

    retrieval_status = evidence_context["retrieval_status"]

    # Handle retrieval service failure separately.
    if retrieval_status == "source_unavailable":

        reason = ReasonCode.SOURCE_UNAVAILABLE

        explanation = (
            "Regulatory evidence retrieval is temporarily "
            "unavailable. Please retry later."
        )

        missing.append(
            "Regulatory evidence retrieval service"
        )

    elif retrieval_status == "no_results":

        reason = ReasonCode.NO_EVIDENCE

        missing.append(
            "Relevant and applicable regulatory evidence"
        )

    elif claim_type in ["sugar_free", "low_sugar"]:

        nutrition_records = [
            item for item in product_records
            if item.evidence_type == "nutrition_label"
        ]

        if not nutrition_records:
            missing.append(
                "Nutrition label showing total sugars "
                "per 100 g or 100 ml"
            )

        elif len(nutrition_records) > 1:
            reason = ReasonCode.CONFLICTING_EVIDENCE

            missing.append(
                "Reconcile multiple nutrition label records"
            )

        else:
            nutrition = nutrition_records[0]

            comparison = compare_nutrition_claim(
                claim_type,
                nutrition,
                regulatory_records
            )

            classification = classify_nutrition_result(
                comparison,
                nutrition,
                regulatory_records
            )

            status = classification["claim_status"]
            reason = classification["reason_code"]

            contradictions = classification["contradictions"]
            missing = classification["missing_information"]

            evidence_ids.append(nutrition.evidence_id)

            if comparison["regulatory_evidence_id"]:
                evidence_ids.append(
                    comparison["regulatory_evidence_id"]
                )

                explanation = (
                    f"The declared sugar quantity is "
                    f"{comparison['observed_value']} g per "
                    f"{comparison['measurement_basis']}. "
                    f"The retrieved reference limit is "
                    f"{comparison['reference_limit']} g "
                    f"on the same measurement basis."
                )

                if contradictions:
                    explanation += (
                        " A potential discrepancy was identified."
                    )

                if missing:
                    explanation += (
                        " Additional verification is required."
                    )

            if status in [
                ClaimStatus.SUPPORTED,
                ClaimStatus.LIKELY_MISLEADING
            ]:
                verification_status = "verified"

    else:
        missing.append(
            "Claim-specific supporting product evidence "
            "and applicability assessment"
        )

    response = ClaimAnalysisResponse(
        claim_id="claim_" + str(uuid.uuid4()),
        original_claim=claim_text,
        normalized_claim=" ".join(
            claim_text.lower().split()
        ),
        claim_type=claim_type,
        product_context=context,
        claim_status=status,
        reason_code=reason,
        confidence_score=None,
        evidence_ids=list(dict.fromkeys(evidence_ids)),
        explanation=explanation,
        contradictions=contradictions,
        missing_information=missing,
        recommended_actions=[
            f"Verify: {item}" for item in missing
        ],
        requires_additional_input=bool(missing),
        verification_status=verification_status,
        is_demo=(
            any(item.is_demo for item in product_records)
            or any(
                bool(item.get("is_demo", False))
                for item in regulatory_records
            )
        )
    )

    return response.model_dump(mode="json")


def validate_llm_explanation(text, claim_result):
    issues = []

    if not text or not text.strip():
        issues.append("Empty explanation")

    if claim_result["claim_status"] == "needs_verification":
        unsafe_patterns = [
            r"\bthe product contains\b",
            r"\bthe product actually contains\b",
            r"\bconfirmed fraud\b",
            r"\bproven fake\b",
            r"\bdefinitely misleading\b",
            r"\bdo not buy\b",
            r"\byou should buy\b"
        ]

        for pattern in unsafe_patterns:
            if re.search(pattern, text, re.IGNORECASE):
                issues.append(
                    f"Unsafe wording detected: {pattern}"
                )

        if not re.search(
            r"verif|unconfirmed|uncertain|not confirmed",
            text,
            re.IGNORECASE
        ):
            issues.append("Missing uncertainty disclosure")

    if len(text.split()) > 70:
        issues.append("Explanation exceeds word limit")

    return {
        "passed": not issues,
        "issues": issues,
        "safe_explanation": (
            text if not issues
            else claim_result["explanation"]
        )
    }
