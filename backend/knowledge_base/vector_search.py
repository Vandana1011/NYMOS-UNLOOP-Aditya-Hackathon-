
import json

from backend.database import get_connection


MODEL_NAME = "intfloat/multilingual-e5-small"

_model = None

ALLOWED_FILTERS = {
    "product_category",
    "source_authority",
    "source_type",
    "topic",
    "verification_status"
}


def get_embedding_model():
    """Load the embedding model once and reuse it."""
    global _model

    if _model is None:
        try:
            from sentence_transformers import SentenceTransformer
        except ImportError as error:
            raise RuntimeError(
                "Vector evidence search requires sentence-transformers."
            ) from error
        _model = SentenceTransformer(MODEL_NAME)

    return _model


def embed_query(query):
    """Generate a normalized 384-dimensional query embedding."""

    if not isinstance(query, str) or not query.strip():
        raise ValueError("Search query cannot be empty.")

    model = get_embedding_model()

    embedding = model.encode(
        "query: " + query.strip(),
        normalize_embeddings=True
    )

    if len(embedding) != 384:
        raise ValueError("Unexpected embedding dimension.")

    return embedding.tolist()


def _iso(value):
    if value is None:
        return None
    return value.isoformat() if hasattr(value, "isoformat") else str(value)


def _metadata_dict(value):
    if value is None:
        return {}

    if hasattr(value, "read"):
        value = value.read()

    if isinstance(value, dict):
        return value

    try:
        return json.loads(value)
    except (TypeError, ValueError):
        return {}


def _build_filter_sql(filters):
    """Build safe, parameterized Oracle filter conditions."""

    conditions = []
    params = {}

    for field, value in (filters or {}).items():

        if field not in ALLOWED_FILTERS:
            raise ValueError(f"Unsupported filter: {field}")

        values = value if isinstance(value, list) else [value]

        if not values:
            raise ValueError(f"Filter '{field}' cannot be empty.")

        placeholders = []

        for index, item in enumerate(values):
            if not isinstance(item, str) or not item.strip():
                raise ValueError(f"Invalid value for filter '{field}'.")

            bind_name = f"filter_{field}_{index}"
            placeholders.append(f":{bind_name}")
            params[bind_name] = item.strip().lower()

        if field in ("product_category", "topic"):
            expression = (
                f"LOWER(JSON_VALUE(r.METADATA, '$.{field}' "
                "RETURNING VARCHAR2(200) NULL ON ERROR))"
            )
        else:
            column = {
                "source_authority": "r.SOURCE_AUTHORITY",
                "source_type": "r.SOURCE_TYPE",
                "verification_status": "r.VERIFICATION_STATUS"
            }[field]
            expression = f"LOWER({column})"

        conditions.append(
            f"{expression} IN ({', '.join(placeholders)})"
        )

    return (
        "".join(f" AND ({condition})" for condition in conditions),
        params
    )


def search_evidence(query, top_k=5, include_demo=False, filters=None):
    """
    Search registered RAG evidence using Oracle cosine similarity.

    Demo evidence is excluded by default.
    Optional filters are applied before ranking.
    """

    if not isinstance(query, str) or not query.strip():
        raise ValueError("Search query cannot be empty.")

    if not isinstance(top_k, int) or not 1 <= top_k <= 50:
        raise ValueError("top_k must be between 1 and 50.")

    embedding = embed_query(query)

    filter_sql, filter_params = _build_filter_sql(filters)

    connection = get_connection()
    cursor = connection.cursor()

    try:
        demo_filter = "" if include_demo else "AND r.IS_DEMO = 0"

        sql = f"""
            SELECT
                r.EVIDENCE_ID,
                r.PASSAGE_TEXT,
                r.SOURCE_TITLE,
                r.SOURCE_AUTHORITY,
                r.SOURCE_TYPE,
                r.SOURCE_URL,
                r.PAGE_NUMBER,
                r.EFFECTIVE_DATE,
                r.RETRIEVED_AT,
                r.VERIFICATION_STATUS,
                r.IS_DEMO,
                r.METADATA,
                VECTOR_DISTANCE(
                    ch.EMBEDDING,
                    TO_VECTOR(:query_vector, 384, FLOAT32),
                    COSINE
                ) AS DISTANCE
            FROM EVIDENCE_CHUNKS ch
            JOIN EVIDENCE_REGISTRY r
                ON r.EVIDENCE_ID = ch.EVIDENCE_ID
            WHERE r.EVIDENCE_ORIGIN = 'rag'
                {demo_filter}
                {filter_sql}
            ORDER BY DISTANCE ASC
            FETCH FIRST :top_k ROWS ONLY
        """

        params = {
            "query_vector": str(embedding),
            "top_k": top_k
        }
        params.update(filter_params)

        cursor.execute(sql, params)

        results = []

        for row in cursor.fetchall():

            metadata = _metadata_dict(row[11])

            results.append({
                "evidence_id": row[0],
                "passage_text": row[1].read() if row[1] else None,
                "source_title": row[2],
                "source_authority": row[3],
                "source_type": row[4],
                "source_url": row[5],
                "page_number": row[6],
                "effective_date": _iso(row[7]),
                "retrieved_at": _iso(row[8]),
                "verification_status": row[9],
                "is_demo": bool(row[10]),
                "product_category": metadata.get("product_category"),
                "topic": metadata.get("topic"),
                "similarity_score": round(1 - row[12], 4)
            })

        return {
            "query": query,
            "embedding_model": MODEL_NAME,
            "embedding_dimension": 384,
            "vector_dtype": "FLOAT32",
            "similarity_metric": "cosine",
            "total_results": len(results),
            "results": results,
            "error": None
        }

    finally:
        cursor.close()
        connection.close()
