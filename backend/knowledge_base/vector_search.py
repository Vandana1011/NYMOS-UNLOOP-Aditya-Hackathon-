
from sentence_transformers import SentenceTransformer

from backend.database import get_connection


MODEL_NAME = "intfloat/multilingual-e5-small"

_model = None


def get_embedding_model():
    """Load the embedding model once and reuse it."""
    global _model

    if _model is None:
        _model = SentenceTransformer(MODEL_NAME)

    return _model


def embed_query(query):
    """Generate a normalized 384-dimensional query embedding."""

    if not query or not query.strip():
        raise ValueError("Search query cannot be empty.")

    model = get_embedding_model()

    embedding = model.encode(
        "query: " + query.strip(),
        normalize_embeddings=True
    )

    if len(embedding) != 384:
        raise ValueError("Unexpected embedding dimension.")

    return embedding.tolist()


def search_evidence(query, top_k=5, include_demo=False):
    """
    Search registered RAG evidence using Oracle cosine similarity.

    Demo evidence is excluded by default.
    """

    if not isinstance(top_k, int) or not 1 <= top_k <= 50:
        raise ValueError("top_k must be between 1 and 50.")

    embedding = embed_query(query)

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
                r.VERIFICATION_STATUS,
                r.IS_DEMO,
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
            ORDER BY DISTANCE ASC
            FETCH FIRST :top_k ROWS ONLY
        """

        cursor.execute(sql, {
            "query_vector": str(embedding),
            "top_k": top_k
        })

        results = []

        for row in cursor.fetchall():
            results.append({
                "evidence_id": row[0],
                "passage_text": (
                    row[1].read() if row[1] else None
                ),
                "source_title": row[2],
                "source_authority": row[3],
                "source_type": row[4],
                "source_url": row[5],
                "page_number": row[6],
                "verification_status": row[7],
                "is_demo": bool(row[8]),
                "similarity_score": round(1 - row[9], 4)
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
