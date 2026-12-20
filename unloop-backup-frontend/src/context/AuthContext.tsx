import {
  createContext,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  isApiClientError,
  setApiAccessToken,
  setForbiddenHandler,
  setUnauthorizedHandler,
} from '@/src/services/apiClient';
import {
  loginWithCredentials,
  registerAccount,
  validateProtectedSession,
} from '@/src/services/authService';
import type {NormalizedApiError} from '@/src/types/api.types';
import type {
  AuthSessionState,
  LoginCredentials,
  LoginResponse,
  RegisterResponse,
  SignupPayload,
  TokenStorageStrategy,
} from '@/src/types/auth';

const SESSION_KEY_TOKEN = 'unloop_access_token';
const SESSION_KEY_USER = 'unloop_auth_user';
const WELCOME_PLAYED_KEY = 'unloop_welcome_intro_played';

export type SessionValidationStatus =
  | 'unauthenticated'
  | 'idle'
  | 'validating'
  | 'authenticated'
  | 'forbidden'
  | 'error';

export interface AuthContextValue extends AuthSessionState {
  sessionStatus: SessionValidationStatus;
  sessionNotice: string | null;
  verificationError: NormalizedApiError | null;
  login: (credentials: LoginCredentials) => Promise<LoginResponse>;
  signup: (payload: SignupPayload) => Promise<RegisterResponse>;
  validateSession: (options?: {force?: boolean; signal?: AbortSignal}) => Promise<boolean>;
  clearSession: (notice?: string | null) => void;
  clearSessionNotice: () => void;
}

const DEFAULT_AUTH_STATE: AuthSessionState = {
  isAuthenticated: false,
  userDisplayName: null,
  user: null,
  accessToken: null,
  tokenType: null,
  isLoading: false,
};

export const AuthContext = createContext<AuthContextValue>({
  ...DEFAULT_AUTH_STATE,
  sessionStatus: 'unauthenticated',
  sessionNotice: null,
  verificationError: null,
  login: async () => {
    throw new Error('AuthProvider is missing.');
  },
  signup: async () => {
    throw new Error('AuthProvider is missing.');
  },
  validateSession: async () => false,
  clearSession: () => undefined,
  clearSessionNotice: () => undefined,
});

function readStoredSession(strategy: TokenStorageStrategy): Partial<AuthSessionState> | null {
  if (strategy !== 'session') {
    return null;
  }
  try {
    const token = window.sessionStorage.getItem(SESSION_KEY_TOKEN);
    const rawUser = window.sessionStorage.getItem(SESSION_KEY_USER);
    if (!token || !rawUser) {
      return null;
    }
    const parsedUser = JSON.parse(rawUser) as AuthSessionState['user'];
    if (!parsedUser || typeof parsedUser.username !== 'string') {
      return null;
    }
    return {
      isAuthenticated: true,
      accessToken: token,
      tokenType: 'bearer',
      user: parsedUser,
      userDisplayName: parsedUser.username,
    };
  } catch {
    return null;
  }
}

function writeStoredSession(
  strategy: TokenStorageStrategy,
  token: string | null,
  user: AuthSessionState['user'],
): void {
  if (strategy !== 'session') {
    return;
  }
  try {
    if (token && user) {
      window.sessionStorage.setItem(SESSION_KEY_TOKEN, token);
      window.sessionStorage.setItem(SESSION_KEY_USER, JSON.stringify(user));
    } else {
      window.sessionStorage.removeItem(SESSION_KEY_TOKEN);
      window.sessionStorage.removeItem(SESSION_KEY_USER);
    }
  } catch {
    // Ignore restricted browser storage errors gracefully.
  }
}

interface AuthProviderProps {
  children: ReactNode;
  /** Configurable token storage strategy. Defaults to memory-only pending security review. */
  storageStrategy?: TokenStorageStrategy;
  /** Optional initial state supplied by isolated tests or SSR/hydration. */
  initialState?: Partial<AuthSessionState>;
}

/**
 * Central authentication state provider synchronizing the JWT bearer token
 * with apiClient, enforcing server-side GET /protected validation, and
 * handling 401/403 responses distinctly. Never logs tokens or plaintext passwords.
 */
