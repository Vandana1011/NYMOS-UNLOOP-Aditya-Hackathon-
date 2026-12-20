import { apiRequest, isBackendConfigured } from "@/services/apiClient";
import type { AuthSession } from "@/types/auth";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  privacyConsent: boolean;
}

interface BackendUser {
  user_id: number;
  email: string;
  username: string;
  created_at?: string;
}

interface BackendLoginResponse {
  access_token: string;
  token_type: "bearer";
  user: BackendUser;
}

function toSession(response: BackendLoginResponse): AuthSession {
  return {
    accessToken: response.access_token,
    user: {
      id: String(response.user.user_id),
      fullName: response.user.username,
      email: response.user.email,
      role: "user",
      createdAt: response.user.created_at,
    },
  };
}

/**
 * Auth API adapter (ADR-017).
 * Exact endpoint paths are placeholders pending backend contract freeze.
 * Roles are ALWAYS assigned by the backend — never supplied by the client.
 */
const AUTH_ENDPOINTS = {
  login: "/auth/login",
  register: "/auth/register",
  logout: "/auth/logout",
  forgotPassword: "/auth/forgot-password",
} as const;

export function isAuthBackendReady(): boolean {
  return isBackendConfigured();
}

export async function loginRequest(payload: LoginPayload): Promise<AuthSession> {
  const response = await apiRequest<BackendLoginResponse>(AUTH_ENDPOINTS.login, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return toSession(response);
}

export async function registerRequest(payload: RegisterPayload): Promise<AuthSession> {
  await apiRequest<BackendUser>(AUTH_ENDPOINTS.register, {
    method: "POST",
    body: JSON.stringify({
      username: payload.fullName.trim(),
      email: payload.email,
      password: payload.password,
    }),
  });
  return loginRequest({ email: payload.email, password: payload.password });
}

export async function logoutRequest(): Promise<void> {
  // The backend uses stateless, short-lived JWTs and has no revocation store.
  // AuthContext clears the browser's token when the user signs out.
}

export async function forgotPasswordRequest(email: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(AUTH_ENDPOINTS.forgotPassword, {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

/**
 * Explicit local Demo Mode session for frontend preview only when
 * VITE_API_BASE_URL is not configured. Always grants standard "user" role.
 */
export function createDemoUserSession(email?: string, fullName?: string): AuthSession {
  return {
    user: {
      id: "demo-user-local",
      fullName: fullName?.trim() || "Demo Explorer",
      email: email?.trim() || "demo@unloop.local",
      role: "user",
      createdAt: new Date().toISOString(),
    },
  };
}
