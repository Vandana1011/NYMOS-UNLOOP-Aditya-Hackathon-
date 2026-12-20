import type {ApiRequestOptions} from '@/src/types';
import {
  API_ENDPOINTS,
  type ApiErrorCode,
  type HealthResponse,
  type NormalizedApiError,
} from '@/src/types/api.types';

/**
 * Reusable HTTP client for the UNLOOP Python FastAPI backend.
 * Centralizes Bearer token injection, timeout/cancellation, normalized errors,
 * and 401/403 hooks without logging tokens or storing plaintext passwords.
 */

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;

export const API_BASE_URL = (rawBaseUrl ?? '').trim().replace(/\/+$/, '');

export const DEFAULT_REQUEST_TIMEOUT_MS = 12000;

export type UnauthorizedHandler = (error: NormalizedApiError) => void;
export type ForbiddenHandler = (error: NormalizedApiError) => void;

let activeAccessToken: string | null = null;
let unauthorizedHandler: UnauthorizedHandler | null = null;
let forbiddenHandler: ForbiddenHandler | null = null;

/**
 * Updates the active Bearer access token used for authenticated backend requests.
 * Pass null to clear the token on logout or session invalidation.
 */
export function setApiAccessToken(token: string | null): void {
  activeAccessToken = token && token.trim().length > 0 ? token.trim() : null;
}

/**
 * Reads the currently registered Bearer access token without exposing it to logs.
 */
export function getApiAccessToken(): string | null {
  return activeAccessToken;
}

/**
 * Registers a central callback invoked when an authenticated request returns HTTP 401.
 * Used by AuthContext to clear invalid sessions and redirect cleanly to /login.
 */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

/**
 * Registers a central callback invoked when an authenticated request returns HTTP 403.
 * Handled distinctly from 401 so access-denied responses do not silently loop redirects.
 */
export function setForbiddenHandler(handler: ForbiddenHandler | null): void {
  forbiddenHandler = handler;
}

/**
 * Returns whether the FastAPI backend base URL is configured in this environment.
 */
export function isApiConfigured(): boolean {
  return API_BASE_URL.length > 0;
}

/**
 * Validates that an optional URL string uses strictly http: or https:.
 */
export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Creates a normalized ApiClientError without exposing raw tokens or secrets.
 */
export function createApiError(
  code: ApiErrorCode,
  message: string,
  status: number | null,
  detail?: string,
): NormalizedApiError {
  const error = new Error(message) as NormalizedApiError;
  error.name = 'ApiClientError';
  error.code = code;
  error.status = status;
  error.detail = detail;
  return error;
}

/**
 * Type guard checking whether an unknown thrown value is a NormalizedApiError.
 */
export function isApiClientError(error: unknown): error is NormalizedApiError {
  return (
    error instanceof Error &&
    error.name === 'ApiClientError' &&
    typeof (error as Partial<NormalizedApiError>).code === 'string'
  );
}

function mapStatusToCode(status: number): ApiErrorCode {
  if (status === 401) return 'UNAUTHORIZED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 409) return 'CONFLICT';
  if (status === 422 || status === 400) return 'VALIDATION_ERROR';
  if (status === 429) return 'RATE_LIMITED';
  if (status >= 500) return 'SERVER_ERROR';
  return 'UNKNOWN_ERROR';
}

function getDefaultStatusMessage(status: number, detail?: string): string {
  if (status === 401) {
    return 'Your session is invalid or has expired. Please log in again.';
  }
  if (status === 403) {
    return 'You do not have permission to access this resource.';
  }
  if (status === 404) {
    return detail ?? 'The requested record could not be found.';
  }
  if (status === 409) {
    return detail ?? 'This request conflicts with an existing record.';
  }
  if (status === 422 || status === 400) {
    return detail ?? 'Please review the submitted information and try again.';
  }
  if (status === 429) {
    return 'Too many requests were sent. Please wait a moment and try again.';
  }
  if (status >= 500) {
    return 'The UNLOOP backend encountered an error. Please try again later.';
  }
  return `Backend request failed with status ${status}.`;
}