export function AuthProvider({
  children,
  storageStrategy = 'memory',
  initialState,
}: AuthProviderProps) {
  const [state, setState] = useState<AuthSessionState>(() => {
    const restored = initialState ? null : readStoredSession(storageStrategy);
    return {
      ...DEFAULT_AUTH_STATE,
      ...restored,
      ...initialState,
    };
  });

  const [sessionStatus, setSessionStatus] = useState<SessionValidationStatus>(() => {
    const hasInitialAuth = Boolean(
      initialState?.isAuthenticated ??
        (initialState ? false : readStoredSession(storageStrategy)?.isAuthenticated),
    );
    return hasInitialAuth ? 'idle' : 'unauthenticated';
  });
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const [verificationError, setVerificationError] = useState<NormalizedApiError | null>(null);

  const verifiedTokenRef = useRef<string | null>(null);
  const validationInFlightRef = useRef<Promise<boolean> | null>(null);

  // Synchronize Bearer token into the centralized API client without logging it.
  useEffect(() => {
    setApiAccessToken(state.accessToken);
  }, [state.accessToken]);

  const clearSession = useCallback(
    (notice: string | null = null) => {
      verifiedTokenRef.current = null;
      validationInFlightRef.current = null;
      setApiAccessToken(null);
      writeStoredSession(storageStrategy, null, null);
      setState(DEFAULT_AUTH_STATE);
      setSessionStatus('unauthenticated');
      setVerificationError(null);
      setSessionNotice(notice);
    },
    [storageStrategy],
  );

  const clearSessionNotice = useCallback(() => {
    setSessionNotice(null);
  }, []);

  // Register global 401/403 handlers so protected API failures stay synchronized with auth state.
  useEffect(() => {
    setUnauthorizedHandler((error) => {
      clearSession(error.message || 'Your session has expired. Please log in again.');
    });

    setForbiddenHandler((error) => {
      setVerificationError(error);
      setSessionStatus('forbidden');
    });

    return () => {
      setUnauthorizedHandler(null);
      setForbiddenHandler(null);
    };
  }, [clearSession]);

  /**
   * Verifies the active JWT token against GET /protected on the backend.
   * Deduplicates concurrent calls and avoids re-checking an already-verified token
   * unless `force: true` is passed.
   */
  const validateSession = useCallback(
    async (options: {force?: boolean; signal?: AbortSignal} = {}): Promise<boolean> => {
      const token = state.accessToken;
      if (!state.isAuthenticated || !token) {
        setSessionStatus('unauthenticated');
        return false;
      }

      if (!options.force && verifiedTokenRef.current === token && sessionStatus === 'authenticated') {
        return true;
      }

      if (!options.force && validationInFlightRef.current) {
        return validationInFlightRef.current;
      }

      setSessionStatus('validating');
      setVerificationError(null);

      const request = validateProtectedSession(options.signal)
        .then(() => {
          verifiedTokenRef.current = token;
          setSessionStatus('authenticated');
          setVerificationError(null);
          return true;
        })
        .catch((error: unknown) => {
          if (isApiClientError(error)) {
            if (error.code === 'ABORTED') {
              return false;
            }
            if (error.status === 401) {
              clearSession(error.message || 'Your session has expired. Please log in again.');
              return false;
            }
            if (error.status === 403) {
              verifiedTokenRef.current = null;
              setVerificationError(error);
              setSessionStatus('forbidden');
              return false;
            }
            setVerificationError(error);
          } else {
            setVerificationError(null);
          }
          setSessionStatus('error');
          return false;
        })
        .finally(() => {
          validationInFlightRef.current = null;
        });

      validationInFlightRef.current = request;
      return request;
    },
    [clearSession, sessionStatus, state.accessToken, state.isAuthenticated],
  );

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<LoginResponse> => {
      setState((prev) => ({...prev, isLoading: true}));
      setSessionNotice(null);
      setVerificationError(null);
      try {
        const response = await loginWithCredentials(credentials);

        verifiedTokenRef.current = null;
        setApiAccessToken(response.access_token);
        writeStoredSession(storageStrategy, response.access_token, response.user);

        // Allow the cinematic welcome logo formation to play once after each fresh login.
        try {
          window.sessionStorage.removeItem(WELCOME_PLAYED_KEY);
        } catch {
          // Ignore storage restrictions.
        }

        setState({
          isAuthenticated: true,
          accessToken: response.access_token,
          tokenType: response.token_type,
          user: response.user,
          userDisplayName: response.user.username,
          isLoading: false,
        });
        setSessionStatus('idle');

        return response;
      } catch (error) {
        setState((prev) => ({...prev, isLoading: false}));
        throw error;
      }
    },
    [storageStrategy],
  );

  /**
   * Calls POST /auth/register. Never grants authenticated access because
   * registration does not return an access token.
   */
  const signup = useCallback(async (payload: SignupPayload): Promise<RegisterResponse> => {
    setState((prev) => ({...prev, isLoading: true}));
    try {
      const response = await registerAccount(payload);
      setState((prev) => ({...prev, isLoading: false}));
      return response;
    } catch (error) {
      setState((prev) => ({...prev, isLoading: false}));
      throw error;
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      sessionStatus,
      sessionNotice,
      verificationError,
      login,
      signup,
      validateSession,
      clearSession,
      clearSessionNotice,
    }),
    [
      clearSession,
      clearSessionNotice,
      login,
      sessionNotice,
      sessionStatus,
      signup,
      state,
      validateSession,
      verificationError,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export {useAuth} from '@/src/hooks/useAuth';
