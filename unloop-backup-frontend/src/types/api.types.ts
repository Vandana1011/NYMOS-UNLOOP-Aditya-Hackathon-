/**
 * Confirmed FastAPI backend API types, opaque nested placeholders,
 * and exact endpoint constants (preserving required trailing slashes).
 *
 * Nested schemas marked as opaque records are intentionally untyped pending
 * confirmation against the backend OpenAPI specification. Never guess fields
 * or fabricate missing values.
 */

/**
 * Exact confirmed FastAPI endpoint paths.
 * Trailing slashes MUST be preserved verbatim on collection routes.
 */
export const API_ENDPOINTS = {
  // Public routes
  authRegister: '/auth/register',
  authLogin: '/auth/login',
  health: '/health',

  // Authenticated routes
  protected: '/protected',
  investigations: '/investigations/',
  investigationById: (investigationId: number): string => `/investigations/${investigationId}`,
  intelligenceAnalyze: '/intelligence/analyze',
  diary: '/diary/',
  decisions: '/decisions/',
} as const;

export type ApiErrorCode =
  | 'BACKEND_UNAVAILABLE'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'CONFLICT'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'RATE_LIMITED'
  | 'NETWORK_TIMEOUT'
  | 'ABORTED'
  | 'SERVER_ERROR'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

export interface NormalizedApiError extends Error {
  name: 'ApiClientError';
  code: ApiErrorCode;
  status: number | null;
  detail?: string;
}

export type HealthResponse = Record<string, unknown> & {
  status?: string;
};

export type ProtectedSessionResponse = Record<string, unknown> & {
  user_id?: number;
  email?: string;
  username?: string;
  message?: string;
};

/* -------------------------------------------------------------------------- */
/* Investigations                                                             */
/* -------------------------------------------------------------------------- */

export interface CreateInvestigationRequest {
  product_name?: string;
  product_url?: string;
  claim_text?: string;
}

export interface InvestigationRecord {
  investigation_id: number;
  product_name?: string | null;
  product_url?: string | null;
  claim_text?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  status?: string | null;
  [key: string]: unknown;
}

/* -------------------------------------------------------------------------- */
/* Intelligence Analysis                                                      */
/* -------------------------------------------------------------------------- */

export type SupportedLanguage = 'en' | 'te' | 'hi';

/**
 * Opaque placeholder for backend `ProductContext`.
 * Nested schema awaits OpenAPI confirmation — do not assume properties.
 */
export type ProductContextInput = Record<string, unknown>;

/**
 * Opaque placeholder for backend `ProductEvidence` items.
 * Nested schema awaits OpenAPI confirmation — do not assume properties.
 */
export type ProductEvidenceItem = Record<string, unknown>;

/**
 * Claim herd comparison record submitted inside `claim_herd_records` (max 500).
 * Keeps index signature open pending final OpenAPI schema lock.
 */
export type ClaimHerdRecord = {
  ad_id?: string;
  claim?: string;
  category?: string;
  topic?: string;
  [key: string]: unknown;
};

/**
 * Opaque placeholder for backend `ProductIdentity`.
 * Nested schema awaits OpenAPI confirmation — do not assume properties.
 */
export type ProductIdentityInput = Record<string, unknown>;

/**
 * Opaque placeholder for backend `product_reference`.
 * Nested schema awaits OpenAPI confirmation — do not assume properties.
 */
export type ProductReferenceInput = Record<string, unknown>;

export interface IntelligenceAnalyzeRequest {
  claim_text: string;
  product_context: ProductContextInput;
  extracted_evidence?: ProductEvidenceItem[];
  language?: SupportedLanguage;
  claim_herd_records?: ClaimHerdRecord[];
  product_identity?: ProductIdentityInput;
  product_reference?: ProductReferenceInput;
  /** Defaults to false when omitted. */
  include_identity_regulatory_evidence?: boolean;
}

/**
 * Preserves confirmed top-level analysis sections directly from the backend
 * without fabricating missing properties, scores, or verification statuses.
 */
export interface IntelligenceAnalyzeResponse {
  status: string;
  claim_analysis: Record<string, unknown>;
  persuasion_analysis: Record<string, unknown>;
  voice_response: Record<string, unknown>;
  claim_herd_analysis: Record<string, unknown>;
  product_identity_analysis?: Record<string, unknown>;
  [key: string]: unknown;
}

/* -------------------------------------------------------------------------- */
/* Diary                                                                      */
/* -------------------------------------------------------------------------- */

export interface CreateDiaryEntryRequest {
  /** Required string between 1 and 100 characters. */
  exposure_type: string;
  description?: string;
  /** Optional valid HTTP/HTTPS URL. */
  source_url?: string;
}

export interface DiaryEntryRecord {
  diary_id?: number;
  exposure_type: string;
  description?: string | null;
  source_url?: string | null;
  created_at?: string | null;
  [key: string]: unknown;
}

/* -------------------------------------------------------------------------- */
/* Decisions                                                                  */
/* -------------------------------------------------------------------------- */

export type DecisionOutcome = 'PURCHASED' | 'POSTPONED' | 'NOT_PURCHASED';

export interface CreateDecisionRequest {
  /** Positive integer referencing an existing investigation. */
  investigation_id: number;
  decision: DecisionOutcome;
  reflection?: string;
}

export interface DecisionRecord {
  decision_id?: number;
  user_id?: number;
  investigation_id: number;
  decision: DecisionOutcome;
  reflection?: string | null;
  decided_at?: string | null;
  created_at?: string | null;
  [key: string]: unknown;
}
