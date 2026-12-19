
from backend.knowledge_base.vector_search import search_evidence
from backend.database import get_connection


def keyword_search(query, top_k=5, include_demo=False):
    """Search evidence using exact keyword matching."""

    if not query or not query.strip():
        raise ValueError("Search query cannot be empty.")

    if not isinstance(top_k, int) or not 1 <= top_k <= 50:
        raise ValueError("top_k must be between 1 and 50.")

    connection = get_connection()
    cursor = connection.cursor()

    try:
        demo_filter = "" if include_demo else "AND IS_DEMO = 0"

        cursor.execute(f"""
            SELECT
                EVIDENCE_ID,
                PASSAGE_TEXT,
                SOURCE_TITLE,
                SOURCE_AUTHORITY,
                SOURCE_TYPE,
                SOURCE_URL,
                PAGE_NUMBER,
                VERIFICATION_STATUS,
                IS_DEMO
            FROM EVIDENCE_REGISTRY
            WHERE EVIDENCE_ORIGIN = 'rag'
              AND (
                  LOWER(PASSAGE_TEXT) LIKE :term
                  OR LOWER(SOURCE_TITLE) LIKE :term
              )
              {demo_filter}
            ORDER BY CREATED_AT DESC
            FETCH FIRST :top_k ROWS ONLY
        """, {
            "term": "%" + query.strip().lower() + "%",
            "top_k": top_k
        })

        results = []

        for row in cursor.fetchall():
            results.append({
                "evidence_id": row[0],
                "passage_text": row[1].read() if row[1] else None,
                "source_title": row[2],
                "source_authority": row[3],
                "source_type": row[4],
                "source_url": row[5],
                "page_number": row[6],
                "verification_status": row[7],
                "is_demo": bool(row[8])
            })

        return results

    finally:
        cursor.close()
        connection.close()


def hybrid_search(query, top_k=5, include_demo=False):
    """
    Combine keyword and semantic retrieval.

    Reciprocal Rank Fusion combines both rankings.
    """

    vector_response = search_evidence(
        query=query,
        top_k=top_k,
        include_demo=include_demo
    )

    keyword_results = keyword_search(
        query=query,
        top_k=top_k,
        include_demo=include_demo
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
                "similarity_score": None,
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
        "error": None
    }
