
import os
import json
import re
import numpy as np
import pandas as pd
import torch

from pathlib import Path
from datetime import datetime, timezone
from functools import lru_cache
from sentence_transformers import SentenceTransformer
from sklearn.feature_extraction.text import TfidfVectorizer

model_name = "intfloat/multilingual-e5-small"

@lru_cache(maxsize=1)
def load_resources():

    rag_path = Path(os.environ["UNLOOP_RAG_PATH"])

    with open(
        rag_path / "retrieval_metadata.json",
        encoding="utf-8"
    ) as f:
        metadata = json.load(f)

    retrieval_df = pd.DataFrame(metadata)

    knowledge_embeddings = np.load(
        rag_path / "knowledge_embeddings.npy",
        allow_pickle=False
    )

    with open(
        rag_path / "embedding_config.json",
        encoding="utf-8"
    ) as f:
        config = json.load(f)

    if retrieval_df["evidence_id"].tolist() != config["evidence_ids"]:
        raise ValueError("Evidence ID alignment failed")

    if knowledge_embeddings.shape != (len(retrieval_df), 384):
        raise ValueError("Invalid embedding shape")

    if knowledge_embeddings.dtype != np.float32:
        raise ValueError("Invalid embedding datatype")

    torch.set_num_threads(2)

    embedding_model = SentenceTransformer(
        model_name,
        device="cpu"
    )

    embedding_model.max_seq_length = 512

    keyword_vectorizer = TfidfVectorizer(
        lowercase=True,
        ngram_range=(1, 2),
        sublinear_tf=True,
        max_features=30000,
        norm="l2"
    )

    keyword_matrix = keyword_vectorizer.fit_transform(
        retrieval_df["passage_text"]
    )

    return (
        retrieval_df,
        knowledge_embeddings,
        embedding_model,
        keyword_vectorizer,
        keyword_matrix
    )


def embed_documents(texts):

    model = load_resources()[2]

    return model.encode(
        ["passage: " + text for text in texts],
        normalize_embeddings=True,
        convert_to_numpy=True,
        batch_size=8
    ).astype(np.float32)


def embed_query(query):

    model = load_resources()[2]

    return model.encode(
        ["query: " + query.strip()],
        normalize_embeddings=True,
        convert_to_numpy=True
    ).astype(np.float32)[0]


query_expansion_rules = {'sugar_free': {'pattern': '\\bsugar[\\s\\-]*free\\b|\\bzero sugars?\\b|చక్కెర\\s*లేని|షుగర్[\\s\\-]*ఫ్రీ|शुगर[\\s\\-]*फ्री|चीनी\\s*रहित', 'expansion': 'Sugars Free nutrient content claim. Maximum permitted sugars per 100 g solids or 100 ml liquids. Schedule I.'}, 'no_added_sugar': {'pattern': '\\bno added sugars?\\b|\\bwithout added sugars?\\b|చక్కెర\\s*జోడించని|చక్కెర\\s*కలపని|बिना\\s*अतिरिक्त\\s*चीनी|बिना\\s*चीनी\\s*मिलाए', 'expansion': 'Non-addition of sugars. Added sugars, ingredients and naturally occurring sugars.'}, 'low_sugar': {'pattern': '\\blow[\\s\\-]*sugars?\\b|తక్కువ\\s*చక్కెర|कम\\s*चीनी|कम\\s*शुगर', 'expansion': 'Sugars Low nutrient content claim. Sugar content per 100 g or 100 ml. Schedule I.'}}

def expand_query(query):

    expanded_parts = [query.strip()]
    matched_rules = []

    for rule_name, rule in query_expansion_rules.items():

        if re.search(rule["pattern"], query, re.IGNORECASE):

            expanded_parts.append(rule["expansion"])
            matched_rules.append(rule_name)

    return {
        "original_query": query,
        "expanded_query": " ".join(expanded_parts),
        "matched_rules": matched_rules
    }


