import {
  apiRequest,
  checkBackendHealth,
  isApiClientError,
  isApiConfigured,
} from '@/src/services/apiClient';
import {
  API_ENDPOINTS,
  type HealthResponse,
  type ProtectedSessionResponse,
} from '@/src/types/api.types';
import type {
  AuthErrorCode,
  AuthServiceError,
  LoginCredentials,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  SignupPayload,
} from '@/src/types/auth';

/**
 * Confirmed FastAPI authentication endpoint constants.
 */
export const AUTH_ENDPOINTS = {
  register: API_ENDPOINTS.authRegister,
  login: API_ENDPOINTS.authLogin,
  protected: API_ENDPOINTS.protected,
  health: API_ENDPOINTS.health,
} as const;

const REQUEST_TIMEOUT_MS = 12000;

/**
 * Features not confirmed in the current FastAPI backend remain disabled until supported.
 */
export function isGoogleOAuthConfigured(): boolean {
  return false;
}

export function isAuthEndpointConfigured(): boolean {
  return isApiConfigured();
}

export function getGoogleOAuthUrl(): string | null {
  return null;
}

function createAuthError(
  code: AuthErrorCode,
  message: string,
  status: number | null = null,
): AuthServiceError {
  const error = new Error(message) as AuthServiceError;
  error.name = 'AuthServiceError';
  error.code = code;
  error.status = status;
  return error;
}

function mapApiError(error: unknown, context: 'login' | 'register'): AuthServiceError {
  if (isApiClientError(error)) {
    if (error.code === 'NETWORK_TIMEOUT') {
      return createAuthError(
        'NETWORK_TIMEOUT',
        'The request timed out. Please check your connection and try again.',
        null,
      );
    }

    if (error.code === 'RATE_LIMITED' || error.status === 429) {
      return createAuthError(
        'RATE_LIMITED',
        'Too many attempts were made. Please wait a moment and try again.',
        error.status,
      );
    }

    if (context === 'login' && error.status === 401) {
      return createAuthError('INVALID_CREDENTIALS', 'Invalid email or password.', error.status);
    }

    if (context === 'register' && error.status === 409) {
      return createAuthError(
        'ACCOUNT_EXISTS',
        'An account with this email or username already exists.',
        error.status,
      );
    }

    if (error.status === 422 || error.status === 400) {
      return createAuthError(
        'VALIDATION_ERROR',
        error.detail ?? 'Please review the information you entered and try again.',
        error.status,
      );
    }

    if (error.status === null) {
      return createAuthError(
        'BACKEND_UNAVAILABLE',
        'The authentication service is currently unavailable. Please try again later.',
        null,
      );
    }

    return createAuthError(
      'UNKNOWN_ERROR',
      'Something went wrong while contacting the authentication service. Please try again.',
      error.status,
    );
  }

  if (error instanceof Error && error.name === 'AbortError') {
    return createAuthError(
      'NETWORK_TIMEOUT',
      'The request timed out. Please check your connection and try again.',
      null,
    );
  }

  return createAuthError(
    'BACKEND_UNAVAILABLE',
    'The authentication service is currently unavailable. Please try again later.',
    null,
  );
}

/**
 * Registers a new account via POST /auth/register.
 * Sends strictly { email, username, password } (HTTP 201 returns user record without token).
 */
export async function registerAccount(payload: SignupPayload): Promise<RegisterResponse> {
  if (!isApiConfigured()) {
    throw createAuthError(
      'BACKEND_UNAVAILABLE',
      'Account registration is not yet connected to the backend service. Live registration will be enabled once backend integration is configured.',
      null,
    );
  }

  const requestBody: RegisterRequest = {
    email: payload.email.trim(),
    username: payload.username.trim(),
    password: payload.password,
  };

  try {
    return await apiRequest<RegisterResponse>(AUTH_ENDPOINTS.register, {
      method: 'POST',
      body: requestBody,
      includeAuth: false,
      skipAuthRedirect: true,
      timeoutMs: REQUEST_TIMEOUT_MS,
    });
  } catch (error) {
    throw mapApiError(error, 'register');
  }
}

/**
 * Authenticates an existing user via POST /auth/login.
 * Sends strictly { email, password } and returns { access_token, token_type, user }.
 * Skips global 401 redirect so invalid credentials surface as "Invalid email or password.".
 */
export async function loginWithCredentials(credentials: LoginCredentials): Promise<LoginResponse> {
  if (!isApiConfigured()) {
    throw createAuthError(
      'BACKEND_UNAVAILABLE',
      'Sign-in is not yet connected to the backend service. Live authentication will be enabled once backend integration is configured.',
      null,
    );
  }

  const requestBody: LoginRequest = {
    email: credentials.email.trim(),
    password: credentials.password,
  };

  try {
    return await apiRequest<LoginResponse>(AUTH_ENDPOINTS.login, {
      method: 'POST',
      body: requestBody,
      includeAuth: false,
      skipAuthRedirect: true,
      timeoutMs: REQUEST_TIMEOUT_MS,
    });
  } catch (error) {
    throw mapApiError(error, 'login');
  }
}

/**
 * Validates the active JWT session server-side via GET /protected.
 * Do not assume token possession alone guarantees an active session.
 */
export async function validateProtectedSession(
  signal?: AbortSignal,
): Promise<ProtectedSessionResponse> {
  return apiRequest<ProtectedSessionResponse>(AUTH_ENDPOINTS.protected, {
    method: 'GET',
    includeAuth: true,
    signal,
    timeoutMs: REQUEST_TIMEOUT_MS,
  });
}

/**
 * Checks public backend health via GET /health.
 */
export async function verifyBackendHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return checkBackendHealth(signal);
}

/**
 * Unsupported backend feature guards — never invent endpoints or mock success.
 */
export async function requestPasswordReset(): Promise<never> {
  throw createAuthError(
    'FEATURE_UNSUPPORTED',
    'Password recovery is not yet supported by the current backend service.',
    null,
  );
}

export async function resetPasswordWithToken(): Promise<never> {
  throw createAuthError(
    'FEATURE_UNSUPPORTED',
    'Password reset completion is not yet supported by the current backend service.',
    null,
  );
}

export async function verifyEmailToken(): Promise<never> {
  throw createAuthError(
    'FEATURE_UNSUPPORTED',
    'Email verification is not yet supported by the current backend service.',
    null,
  );
}