function parseFastApiDetail(rawDetail: unknown): string | undefined {
  if (typeof rawDetail === 'string') {
    const trimmed = rawDetail.trim();
    return trimmed.length > 0 ? trimmed.slice(0, 320) : undefined;
  }

  if (Array.isArray(rawDetail) && rawDetail.length > 0) {
    const messages = rawDetail
      .map((entry) => {
        if (typeof entry === 'string') return entry.trim();
        if (entry && typeof entry === 'object') {
          const item = entry as {msg?: unknown; loc?: unknown};
          if (typeof item.msg === 'string') {
            const locLabel = Array.isArray(item.loc)
              ? item.loc
                  .filter((part) => part !== 'body')
                  .map(String)
                  .join('.')
              : '';
            return locLabel ? `${locLabel}: ${item.msg}` : item.msg;
          }
        }
        return null;
      })
      .filter((msg): msg is string => Boolean(msg));

    if (messages.length > 0) {
      return messages.slice(0, 3).join('; ').slice(0, 320);
    }
  }

  return undefined;
}

async function extractErrorDetail(response: Response): Promise<string | undefined> {
  try {
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      const json = (await response.json()) as {detail?: unknown; message?: unknown};
      return parseFastApiDetail(json?.detail) ?? parseFastApiDetail(json?.message);
    }
    const text = (await response.text()).trim();
    return text.length > 0 ? text.slice(0, 240) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Performs a typed JSON request against the configured FastAPI backend.
 * Preserves exact path strings (including trailing slashes).
 * Automatically attaches `Authorization: Bearer <access_token>` on authenticated routes.
 */
export async function apiRequest<TResponse>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<TResponse> {
  if (!isApiConfigured()) {
    throw createApiError(
      'BACKEND_UNAVAILABLE',
      'UNLOOP backend service is not configured yet.',
      null,
      'Set VITE_API_BASE_URL when connecting to the FastAPI backend.',
    );
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;
  const includeAuth = options.includeAuth ?? true;
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...options.headers,
  };

  if (includeAuth && activeAccessToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${activeAccessToken}`;
  }

  let body: BodyInit | undefined;
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }

  const timeoutMs = options.timeoutMs ?? DEFAULT_REQUEST_TIMEOUT_MS;
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => {
    controller.abort();
  };

  if (options.signal) {
    if (options.signal.aborted) {
      throw createApiError('ABORTED', 'The request was cancelled.', null);
    }
    options.signal.addEventListener('abort', onExternalAbort, {once: true});
  }

  const timeoutId =
    timeoutMs > 0
      ? window.setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, timeoutMs)
      : null;

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method ?? 'GET',
      headers,
      body,
      signal: controller.signal,
    });
  } catch (networkError) {
    if (timedOut) {
      throw createApiError(
        'NETWORK_TIMEOUT',
        'The request timed out. Please check your connection and try again.',
        null,
      );
    }
    if (
      (networkError instanceof Error && networkError.name === 'AbortError') ||
      options.signal?.aborted
    ) {
      throw createApiError('ABORTED', 'The request was cancelled.', null);
    }
    const detail = networkError instanceof Error ? networkError.message : 'Network error';
    throw createApiError(
      'NETWORK_ERROR',
      'Unable to reach the UNLOOP backend service. Verify network connectivity and backend CORS settings.',
      null,
      detail,
    );
  } finally {
    if (timeoutId !== null) {
      window.clearTimeout(timeoutId);
    }
    if (options.signal) {
      options.signal.removeEventListener('abort', onExternalAbort);
    }
  }

  if (!response.ok) {
    const detail = await extractErrorDetail(response);
    const code = mapStatusToCode(response.status);
    const apiError = createApiError(
      code,
      getDefaultStatusMessage(response.status, detail),
      response.status,
      detail,
    );

    if (response.status === 401 && !options.skipAuthRedirect) {
      unauthorizedHandler?.(apiError);
    } else if (response.status === 403 && !options.skipAuthRedirect) {
      forbiddenHandler?.(apiError);
    }

    throw apiError;
  }

  if (response.status === 204) {
    return undefined as TResponse;
  }

  try {
    return (await response.json()) as TResponse;
  } catch {
    throw createApiError(
      'SERVER_ERROR',
      'Received an unexpected response format from the UNLOOP backend.',
      response.status,
    );
  }
}

/**
 * Checks public backend health via GET /health without attaching auth credentials.
 */
export async function checkBackendHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return apiRequest<HealthResponse>(API_ENDPOINTS.health, {
    method: 'GET',
    includeAuth: false,
    skipAuthRedirect: true,
    signal,
  });
}