def filtered_hybrid_search(query, top_k=5, filters=None):

    if not isinstance(query, str) or not query.strip():
        raise ValueError("Query cannot be empty")

    (
        retrieval_df,
        knowledge_embeddings,
        embedding_model,
        keyword_vectorizer,
        keyword_matrix
    ) = load_resources()

    mask = np.ones(len(retrieval_df), dtype=bool)

    allowed_filters = [
        "product_category",
        "source_authority",
        "source_type",
        "topic",
        "verification_status"
    ]

    for field, value in (filters or {}).items():

        if field not in allowed_filters:
            raise ValueError(f"Unsupported filter: {field}")

        values = value if isinstance(value, list) else [value]

        mask &= retrieval_df[field].isin(values).to_numpy()

    indices = np.flatnonzero(mask)

    if len(indices) == 0:
        return pd.DataFrame()

    query_vector = embedding_model.encode(
        ["query: " + query.strip()],
        normalize_embeddings=True,
        convert_to_numpy=True
    ).astype(np.float32)[0]

    semantic_scores = knowledge_embeddings[indices] @ query_vector

    keyword_query = keyword_vectorizer.transform([query])

    keyword_scores = (
        keyword_matrix[indices] @ keyword_query.T
    ).toarray().ravel()

    fused_scores = np.zeros(len(indices))

    for rank, i in enumerate(
        np.argsort(-semantic_scores), start=1
    ):
        fused_scores[i] += 1 / (60 + rank)

    for rank, i in enumerate(
        np.argsort(-keyword_scores), start=1
    ):
        if keyword_scores[i] > 0:
            fused_scores[i] += 1 / (60 + rank)

    results = retrieval_df.iloc[indices].copy()

    results["similarity_score"] = semantic_scores
    results["keyword_score"] = keyword_scores
    results["hybrid_score"] = fused_scores

    return results.sort_values(
        "hybrid_score", ascending=False
    ).head(top_k).reset_index(drop=True)


def intelligent_search(query, top_k=5, filters=None):

    if not isinstance(query, str) or not query.strip():
        raise ValueError("Query cannot be empty")

    if not isinstance(top_k, int) or top_k < 1:
        raise ValueError("top_k must be a positive integer")

    expansion = expand_query(query)

    active_filters = dict(filters or {})

    if expansion["matched_rules"]:
        active_filters.setdefault("product_category", "food")

    results = filtered_hybrid_search(
        expansion["expanded_query"],
        top_k=top_k,
        filters=active_filters
    )

    return {
        "original_query": query,
        "expanded_query": expansion["expanded_query"],
        "matched_rules": expansion["matched_rules"],
        "applied_filters": active_filters,
        "total_results": len(results),
        "results": results
    }


def retrieve_evidence(query, top_k=5, filters=None):

    response = intelligent_search(
        query,
        top_k=top_k,
        filters=filters
    )

    results = response["results"]
    evidence_records = []

    retrieved_at = datetime.now(timezone.utc).isoformat()

    for _, row in results.iterrows():

        evidence_records.append({
            "evidence_id": row["evidence_id"],
            "passage_text": row["passage_text"],
            "source_title": row["source_title"],
            "source_authority": row["source_authority"],
            "source_type": row["source_type"],
            "source_url": row["source_url"] if pd.notna(row["source_url"]) else None,
            "page_number": int(row["page_number"]) if pd.notna(row["page_number"]) else None,
            "similarity_score": float(row["similarity_score"]),
            "product_category": row["product_category"] if pd.notna(row["product_category"]) else None,
            "topic": row["topic"],
            "effective_date": row["effective_date"] if pd.notna(row["effective_date"]) else None,
            "retrieved_at": retrieved_at,
            "verification_status": row["verification_status"],
            "is_demo": bool(row["is_demo"])
        })

    return {
        "query": query,
        "retrieval_status": (
            "success" if evidence_records else "no_results"
        ),
        "embedding_model": model_name,
        "embedding_dimension": 384,
        "vector_dtype": "FLOAT32",
        "similarity_metric": "cosine",
        "total_results": len(evidence_records),
        "results": evidence_records,
        "error": None
    }
