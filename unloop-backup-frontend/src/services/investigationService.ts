import {apiRequest, createApiError, isValidHttpUrl} from '@/src/services/apiClient';
import {
  API_ENDPOINTS,
  type CreateInvestigationRequest,
  type InvestigationRecord,
} from '@/src/types/api.types';

/**
 * Confirmed FastAPI service for investigation record creation and retrieval.
 * Preserves trailing slashes on /investigations/ and omits it on /investigations/{id}.
 */

const MAX_PRODUCT_NAME_LENGTH = 255;

function validatePositiveIntegerId(id: number, label: string): void {
  if (!Number.isInteger(id) || id <= 0) {
    throw createApiError(
      'VALIDATION_ERROR',
      `${label} must be a positive integer.`,
      null,
      `Invalid ${label} provided.`,
    );
  }
}

/**
 * Creates a new investigation via POST /investigations/.
 * Validates product_name (<= 255 chars) and optional HTTP/HTTPS product_url before sending.
 */
export async function createInvestigation(
  payload: CreateInvestigationRequest,
  signal?: AbortSignal,
): Promise<InvestigationRecord> {
  const sanitized: CreateInvestigationRequest = {};

  if (payload.product_name !== undefined) {
    const name = payload.product_name.trim();
    if (name.length > MAX_PRODUCT_NAME_LENGTH) {
      throw createApiError(
        'VALIDATION_ERROR',
        `Product name must be ${MAX_PRODUCT_NAME_LENGTH} characters or fewer.`,
        null,
      );
    }
    if (name.length > 0) {
      sanitized.product_name = name;
    }
  }

  if (payload.product_url !== undefined) {
    const url = payload.product_url.trim();
    if (url.length > 0) {
      if (!isValidHttpUrl(url)) {
        throw createApiError(
          'VALIDATION_ERROR',
          'Product URL must be a valid HTTP or HTTPS address.',
          null,
        );
      }
      sanitized.product_url = url;
    }
  }

  if (payload.claim_text !== undefined) {
    const claim = payload.claim_text.trim();
    if (claim.length > 0) {
      sanitized.claim_text = claim;
    }
  }

  return apiRequest<InvestigationRecord>(API_ENDPOINTS.investigations, {
    method: 'POST',
    body: sanitized,
    includeAuth: true,
    signal,
  });
}

/**
 * Lists all investigations belonging to the authenticated user via GET /investigations/.
 */
export async function listInvestigations(signal?: AbortSignal): Promise<InvestigationRecord[]> {
  return apiRequest<InvestigationRecord[]>(API_ENDPOINTS.investigations, {
    method: 'GET',
    includeAuth: true,
    signal,
  });
}

/**
 * Retrieves a single investigation by positive integer ID via GET /investigations/{investigation_id}.
 */
export async function getInvestigationById(
  investigationId: number,
  signal?: AbortSignal,
): Promise<InvestigationRecord> {
  validatePositiveIntegerId(investigationId, 'investigation_id');

  return apiRequest<InvestigationRecord>(API_ENDPOINTS.investigationById(investigationId), {
    method: 'GET',
    includeAuth: true,
    signal,
  });
}
