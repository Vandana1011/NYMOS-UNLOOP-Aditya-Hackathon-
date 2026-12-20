/**
 * Authentication TypeScript interfaces matching the confirmed FastAPI Pydantic schemas.
 */

export interface BackendUser {
  user_id: number;
  email: string;
  username: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
}

export interface RegisterResponse {
  user_id: number;
  email: string;
  username: string;
  created_at: string | null;
  is_active: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: BackendUser;
}

export interface AuthenticatedUser {
  user_id: number;
  email: string;
  username: string;
}

/**
 * Configurable session storage strategy. Defaults to memory-only until
 * backend cookie/refresh security policy is reviewed.
 */
export type TokenStorageStrategy = 'memory' | 'session';

export interface AuthSessionState {
  /** Strictly reflects verified FastAPI login state. Never mocked client-side. */
  isAuthenticated: boolean;
  /** Convenience display name derived from the authenticated user's username. */
  userDisplayName: string | null;
  user: AuthenticatedUser | null;
  /** Active JWT bearer token (never logged and never stored with plaintext passwords). */
  accessToken: string | null;
  tokenType: string | null;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupPayload {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}

export type AuthErrorCode =
  | 'BACKEND_UNAVAILABLE'
  | 'INVALID_CREDENTIALS'
  | 'ACCOUNT_EXISTS'
  | 'RATE_LIMITED'
  | 'NETWORK_TIMEOUT'
  | 'VALIDATION_ERROR'
  | 'FEATURE_UNSUPPORTED'
  | 'UNKNOWN_ERROR';

export interface AuthServiceError extends Error {
  code: AuthErrorCode;
  status: number | null;
}

export type PasswordStrengthLevel = 'weak' | 'moderate' | 'strong';

export interface PasswordStrengthResult {
  level: PasswordStrengthLevel;
  label: 'Weak' | 'Moderate' | 'Strong';
  score: number;
  feedback: string;
}

export interface LoginFieldErrors {
  email?: string;
  password?: string;
}

export interface SignupFieldErrors {
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  acceptedTerms?: string;
}
