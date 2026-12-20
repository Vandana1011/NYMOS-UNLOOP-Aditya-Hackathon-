
import logging
import re

from backend.knowledge_base.hybrid_search import hybrid_search
from backend.knowledge_base.vector_search import MODEL_NAME


logger = logging.getLogger(__name__)

EMBEDDING_DIMENSION = 384
VECTOR_DTYPE = "FLOAT32"
SIMILARITY_METRIC = "cosine"


# Preserve Samrin's multilingual claim query expansion.
query_expansion_rules = {
    "sugar_free": {
        "pattern": (
            r"sugar[\s-]*free|zero sugars?|"
            r"చక్కెర లేని|షుగర్-ఫ్రీ|शुगर-फ्री|चीनी रहित"
        ),
        "expansion": (
            "Sugars Free nutrient content claim. "
            "Maximum permitted sugars per 100 solids "
            "or 100 ml liquids. Schedule I."
        ),
    },
    "no_added_sugar": {
        "pattern": (
            r"no added sugars?|without added sugars?|"
            r"చక్కెర జోడించని|చక్కెర కలపని|"
            r"बिना अतिरिक्त चीनी|बिना चीनी मिलाए"
        ),
        "expansion": (
            "Non-addition of sugars. Added sugars, "
            "ingredients and naturally occurring sugars."
        ),
    },
    "low_sugar": {
        "pattern": (
            r"low sugars?|తక్కువ చక్కెర|"
            r"कम चीनी|कम शुगर"
        ),
        "expansion": (
            "Sugars Low nutrient content claim. "
            "Sugar content per 100 g or 100 ml. Schedule I."
        ),
    },
}


def expand_query(query):
    """
    Expand a user query using multilingual claim patterns.
    This function does not require database access.
    """
    if not isinstance(query, str) or not query.strip():
        raise ValueError("Query must be a non-empty string.")

    original_query = query.strip()
    expanded_parts = [original_query]
    matched_rules = []

    for rule_name, rule in query_expansion_rules.items():
        if re.search(rule["pattern"], original_query, re.IGNORECASE):
            matched_rules.append(rule_name)
            expanded_parts.append(rule["expansion"])

    return {
        "original_query": original_query,
        "expanded_query": " ".join(expanded_parts),
        "matched_rules": matched_rules,
    }


def filtered_hybrid_search(query, top_k=5, filters=None):
    """
    Search the Oracle evidence knowledge base using hybrid retrieval.

    Demo evidence is excluded from normal application retrieval.
    """
    if not isinstance(query, str) or not query.strip():
        raise ValueError("Query must be a non-empty string.")

    if not isinstance(top_k, int) or isinstance(top_k, bool) or top_k < 1:
        raise ValueError("top_k must be a positive integer.")

    return hybrid_search(
        query=query.strip(),
        top_k=top_k,
        include_demo=False,
        filters=filters,
    )


def intelligent_search(query, top_k=5, filters=None):
    """
    Expand the query, apply claim-related filters, and run hybrid search.
    """
    expansion = expand_query(query)

    active_filters = dict(filters or {})

    # Claim-related food queries default to the food category.
    # An explicitly supplied category is never overwritten.
    if expansion["matched_rules"]:
        active_filters.setdefault("product_category", "food")

    search_response = filtered_hybrid_search(
        query=expansion["expanded_query"],
        top_k=top_k,
        filters=active_filters,
    )

    return {
        "original_query": expansion["original_query"],
        "expanded_query": expansion["expanded_query"],
        "matched_rules": expansion["matched_rules"],
        "applied_filters": active_filters,
        "total_results": search_response.get("total_results", 0),
        "results": search_response.get("results", []),
        "error": search_response.get("error"),
    }


def retrieve_evidence(query, top_k=5, filters=None):
    """
    Oracle-backed replacement for Samrin's local-file RAG retrieval.

    Keeps the response structure expected by claim_engine.py.
    """
    try:
        response = intelligent_search(
            query=query,
            top_k=top_k,
            filters=filters,
        )

        results = []

        for item in response.get("results", []):
            results.append({
                "evidence_id": item.get("evidence_id"),
                "passage_text": item.get("passage_text"),
                "source_title": item.get("source_title"),
                "source_authority": item.get("source_authority"),
                "source_type": item.get("source_type"),
                "source_url": item.get("source_url"),
                "page_number": item.get("page_number"),
                "similarity_score": item.get("similarity_score"),
                "product_category": item.get("product_category"),
                "topic": item.get("topic"),
                "effective_date": item.get("effective_date"),
                "retrieved_at": item.get("retrieved_at"),
                "verification_status": item.get("verification_status"),
                "is_demo": bool(item.get("is_demo", False)),
            })

        return {
            "query": query,
            "retrieval_status": "success" if results else "no_results",
            "embedding_model": MODEL_NAME,
            "embedding_dimension": EMBEDDING_DIMENSION,
            "vector_dtype": VECTOR_DTYPE,
            "similarity_metric": SIMILARITY_METRIC,
            "total_results": len(results),
            "results": results,
            "error": response.get("error"),
        }

    except Exception:
        logger.exception("Oracle evidence retrieval failed.")

        return {
            "query": query,
            "retrieval_status": "source_unavailable",
            "embedding_model": MODEL_NAME,
            "embedding_dimension": EMBEDDING_DIMENSION,
            "vector_dtype": VECTOR_DTYPE,
            "similarity_metric": SIMILARITY_METRIC,
            "total_results": 0,
            "results": [],
            "error": "Evidence retrieval is currently unavailable.",
        }
