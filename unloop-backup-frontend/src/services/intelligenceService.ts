import {apiRequest, createApiError} from '@/src/services/apiClient';
import {
  API_ENDPOINTS,
  type IntelligenceAnalyzeRequest,
  type IntelligenceAnalyzeResponse,
  type SupportedLanguage,
} from '@/src/types/api.types';

/**
 * Confirmed FastAPI service for POST /intelligence/analyze.
 * Preserves backend response sections directly without fabricating missing fields or scores.
 */

const MAX_CLAIM_HERD_RECORDS = 500;
const ALLOWED_LANGUAGES: ReadonlySet<SupportedLanguage> = new Set(['en', 'te', 'hi']);
const INTELLIGENCE_TIMEOUT_MS = 30000;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Runs multi-engine claim and persuasion analysis via POST /intelligence/analyze.
 */
export async function analyzeInvestigation(
  payload: IntelligenceAnalyzeRequest,
  signal?: AbortSignal,
): Promise<IntelligenceAnalyzeResponse> {
  const claimText = typeof payload.claim_text === 'string' ? payload.claim_text.trim() : '';
  if (claimText.length === 0) {
    throw createApiError(
      'VALIDATION_ERROR',
      'Claim text is required and cannot be empty.',
      null,
    );
  }

  if (!isPlainObject(payload.product_context)) {
    throw createApiError(
      'VALIDATION_ERROR',
      'A structured product_context object is required for analysis.',
      null,
    );
  }

  if (payload.language !== undefined && !ALLOWED_LANGUAGES.has(payload.language)) {
    throw createApiError(
      'VALIDATION_ERROR',
      'Language must be one of: en, te, hi.',
      null,
    );
  }

  if (payload.claim_herd_records !== undefined) {
    if (!Array.isArray(payload.claim_herd_records)) {
      throw createApiError('VALIDATION_ERROR', 'claim_herd_records must be an array.', null);
    }
    if (payload.claim_herd_records.length > MAX_CLAIM_HERD_RECORDS) {
      throw createApiError(
        'VALIDATION_ERROR',
        `claim_herd_records cannot exceed ${MAX_CLAIM_HERD_RECORDS} records.`,
        null,
      );
    }
  }

  const requestBody: IntelligenceAnalyzeRequest = {
    claim_text: claimText,
    product_context: payload.product_context,
    include_identity_regulatory_evidence: Boolean(
      payload.include_identity_regulatory_evidence ?? false,
    ),
  };

  if (payload.extracted_evidence !== undefined) {
    requestBody.extracted_evidence = payload.extracted_evidence;
  }
  if (payload.language !== undefined) {
    requestBody.language = payload.language;
  }
  if (payload.claim_herd_records !== undefined) {
    requestBody.claim_herd_records = payload.claim_herd_records;
  }
  if (payload.product_identity !== undefined) {
    requestBody.product_identity = payload.product_identity;
  }
  if (payload.product_reference !== undefined) {
    requestBody.product_reference = payload.product_reference;
  }

  return apiRequest<IntelligenceAnalyzeResponse>(API_ENDPOINTS.intelligenceAnalyze, {
    method: 'POST',
    body: requestBody,
    includeAuth: true,
    signal,
    timeoutMs: INTELLIGENCE_TIMEOUT_MS,
  });
}
