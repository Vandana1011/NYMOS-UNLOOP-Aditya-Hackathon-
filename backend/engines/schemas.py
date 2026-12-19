
from typing import Any, Optional, Literal

from pydantic import BaseModel, ConfigDict, Field


# --------------------------------------------------
# COMMON CONFIGURATION
# --------------------------------------------------

class EngineBaseSchema(BaseModel):
    model_config = ConfigDict(extra="allow")


# --------------------------------------------------
# ANJANA - EVIDENCE EXTRACTION RESPONSE
# --------------------------------------------------

class ExtractionResponse(EngineBaseSchema):
    product: Any = None
    label: Any = None
    licence: Any = None
    claims: list[dict[str, Any]] = Field(default_factory=list)
    evidence: list[dict[str, Any]] = Field(default_factory=list)
    field_evidence: dict[str, Any] = Field(default_factory=dict)
    price_history: Any = Field(default_factory=list)
    verification: Any = None


# --------------------------------------------------
# SAMRIN - CLAIM INTELLIGENCE RESPONSE
# --------------------------------------------------

class ClaimAnalysisResponse(EngineBaseSchema):
    original_claim: str
    normalized_claim: Optional[str] = None

    claim_status: Literal[
        "supported_by_evidence",
        "needs_verification",
        "likely_misleading"
    ]

    reason_code: Literal[
        "evidence_supports_claim",
        "no_evidence_found",
        "insufficient_information",
        "conflicting_evidence",
        "evidence_contradicts_claim",
        "source_unavailable",
        "product_identity_mismatch",
        "applicability_uncertain"
    ]

    confidence_score: Optional[float] = Field(
        default=None,
        ge=0,
        le=1
    )

    evidence_ids: list[str] = Field(default_factory=list)
    claim_type: Optional[str] = None
    product_context: Any = None
    explanation: Optional[str] = None

    contradictions: list[Any] = Field(default_factory=list)
    missing_information: list[Any] = Field(default_factory=list)
    recommended_actions: list[Any] = Field(default_factory=list)

    requires_additional_input: bool = False
    verification_status: Optional[str] = None
    influence_score: Optional[float] = None
    is_demo: bool = False
    disclaimer: Optional[str] = None


# --------------------------------------------------
# SAMRIN - RAG RETRIEVAL RESPONSE
# --------------------------------------------------

class RAGEvidenceResult(EngineBaseSchema):
    evidence_id: str
    passage_text: str

    source_title: Optional[str] = None
    source_authority: Optional[str] = None
    source_type: Optional[str] = None
    source_url: Optional[str] = None
    page_number: Optional[int] = None

    similarity_score: Optional[float] = None
    product_category: Optional[str] = None
    effective_date: Optional[str] = None
    retrieved_at: Optional[str] = None
    verification_status: Optional[str] = None
    is_demo: bool = False


class RAGRetrievalResponse(EngineBaseSchema):
    retrieval_status: str
    embedding_model: Optional[str] = None
    embedding_dimension: Optional[int] = None
    vector_dtype: Optional[str] = None
    similarity_metric: Optional[str] = None
    total_results: int = 0

    results: list[RAGEvidenceResult] = Field(
        default_factory=list
    )

    error: Optional[str] = None
