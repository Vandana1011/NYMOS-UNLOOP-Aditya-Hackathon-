
import hashlib
import json
import re
from datetime import datetime

from pypdf import PdfReader

from backend.database import get_connection
from backend.knowledge_base.vector_search import get_embedding_model


SOURCE_TITLE = (
    "Food Safety and Standards (Advertising and Claims) "
    "Regulations - Compendium Version IV"
)
SOURCE_AUTHORITY = "FSSAI"
SOURCE_TYPE = "regulation"
SOURCE_REFERENCE = "Compendium Version IV - 14.12.2022"
PUBLICATION_DATE = datetime(2022, 12, 14)

EMBEDDING_DIMENSION = 384
MAX_CHARS = 1800


def extract_pdf_pages(pdf_path):
    reader = PdfReader(pdf_path)
    pages = []

    for page_number, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or ""
        text = re.sub(r"\s+", " ", text).strip()

        if text:
            pages.append({
                "page_number": page_number,
                "text": text
            })

    if not pages:
        raise ValueError("No extractable text found in PDF.")

    return pages


def split_passages(text, max_chars=MAX_CHARS):
    paragraphs = [
        paragraph.strip()
        for paragraph in re.split(r"\n+", text)
        if paragraph.strip()
    ]

    passages = []
    current = ""

    for paragraph in paragraphs:
        if len(paragraph) > max_chars:
            if current:
                passages.append(current)
                current = ""

            words = paragraph.split()
            fragment = ""

            for word in words:
                candidate = f"{fragment} {word}".strip()

                if len(candidate) > max_chars and fragment:
                    passages.append(fragment)
                    fragment = word
                else:
                    fragment = candidate

            if fragment:
                current = fragment

            continue

        candidate = f"{current} {paragraph}".strip()

        if len(candidate) > max_chars and current:
            passages.append(current)
            current = paragraph
        else:
            current = candidate

    if current:
        passages.append(current)

    return passages


def _get_topic(text):
    normalized = text.lower()

    if "no added sugar" in normalized or "non-addition of sugars" in normalized:
        return "no_added_sugar"

    if "sugar free" in normalized or "sugar-free" in normalized:
        return "sugar_free"

    if "low sugar" in normalized or "low-sugar" in normalized:
        return "low_sugar"

    return "advertising_claims"


def _prepare_passages(pages, max_chars=MAX_CHARS):
    records = []

    for page in pages:
        chunks = split_passages(page["text"], max_chars)

        for chunk in chunks:
            records.append({
                "page_number": page["page_number"],
                "passage_text": chunk,
                "topic": _get_topic(chunk)
            })

    return records


def _deduplicate_records(records):
    unique_records = []
    seen_hashes = set()

    for record in records:
        passage_hash = hashlib.sha256(
            record["passage_text"].encode("utf-8")
        ).hexdigest()

        if passage_hash in seen_hashes:
            continue

        seen_hashes.add(passage_hash)

        record["chunk_hash"] = passage_hash
        unique_records.append(record)

    return unique_records


def _generate_embeddings(passages):
    model = get_embedding_model()

    embeddings = model.encode(
        ["passage: " + passage.strip() for passage in passages],
        normalize_embeddings=True
    )

    results = []

    for embedding in embeddings:
        vector = embedding.tolist()

        if len(vector) != EMBEDDING_DIMENSION:
            raise ValueError(
                f"Expected {EMBEDDING_DIMENSION} dimensions, "
                f"received {len(vector)}."
            )

        results.append(vector)

    return results


