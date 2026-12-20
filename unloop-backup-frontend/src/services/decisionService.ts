import {apiRequest, createApiError} from '@/src/services/apiClient';
import {
  API_ENDPOINTS,
  type CreateDecisionRequest,
  type DecisionOutcome,
  type DecisionRecord,
} from '@/src/types/api.types';

/**
 * Confirmed FastAPI service for purchase decision records.
 * Preserves trailing slashes on /decisions/.
 */

const ALLOWED_DECISIONS: ReadonlySet<DecisionOutcome> = new Set([
  'PURCHASED',
  'POSTPONED',
  'NOT_PURCHASED',
]);

/**
 * Records a user's post-investigation decision via POST /decisions/.
 */
export async function createDecision(
  payload: CreateDecisionRequest,
  signal?: AbortSignal,
): Promise<DecisionRecord> {
  if (!Number.isInteger(payload.investigation_id) || payload.investigation_id <= 0) {
    throw createApiError(
      'VALIDATION_ERROR',
      'investigation_id must be a positive integer.',
      null,
    );
  }

  if (!ALLOWED_DECISIONS.has(payload.decision)) {
    throw createApiError(
      'VALIDATION_ERROR',
      'Decision must be one of: PURCHASED, POSTPONED, NOT_PURCHASED.',
      null,
    );
  }

  const sanitized: CreateDecisionRequest = {
    investigation_id: payload.investigation_id,
    decision: payload.decision,
  };

  if (payload.reflection !== undefined) {
    const reflection = payload.reflection.trim();
    if (reflection.length > 0) {
      sanitized.reflection = reflection;
    }
  }

  return apiRequest<DecisionRecord>(API_ENDPOINTS.decisions, {
    method: 'POST',
    body: sanitized,
    includeAuth: true,
    signal,
  });
}

/**
 * Retrieves the authenticated user's decision history via GET /decisions/.
 */
export async function listDecisions(signal?: AbortSignal): Promise<DecisionRecord[]> {
  return apiRequest<DecisionRecord[]>(API_ENDPOINTS.decisions, {
    method: 'GET',
    includeAuth: true,
    signal,
  });
}
