
import json
import hashlib
from datetime import datetime, timezone

from backend.database import get_connection


def _json_text(value):
    """Convert Python data into JSON text."""
    if value is None:
        return None
    return json.dumps(value, ensure_ascii=False)


def create_evidence_document(
    source_title,
    source_type,
    source_authority=None,
    source_url=None,
    source_reference=None,
    publication_date=None,
    effective_date=None,
    metadata=None,
    is_demo=False
):
    """Create a source document and return its generated Oracle ID."""

    connection = get_connection()
    cursor = connection.cursor()

    try:
        document_id_var = cursor.var(int)

        cursor.execute("""
            INSERT INTO EVIDENCE_DOCUMENTS (
                SOURCE_TITLE,
                SOURCE_AUTHORITY,
                SOURCE_TYPE,
                SOURCE_URL,
                SOURCE_REFERENCE,
                PUBLICATION_DATE,
                EFFECTIVE_DATE,
                METADATA,
                IS_DEMO
            )
            VALUES (
                :source_title,
                :source_authority,
                :source_type,
                :source_url,
                :source_reference,
                :publication_date,
                :effective_date,
                :metadata,
                :is_demo
            )
            RETURNING DOCUMENT_ID INTO :document_id
        """, {
            "source_title": source_title,
            "source_authority": source_authority,
            "source_type": source_type,
            "source_url": source_url,
            "source_reference": source_reference,
            "publication_date": publication_date,
            "effective_date": effective_date,
            "metadata": _json_text(metadata),
            "is_demo": 1 if is_demo else 0,
            "document_id": document_id_var
        })

        generated_id = document_id_var.getvalue()[0]
        connection.commit()
        return generated_id

    except Exception:
        connection.rollback()
        raise

    finally:
        cursor.close()
        connection.close()


def register_evidence(
    evidence_id,
    evidence_origin,
    source_type,
    source_title,
    passage_text,
    source_authority=None,
    source_reference=None,
    source_url=None,
    document_id=None,
    investigation_id=None,
    product_id=None,
    page_number=None,
    effective_date=None,
    verification_status="pending",
    metadata=None,
    is_demo=False
):
    """Register Anjana or Samrin evidence."""

    if evidence_origin not in ("extraction", "rag"):
        raise ValueError("Invalid evidence origin.")

    expected_prefix = (
        "ev_" if evidence_origin == "extraction" else "rag_"
    )

    if not evidence_id.startswith(expected_prefix):
        raise ValueError(
            f"Evidence ID must start with {expected_prefix}"
        )

    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            INSERT INTO EVIDENCE_REGISTRY (
                EVIDENCE_ID,
                EVIDENCE_ORIGIN,
                SOURCE_TYPE,
                SOURCE_TITLE,
                SOURCE_AUTHORITY,
                SOURCE_REFERENCE,
                SOURCE_URL,
                DOCUMENT_ID,
                INVESTIGATION_ID,
                PRODUCT_ID,
                PASSAGE_TEXT,
                PAGE_NUMBER,
                EFFECTIVE_DATE,
                RETRIEVED_AT,
                VERIFICATION_STATUS,
                METADATA,
                IS_DEMO
            )
            VALUES (
                :evidence_id,
                :evidence_origin,
                :source_type,
                :source_title,
                :source_authority,
                :source_reference,
                :source_url,
                :document_id,
                :investigation_id,
                :product_id,
                :passage_text,
                :page_number,
                :effective_date,
                :retrieved_at,
                :verification_status,
                :metadata,
                :is_demo
            )
        """, {
            "evidence_id": evidence_id,
            "evidence_origin": evidence_origin,
            "source_type": source_type,
            "source_title": source_title,
            "source_authority": source_authority,
            "source_reference": source_reference,
            "source_url": source_url,
            "document_id": document_id,
            "investigation_id": investigation_id,
            "product_id": product_id,
            "passage_text": passage_text,
            "page_number": page_number,
            "effective_date": effective_date,
            "retrieved_at": datetime.now(timezone.utc),
            "verification_status": verification_status,
            "metadata": _json_text(metadata),
            "is_demo": 1 if is_demo else 0
        })

        connection.commit()
        return evidence_id

    except Exception:
        connection.rollback()
        raise

    finally:
        cursor.close()
        connection.close()


def store_rag_embedding(
    evidence_id,
    document_id,
    passage_text,
    embedding
):
    """Store a 384-dimensional FLOAT32 embedding in Oracle."""

    if len(embedding) != 384:
        raise ValueError(
            "Embedding must contain exactly 384 dimensions."
        )

    chunk_hash = hashlib.sha256(
        passage_text.encode("utf-8")
    ).hexdigest()

    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            INSERT INTO EVIDENCE_CHUNKS (
                EVIDENCE_ID,
                DOCUMENT_ID,
                CHUNK_INDEX,
                CHUNK_HASH,
                EMBEDDING
            )
            VALUES (
                :evidence_id,
                :document_id,
                :chunk_index,
                :chunk_hash,
                TO_VECTOR(:embedding, 384, FLOAT32)
            )
        """, {
            "evidence_id": evidence_id,
            "document_id": document_id,
            "chunk_index": 0,
            "chunk_hash": chunk_hash,
            "embedding": json.dumps(embedding)
        })

        connection.commit()
        return True

    except Exception:
        connection.rollback()
        raise

    finally:
        cursor.close()
        connection.close()


def get_evidence(evidence_id):
    """Retrieve evidence using its unique ID."""

    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            SELECT
                EVIDENCE_ID,
                EVIDENCE_ORIGIN,
                SOURCE_TYPE,
                SOURCE_TITLE,
                SOURCE_AUTHORITY,
                SOURCE_URL,
                PASSAGE_TEXT,
                PAGE_NUMBER,
                VERIFICATION_STATUS,
                IS_DEMO
            FROM EVIDENCE_REGISTRY
            WHERE EVIDENCE_ID = :evidence_id
        """, {
            "evidence_id": evidence_id
        })

        row = cursor.fetchone()

        if row is None:
            return None

        return {
            "evidence_id": row[0],
            "evidence_origin": row[1],
            "source_type": row[2],
            "source_title": row[3],
            "source_authority": row[4],
            "source_url": row[5],
            "passage_text": row[6].read() if row[6] else None,
            "page_number": row[7],
            "verification_status": row[8],
            "is_demo": bool(row[9])
        }

    finally:
        cursor.close()
        connection.close()
