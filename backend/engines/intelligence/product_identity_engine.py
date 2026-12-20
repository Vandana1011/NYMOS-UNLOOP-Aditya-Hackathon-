
import re
import uuid
import unicodedata

from typing import Optional
from pydantic import BaseModel, Field


class ProductIdentity(BaseModel):
    product_name: Optional[str] = None
    brand: Optional[str] = None
    category: Optional[str] = None
    variant: Optional[str] = None
    quantity: Optional[str] = None
    manufacturer: Optional[str] = None
    barcode: Optional[str] = None
    fssai_license: Optional[str] = None

    ingredients: list[str] = Field(default_factory=list)
    nutrition: dict = Field(default_factory=dict)
    evidence_ids: list[str] = Field(default_factory=list)

    is_demo: bool = False


def normalize_identity_text(value):

    if value is None:
        return None

    value = unicodedata.normalize("NFKC", str(value))
    value = value.casefold()
    value = re.sub(r"\s+", " ", value).strip()

    return value or None


def normalize_product_identity(product):

    data = product.model_dump()

    text_fields = [
        "product_name",
        "brand",
        "category",
        "variant",
        "quantity",
        "manufacturer"
    ]

    for field in text_fields:
        data[field] = normalize_identity_text(data.get(field))

    data["ingredients"] = [
        normalized
        for item in (data.get("ingredients") or [])
        if (normalized := normalize_identity_text(item)) is not None
    ]

    return data


def assess_information_availability(product):

    data = normalize_product_identity(product)

    identity_fields = [
        "product_name",
        "brand",
        "category",
        "variant",
        "quantity",
        "manufacturer"
    ]

    available = [
        field for field in identity_fields
        if data.get(field)
    ]

    missing = [
        field for field in identity_fields
        if not data.get(field)
    ]

    barcode_available = bool(
        normalize_identity_text(data.get("barcode"))
    )

    fssai_available = bool(
        normalize_identity_text(data.get("fssai_license"))
    )

    fssai_applicable = data["category"] == "food"

    if not barcode_available:
        missing.append("barcode")

    if fssai_applicable and not fssai_available:
        missing.append("fssai_license")

    fallback_required = (
        not barcode_available
        or (fssai_applicable and not fssai_available)
    )

    fallback_fields = [
        field for field in [
            "product_name",
            "brand",
            "category",
            "manufacturer",
            "ingredients"
        ]
        if data.get(field)
    ]

    return {
        "available_identity_fields": available,
        "missing_information": missing,
        "barcode_available": barcode_available,
        "fssai_available": fssai_available,
        "fssai_applicability": (
            "applicable" if fssai_applicable
            else "not_applicable" if data["category"] == "cosmetics"
            else "undetermined"
        ),
        "fallback_required": fallback_required,
        "fallback_fields": fallback_fields,
        "verification_status": "pending",
        "is_demo": product.is_demo
    }


def generate_fallback_queries(product):

    data = normalize_product_identity(product)

    identity_parts = [
        data[field]
        for field in [
            "brand",
            "product_name",
            "variant",
            "quantity",
            "manufacturer"
        ]
        if data.get(field)
    ]

    identity_text = " ".join(
        dict.fromkeys(identity_parts)
    )

    identity_queries = []

    if identity_text:
        identity_queries.append(
            f"{identity_text} official product information"
        )

        identity_queries.append(
            f"{identity_text} manufacturer packaging details"
        )

    category = data.get("category")

    if category == "food":

        regulatory_queries = [
            "FSSAI food packaging labelling mandatory declarations",
            "FSSAI food manufacturer licence number labelling requirements",
            "FSSAI food ingredients nutritional information requirements"
        ]

        authority = ["FSSAI"]

    elif category == "cosmetics":

        regulatory_queries = [
            "Cosmetics Rules India packaging labelling requirements",
            "Cosmetics manufacturer licence and ingredient declarations",
            "ASCI cosmetic advertising product claim substantiation"
        ]

        authority = ["CDSCO", "ASCI"]

    else:

        regulatory_queries = [
            "India product packaging mandatory declarations",
            "ASCI advertising claim substantiation requirements"
        ]

        authority = ["ASCI"]

    return {
        "product_identity_queries": identity_queries,
        "regulatory_queries": regulatory_queries,
        "candidate_authorities": authority,
        "product_category": category,
        "identifiers_inferred": False,
        "is_demo": product.is_demo
    }


