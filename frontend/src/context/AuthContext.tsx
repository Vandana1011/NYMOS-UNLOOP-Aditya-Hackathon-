import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { AuthSession, AuthUser } from "@/types/auth";

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasSeenWelcomeThisSession: boolean;
  markWelcomeSeen: () => void;
  setSession: (session: AuthSession | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const WELCOME_SESSION_KEY = "unloop.welcomeSeen";
const ACCESS_TOKEN_KEY = "unloop.accessToken";

/**
 * AuthContext holds verified session state returned by the backend.
 * Role-based access control MUST also be enforced independently by the backend (ADR-018).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<AuthSession | null>(null);
  const [isLoading] = useState(false);
  const [hasSeenWelcomeThisSession, setHasSeenWelcomeThisSession] = useState<boolean>(
    () => sessionStorage.getItem(WELCOME_SESSION_KEY) === "true"
  );

  const setSession = useCallback((nextSession: AuthSession | null) => {
    setSessionState(nextSession);
    if (nextSession?.accessToken) {
      sessionStorage.setItem(ACCESS_TOKEN_KEY, nextSession.accessToken);
    } else {
      sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    }
    if (nextSession) {
      sessionStorage.removeItem(WELCOME_SESSION_KEY);
      setHasSeenWelcomeThisSession(false);
    }
  }, []);

  const markWelcomeSeen = useCallback(() => {
    sessionStorage.setItem(WELCOME_SESSION_KEY, "true");
    setHasSeenWelcomeThisSession(true);
  }, []);

  const logout = useCallback(() => {
    setSessionState(null);
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(WELCOME_SESSION_KEY);
    setHasSeenWelcomeThisSession(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      isAuthenticated: Boolean(session?.user),
      isLoading,
      hasSeenWelcomeThisSession,
      markWelcomeSeen,
      setSession,
      logout,
    }),
    [session, isLoading, hasSeenWelcomeThisSession, markWelcomeSeen, setSession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return ctx;
}
