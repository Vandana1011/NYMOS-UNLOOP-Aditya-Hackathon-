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
const SESSION_KEY = "unloop.session";

function readStoredSession(): AuthSession | null {
  try {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (!stored) return null;
    const session = JSON.parse(stored) as AuthSession;
    if (!session.user?.id || !session.accessToken) return null;
    return session;
  } catch {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    return null;
  }
}

/**
 * AuthContext holds verified session state returned by the backend.
 * Role-based access control MUST also be enforced independently by the backend (ADR-018).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<AuthSession | null>(readStoredSession);
  const [isLoading] = useState(false);
  const [hasSeenWelcomeThisSession, setHasSeenWelcomeThisSession] = useState<boolean>(
    () => sessionStorage.getItem(WELCOME_SESSION_KEY) === "true"
  );

  const setSession = useCallback((nextSession: AuthSession | null) => {
    setSessionState(nextSession);
    if (nextSession?.accessToken) {
      sessionStorage.setItem(ACCESS_TOKEN_KEY, nextSession.accessToken);
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    } else {
      sessionStorage.removeItem(ACCESS_TOKEN_KEY);
      sessionStorage.removeItem(SESSION_KEY);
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
    sessionStorage.removeItem(SESSION_KEY);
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
