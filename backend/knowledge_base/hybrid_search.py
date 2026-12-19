
import json

from backend.knowledge_base.vector_search import search_evidence
from backend.database import get_connection


ALLOWED_FILTERS = {
    "product_category",
    "source_authority",
    "source_type",
    "topic",
    "verification_status"
}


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


def keyword_search(query, top_k=5, include_demo=False, filters=None):
    """Search registered RAG evidence using keyword matching."""

    if not isinstance(query, str) or not query.strip():
        raise ValueError("Search query cannot be empty.")

    if not isinstance(top_k, int) or not 1 <= top_k <= 50:
        raise ValueError("top_k must be between 1 and 50.")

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
                r.METADATA
            FROM EVIDENCE_REGISTRY r
            WHERE r.EVIDENCE_ORIGIN = 'rag'
              AND (
                  LOWER(r.PASSAGE_TEXT) LIKE :term
                  OR LOWER(r.SOURCE_TITLE) LIKE :term
              )
              {demo_filter}
              {filter_sql}
            ORDER BY r.CREATED_AT DESC
            FETCH FIRST :top_k ROWS ONLY
        """

        params = {
            "term": "%" + query.strip().lower() + "%",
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
                "effective_date": (
                    row[7].isoformat() if row[7] else None
                ),
                "retrieved_at": (
                    row[8].isoformat() if row[8] else None
                ),
                "verification_status": row[9],
                "is_demo": bool(row[10]),
                "product_category": metadata.get("product_category"),
                "topic": metadata.get("topic"),
                "similarity_score": None
            })

        return results

    finally:
        cursor.close()
        connection.close()


def hybrid_search(query, top_k=5, include_demo=False, filters=None):
    """
    Combine Oracle keyword and vector retrieval using
    Reciprocal Rank Fusion.
    """

    if not isinstance(query, str) or not query.strip():
        raise ValueError("Search query cannot be empty.")

    if not isinstance(top_k, int) or not 1 <= top_k <= 50:
        raise ValueError("top_k must be between 1 and 50.")

    filter_sql, _ = _build_filter_sql(filters)

    vector_response = search_evidence(
        query=query,
        top_k=top_k,
        include_demo=include_demo,
        filters=filters
    )

    keyword_results = keyword_search(
        query=query,
        top_k=top_k,
        include_demo=include_demo,
        filters=filters
    )

    rankings = {}

    for rank, item in enumerate(vector_response["results"], start=1):
        evidence_id = item["evidence_id"]

        rankings[evidence_id] = {
            **item,
            "vector_rank": rank,
            "keyword_rank": None,
            "hybrid_score": 1 / (60 + rank)
        }

    for rank, item in enumerate(keyword_results, start=1):
        evidence_id = item["evidence_id"]

        if evidence_id in rankings:
            rankings[evidence_id]["keyword_rank"] = rank
            rankings[evidence_id]["hybrid_score"] += 1 / (60 + rank)
        else:
            rankings[evidence_id] = {
                **item,
                "vector_rank": None,
                "keyword_rank": rank,
                "hybrid_score": 1 / (60 + rank)
            }

    final_results = sorted(
        rankings.values(),
        key=lambda item: item["hybrid_score"],
        reverse=True
    )[:top_k]

    return {
        "query": query,
        "retrieval_method": "hybrid_rrf",
        "total_results": len(final_results),
        "results": final_results,
        "error": vector_response.get("error")
    }