def compare_product_identity(product, reference):

    observed = normalize_product_identity(product)
    expected = normalize_product_identity(reference)

    comparison_fields = [
        "product_name",
        "brand",
        "variant",
        "quantity",
        "manufacturer",
        "barcode"
    ]

    matches = []
    discrepancies = []
    missing = []

    for field in comparison_fields:

        observed_value = observed.get(field)
        reference_value = expected.get(field)

        if not observed_value or not reference_value:

            missing.append(field)

        elif observed_value == reference_value:

            matches.append(field)

        else:

            discrepancies.append({
                "field": field,
                "observed_value": observed_value,
                "reference_value": reference_value
            })

    if discrepancies:
        status = "potential_discrepancy"

    elif not missing and matches:
        status = "fields_consistent"

    else:
        status = "insufficient_information"

    return {
        "identity_comparison_status": status,
        "matching_fields": matches,
        "discrepancies": discrepancies,
        "missing_comparison_fields": missing,
        "verification_status": "pending",
        "authenticity_confirmed": False,
        "is_demo": product.is_demo or reference.is_demo
    }


def screen_regulatory_evidence(report, category):

    category_keywords = {
        "food": [
            "licence number",
            "license number",
            "packaging and labelling",
            "mandatory declaration",
            "manufacturer details",
            "ingredient declaration",
            "nutritional information"
        ],
        "cosmetics": [
            "cosmetics rules",
            "manufacturing licence",
            "ingredient declaration",
            "batch number",
            "labelling requirements"
        ]
    }

    if not isinstance(report, dict):
        report = {}

    raw_results = report.get("results", [])

    if not isinstance(raw_results, list):
        raw_results = []

    keywords = category_keywords.get(category, [])
    screened_results = []

    for item in raw_results:

        if not isinstance(item, dict):
            continue

        passage_value = item.get("passage_text")
        passage = (
            passage_value.casefold()
            if isinstance(passage_value, str)
            else ""
        )

        matched_keywords = [
            keyword for keyword in keywords
            if keyword in passage
        ]

        screened_results.append({
            "evidence_id": item.get("evidence_id"),
            "source_title": item.get("source_title"),
            "source_authority": item.get("source_authority"),
            "source_url": item.get("source_url"),
            "page_number": item.get("page_number"),
            "matched_keywords": matched_keywords,
            "relevance_status": (
                "potentially_relevant"
                if matched_keywords
                else "relevance_uncertain"
            ),
            "verification_status": item.get(
                "verification_status", "pending"
            ),
            "applicability_confirmed": False,
            "is_demo": bool(item.get("is_demo", False))
        })

    retrieval_status = report.get("retrieval_status")

    if retrieval_status not in {"success", "no_results", "error"}:

        if report.get("error"):
            retrieval_status = "error"

        elif report.get("total_results", len(raw_results)) > 0:
            retrieval_status = "success"

        else:
            retrieval_status = "no_results"

    return {
        "retrieval_status": retrieval_status,
        "total_screened": len(screened_results),
        "potentially_relevant_count": sum(
            item["relevance_status"] == "potentially_relevant"
            for item in screened_results
        ),
        "evidence": screened_results,
        "regulatory_compliance_confirmed": False
    }


def build_product_identity_report(
    product,
    reference=None,
    regulatory_result=None
):

    availability = assess_information_availability(product)
    queries = generate_fallback_queries(product)

    comparison = (
        compare_product_identity(product, reference)
        if reference is not None
        else None
    )

    regulatory_evidence = (
        screen_regulatory_evidence(
            regulatory_result,
            normalize_product_identity(product)["category"]
        )
        if regulatory_result is not None
        else None
    )

    recommended_actions = []

    if not availability["barcode_available"]:
        recommended_actions.append(
            "Obtain a readable barcode if available."
        )

    if (
        availability["fssai_applicability"] == "applicable"
        and not availability["fssai_available"]
    ):
        recommended_actions.append(
            "Check the complete packaging for the FSSAI licence number."
        )

    if comparison and comparison["discrepancies"]:
        recommended_actions.append(
            "Confirm the exact product variant and quantity before comparison."
        )

    recommended_actions.append(
        "Verify regulatory evidence using current applicable official sources."
    )

    demo_flag = (
        product.is_demo
        or (reference is not None and reference.is_demo)
        or any(
            item.get("is_demo", False)
            for item in (regulatory_evidence or {}).get("evidence", [])
        )
    )

    return {
        "report_id": "identity_" + str(uuid.uuid4()),
        "product_identity": product.model_dump(),
        "information_availability": availability,
        "fallback_queries": queries,
        "identity_comparison": comparison,
        "regulatory_evidence": regulatory_evidence,
        "claim_status": "needs_verification",
        "verification_status": "pending",
        "barcode_verified": False,
        "fssai_verified": False,
        "authenticity_confirmed": False,
        "recommended_actions": recommended_actions,
        "is_demo": demo_flag,
        "disclaimer": (
            "Identity consistency does not establish product authenticity. "
            "Missing information does not establish regulatory violations. "
            "We investigate. We inform. You decide."
        )
    }
