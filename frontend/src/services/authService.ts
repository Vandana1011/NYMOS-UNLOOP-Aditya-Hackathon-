import {
  apiRequest,
  isBackendConfigured,
  setAccessToken,
} from "@/services/apiClient";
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

const AUTH_ENDPOINTS = {
  login: "/auth/login",
  register: "/auth/register",
  logout: "/auth/logout",
  forgotPassword: "/auth/forgot-password",
} as const;

interface BackendLoginResponse {
  access_token: string;
  token_type: string;
  user: {
    user_id: number | string;
    email: string;
    username: string;
  };
}

interface BackendRegisterResponse {
  user_id: number | string;
  email: string;
  username: string;
  created_at?: string;
  is_active?: boolean;
}

export function isAuthBackendReady(): boolean {
  return isBackendConfigured();
}

export async function loginRequest(
  payload: LoginPayload
): Promise<AuthSession> {
  const response = await apiRequest<BackendLoginResponse>(
    AUTH_ENDPOINTS.login,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  setAccessToken(response.access_token);

  return {
    accessToken: response.access_token,
    user: {
      id: String(response.user.user_id),
      fullName: response.user.username,
      email: response.user.email,
      role: "user",
    },
  };
}

export async function registerRequest(
  payload: RegisterPayload
): Promise<AuthSession> {
  await apiRequest<BackendRegisterResponse>(
    AUTH_ENDPOINTS.register,
    {
      method: "POST",
      body: JSON.stringify({
        username: payload.fullName.trim(),
        email: payload.email.trim(),
        password: payload.password,
      }),
    }
  );

  // Registration creates the account; login obtains its JWT.
  return loginRequest({
    email: payload.email.trim(),
    password: payload.password,
  });
}

export async function logoutRequest(): Promise<void> {
  setAccessToken(null);

  // Backend currently has no logout endpoint.
}

export async function forgotPasswordRequest(
  _email: string
): Promise<{ message: string }> {
  throw new Error(
    "Password recovery is not yet available. Please contact the administrator."
  );
}

export function createDemoUserSession(
  email?: string,
  fullName?: string
): AuthSession {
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