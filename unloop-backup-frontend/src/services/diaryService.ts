import {apiRequest, createApiError, isValidHttpUrl} from '@/src/services/apiClient';
import {
  API_ENDPOINTS,
  type CreateDiaryEntryRequest,
  type DiaryEntryRecord,
} from '@/src/types/api.types';

/**
 * Confirmed FastAPI service for digital exposure diary records.
 * Preserves trailing slashes on /diary/.
 */

const MIN_EXPOSURE_TYPE_LENGTH = 1;
const MAX_EXPOSURE_TYPE_LENGTH = 100;

/**
 * Records a new exposure diary entry via POST /diary/.
 */
export async function createDiaryEntry(
  payload: CreateDiaryEntryRequest,
  signal?: AbortSignal,
): Promise<DiaryEntryRecord> {
  const exposureType =
    typeof payload.exposure_type === 'string' ? payload.exposure_type.trim() : '';

  if (
    exposureType.length < MIN_EXPOSURE_TYPE_LENGTH ||
    exposureType.length > MAX_EXPOSURE_TYPE_LENGTH
  ) {
    throw createApiError(
      'VALIDATION_ERROR',
      `Exposure type must be between ${MIN_EXPOSURE_TYPE_LENGTH} and ${MAX_EXPOSURE_TYPE_LENGTH} characters.`,
      null,
    );
  }

  const sanitized: CreateDiaryEntryRequest = {
    exposure_type: exposureType,
  };

  if (payload.description !== undefined) {
    const description = payload.description.trim();
    if (description.length > 0) {
      sanitized.description = description;
    }
  }

  if (payload.source_url !== undefined) {
    const sourceUrl = payload.source_url.trim();
    if (sourceUrl.length > 0) {
      if (!isValidHttpUrl(sourceUrl)) {
        throw createApiError(
          'VALIDATION_ERROR',
          'Source URL must be a valid HTTP or HTTPS address.',
          null,
        );
      }
      sanitized.source_url = sourceUrl;
    }
  }

  return apiRequest<DiaryEntryRecord>(API_ENDPOINTS.diary, {
    method: 'POST',
    body: sanitized,
    includeAuth: true,
    signal,
  });
}

/**
 * Retrieves the authenticated user's exposure diary entries via GET /diary/.
 */
export async function listDiaryEntries(signal?: AbortSignal): Promise<DiaryEntryRecord[]> {
  return apiRequest<DiaryEntryRecord[]>(API_ENDPOINTS.diary, {
    method: 'GET',
    includeAuth: true,
    signal,
  });
}
