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
  return apiRequest<AuthSession>(AUTH_ENDPOINTS.login, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function registerRequest(payload: RegisterPayload): Promise<AuthSession> {
  return apiRequest<AuthSession>(AUTH_ENDPOINTS.register, {
    method: "POST",
    body: JSON.stringify({
      fullName: payload.fullName,
      email: payload.email,
      password: payload.password,
      privacyConsent: payload.privacyConsent,
    }),
  });
}

export async function logoutRequest(): Promise<void> {
  if (!isBackendConfigured()) return;
  await apiRequest<void>(AUTH_ENDPOINTS.logout, { method: "POST" });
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
