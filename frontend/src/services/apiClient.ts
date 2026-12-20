import { ApiError } from "@/types/api";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, "") || "";
const DEFAULT_TIMEOUT_MS = 15_000;

export function isBackendConfigured(): boolean {
  return Boolean(API_BASE_URL);
}

interface RequestOptions extends RequestInit {
  timeoutMs?: number;
  onUnauthorized?: () => void;
}

/**
 * Central typed API client for UNLOOP (ADR-017).
 * - Never exposes secrets in frontend code.
 * - Explicitly surfaces 401, 403, 429, timeout, and network errors.
 * - Does NOT fabricate fallback results when backend is unavailable.
 */
export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError({
      status: 0,
      code: "NOT_CONFIGURED",
      message: "Backend API base URL is not configured (VITE_API_BASE_URL).",
    });
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  const headers = new Headers(options.headers);
  const accessToken = sessionStorage.getItem("unloop.accessToken");
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  const isFormData = options.body instanceof FormData;
  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      credentials: "include",
      signal: controller.signal,
    });

    if (response.status === 401) {
      options.onUnauthorized?.();
      throw new ApiError({
        status: 401,
        code: "UNAUTHENTICATED",
        message: "Your session has expired. Please sign in again.",
      });
    }

    if (response.status === 403) {
      throw new ApiError({
        status: 403,
        code: "FORBIDDEN",
        message: "You do not have permission to access this resource.",
      });
    }

    if (response.status === 429) {
      const retryHeader = response.headers.get("Retry-After");
      const retryAfterSeconds = retryHeader ? Number.parseInt(retryHeader, 10) : undefined;
      throw new ApiError({
        status: 429,
        code: "RATE_LIMITED",
        message: "Too many requests. Please wait a moment and try again.",
        retryAfterSeconds: Number.isFinite(retryAfterSeconds) ? retryAfterSeconds : undefined,
      });
    }

    if (!response.ok) {
      let detail = `Request failed (${response.status}).`;
      try {
        const body = (await response.json()) as { message?: string; error?: string; detail?: string };
        detail = body.message || body.error || body.detail || detail;
      } catch {
        // Keep generic message when response body is not JSON.
      }
      throw new ApiError({
        status: response.status,
        code: "SERVER_ERROR",
        message: detail,
      });
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError({
        status: 0,
        code: "TIMEOUT",
        message: "The request took too long to respond. Please try again.",
      });
    }
    throw new ApiError({
      status: 0,
      code: "NETWORK_ERROR",
      message: "Unable to reach the server. Check your connection and try again.",
    });
  } finally {
    window.clearTimeout(timeoutId);
  }
}
