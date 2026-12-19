from datetime import datetime, timezone
from uuid import uuid4

from backend.engines.schemas import ExtractionResponse
from backend.engines.investigation.url_extraction import extract_url_details
from backend.engines.investigation.smart_input import extract_product_details


def generate_evidence_id():
    """Generate a unique extraction evidence ID."""
    return f"ev_{uuid4()}"


def build_evidence(
    evidence_type,
    source_type,
    source_title,
    passage_text,
    source_reference=None,
    source_url=None,
    synthetic=False
):
    """Build a standardized extraction evidence record."""

    if not isinstance(passage_text, str) or not passage_text.strip():
        raise ValueError("Evidence passage_text cannot be empty.")

    if not isinstance(synthetic, bool):
        raise TypeError("synthetic must be a boolean.")

    if not isinstance(evidence_type, str) or not evidence_type.strip():
        raise ValueError("evidence_type cannot be empty.")

    if not isinstance(source_type, str) or not source_type.strip():
        raise ValueError("source_type cannot be empty.")

    if not isinstance(source_title, str) or not source_title.strip():
        raise ValueError("source_title cannot be empty.")

    observed_at = datetime.now(timezone.utc).isoformat()

    return {
        "evidence_id": generate_evidence_id(),
        "origin": "extraction",
        "evidence_type": evidence_type,
        "source_type": source_type,
        "source_title": source_title,
        "source_reference": source_reference,
        "source_url": source_url,
        "passage_text": passage_text,
        "observed_at": observed_at,
        "synthetic": synthetic
    }


def register_evidence_record(evidence, investigation_id, product_id=None):
    """Register one extraction evidence record in Oracle."""

    if not isinstance(evidence, dict):
        raise TypeError("Evidence must be a dictionary.")

    required_fields = [
        "evidence_id",
        "origin",
        "evidence_type",
        "source_type",
        "source_title",
        "passage_text",
        "observed_at",
        "synthetic"
    ]

    for field in required_fields:
        if field not in evidence:
            raise ValueError(f"Missing evidence field: {field}")

    if evidence["origin"] != "extraction":
        raise ValueError("Only extraction evidence can be registered.")

    if not isinstance(evidence["synthetic"], bool):
        raise TypeError("synthetic must be a boolean.")

    if not isinstance(investigation_id, int) or isinstance(investigation_id, bool) or investigation_id <= 0:
        raise ValueError("investigation_id must be a positive integer.")

    if product_id is not None and (
        not isinstance(product_id, int)
        or isinstance(product_id, bool)
        or product_id <= 0
    ):
        raise ValueError("product_id must be a positive integer or None.")

    synthetic = evidence["synthetic"]

    metadata = {
        "evidence_type": evidence["evidence_type"],
        "observed_at": evidence["observed_at"],
        "synthetic": synthetic
    }

    from backend.knowledge_base.evidence_repository import register_evidence

    return register_evidence(
        evidence_id=evidence["evidence_id"],
        evidence_origin=evidence["origin"],
        source_type=evidence["source_type"],
        source_title=evidence["source_title"],
        passage_text=evidence["passage_text"],
        source_reference=evidence.get("source_reference"),
        source_url=evidence.get("source_url"),
        investigation_id=investigation_id,
        product_id=product_id,
        metadata=metadata,
        is_demo=synthetic
    )


def save_extraction_summary(
    investigation_id,
    extraction_response,
    extraction_status="completed"
):
    """Save or update an investigation's consolidated extraction response."""

    import json
    from backend.database import get_connection

    if (
        not isinstance(investigation_id, int)
        or isinstance(investigation_id, bool)
        or investigation_id <= 0
    ):
        raise ValueError("investigation_id must be a positive integer.")

    if (
        not isinstance(extraction_status, str)
        or not extraction_status.strip()
        or len(extraction_status) > 30
    ):
        raise ValueError("extraction_status must be a non-empty string of at most 30 characters.")

    if isinstance(extraction_response, ExtractionResponse):
        response_data = extraction_response.model_dump(mode="json")
    elif isinstance(extraction_response, dict):
        response_data = ExtractionResponse.model_validate(
            extraction_response
        ).model_dump(mode="json")
    else:
        raise TypeError(
            "extraction_response must be an ExtractionResponse or dictionary."
        )

    response_json = json.dumps(response_data, ensure_ascii=False)

    connection = get_connection()
    cursor = None

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            MERGE INTO INVESTIGATION_EVIDENCE_SUMMARIES target
            USING dual
            ON (target.INVESTIGATION_ID = :investigation_id)

            WHEN MATCHED THEN
                UPDATE SET
                    target.EXTRACTION_RESPONSE = :extraction_response,
                    target.EXTRACTION_STATUS = :extraction_status,
                    target.UPDATED_AT = SYSTIMESTAMP

            WHEN NOT MATCHED THEN
                INSERT (
                    INVESTIGATION_ID,
                    EXTRACTION_RESPONSE,
                    EXTRACTION_STATUS
                )
                VALUES (
                    :investigation_id,
                    :extraction_response,
                    :extraction_status
                )
            """,
            {
                "investigation_id": investigation_id,
                "extraction_response": response_json,
                "extraction_status": extraction_status
            }
        )

        connection.commit()

        return {
            "investigation_id": investigation_id,
            "extraction_status": extraction_status,
            "saved": True
        }

    except Exception:
        connection.rollback()
        raise

    finally:
        if cursor is not None:
            cursor.close()
        connection.close()
