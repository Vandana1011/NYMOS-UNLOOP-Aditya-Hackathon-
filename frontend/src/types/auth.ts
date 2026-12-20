export type UserRole = "user" | "admin";

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  /** Role MUST be assigned by the backend — never trusted from client selection. */
  role: UserRole;
  createdAt?: string;
}

export interface AuthSession {
  user: AuthUser;
  /** Short lived backend bearer token used for authenticated API requests. */
  accessToken?: string;
  expiresAt?: string;
}