def ingest_fssai_pdf(
    pdf_path,
    source_url=None,
    max_chars=MAX_CHARS
):
    # Extract and prepare passages before opening the DB transaction.
    pages = extract_pdf_pages(pdf_path)

    records = _prepare_passages(pages, max_chars)

    if not records:
        raise ValueError("No passages were generated from the PDF.")

    records = _deduplicate_records(records)

    passages = [
        record["passage_text"]
        for record in records
    ]

    embeddings = _generate_embeddings(passages)

    if len(records) != len(embeddings):
        raise ValueError("Passage and embedding counts do not match.")

    document_metadata = {
        "document_version": "Version IV",
        "publication_date": "2022-12-14",
        "regulatory_currentness": "not_checked",
        "embedding_model": "intfloat/multilingual-e5-small",
        "embedding_dimension": EMBEDDING_DIMENSION,
        "original_page_count": len(pages),
        "unique_passage_count": len(records)
    }

    connection = get_connection()
    cursor = connection.cursor()

    try:
        # Avoid inserting the same source document twice.
        cursor.execute(
            """
            SELECT DOCUMENT_ID
            FROM EVIDENCE_DOCUMENTS
            WHERE SOURCE_TITLE = :source_title
              AND SOURCE_REFERENCE = :source_reference
              AND IS_DEMO = 0
            FETCH FIRST 1 ROWS ONLY
            """,
            {
                "source_title": SOURCE_TITLE,
                "source_reference": SOURCE_REFERENCE
            }
        )

        existing = cursor.fetchone()

        if existing:
            return {
                "status": "already_ingested",
                "document_id": existing[0],
                "message": "This FSSAI document already exists."
            }

        document_id_var = cursor.var(int)

        cursor.execute(
            """
            INSERT INTO EVIDENCE_DOCUMENTS (
                SOURCE_TITLE,
                SOURCE_AUTHORITY,
                SOURCE_TYPE,
                SOURCE_URL,
                SOURCE_REFERENCE,
                PUBLICATION_DATE,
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
                :metadata,
                0
            )
            RETURNING DOCUMENT_ID INTO :document_id
            """,
            {
                "source_title": SOURCE_TITLE,
                "source_authority": SOURCE_AUTHORITY,
                "source_type": SOURCE_TYPE,
                "source_url": source_url,
                "source_reference": SOURCE_REFERENCE,
                "publication_date": PUBLICATION_DATE,
                "metadata": json.dumps(document_metadata),
                "document_id": document_id_var
            }
        )

        document_id = document_id_var.getvalue()[0]

        inserted = 0

        for index, (record, embedding) in enumerate(
            zip(records, embeddings)
        ):
            passage = record["passage_text"]
            chunk_hash = record["chunk_hash"]

            evidence_id = (
                f"rag_fssai_v4_{index:04d}_{chunk_hash[:10]}"
            )

            evidence_metadata = {
                "product_category": "food",
                "topic": record["topic"],
                "document_version": "Version IV",
                "regulatory_currentness": "not_checked",
                "chunk_index": index
            }

            cursor.execute(
                """
                INSERT INTO EVIDENCE_REGISTRY (
                    EVIDENCE_ID,
                    EVIDENCE_ORIGIN,
                    SOURCE_TYPE,
                    SOURCE_TITLE,
                    SOURCE_AUTHORITY,
                    SOURCE_REFERENCE,
                    SOURCE_URL,
                    DOCUMENT_ID,
                    PASSAGE_TEXT,
                    PAGE_NUMBER,
                    RETRIEVED_AT,
                    VERIFICATION_STATUS,
                    METADATA,
                    IS_DEMO
                )
                VALUES (
                    :evidence_id,
                    'rag',
                    :source_type,
                    :source_title,
                    :source_authority,
                    :source_reference,
                    :source_url,
                    :document_id,
                    :passage_text,
                    :page_number,
                    :retrieved_at,
                    'pending',
                    :metadata,
                    0
                )
                """,
                {
                    "evidence_id": evidence_id,
                    "source_type": SOURCE_TYPE,
                    "source_title": SOURCE_TITLE,
                    "source_authority": SOURCE_AUTHORITY,
                    "source_reference": SOURCE_REFERENCE,
                    "source_url": source_url,
                    "document_id": document_id,
                    "passage_text": passage,
                    "page_number": record["page_number"],
                    "retrieved_at": datetime.now().astimezone(),
                    "metadata": json.dumps(evidence_metadata)
                }
            )

            cursor.execute(
                """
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
                """,
                {
                    "evidence_id": evidence_id,
                    "document_id": document_id,
                    "chunk_index": index,
                    "chunk_hash": chunk_hash,
                    "embedding": json.dumps(embedding)
                }
            )

            inserted += 1

        # All document, registry and vector rows commit together.
        connection.commit()

        return {
            "status": "success",
            "document_id": document_id,
            "pages_extracted": len(pages),
            "passages_inserted": inserted,
            "embedding_dimension": EMBEDDING_DIMENSION,
            "source_authority": SOURCE_AUTHORITY,
            "verification_status": "pending",
            "regulatory_currentness": "not_checked"
        }

    except Exception:
        connection.rollback()
        raise

    finally:
        cursor.close()
        connection.close()
