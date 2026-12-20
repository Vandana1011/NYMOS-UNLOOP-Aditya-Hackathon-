import {useEffect} from 'react';
import {Link, Navigate, Outlet, useLocation} from 'react-router-dom';
import {APP_ROUTES} from '@/src/config/navigation';
import {useAuth} from '@/src/context/AuthContext';
import {isApiConfigured} from '@/src/services/apiClient';

/**
 * Route guard enforcing authentication on protected application pages.
 * Verifies sessions server-side via GET /protected when a token is present
 * and the FastAPI backend is configured. Handles 401 (redirect to /login)
 * and 403 (distinct access-denied screen) separately.
 */
export function ProtectedRoute() {
  const {
    isAuthenticated,
    accessToken,
    sessionStatus,
    sessionNotice,
    verificationError,
    validateSession,
    clearSession,
  } = useAuth();
  const location = useLocation();

  const shouldVerifyServerSide = isAuthenticated && Boolean(accessToken) && isApiConfigured();

  useEffect(() => {
    if (!shouldVerifyServerSide) {
      return;
    }
    if (sessionStatus === 'idle') {
      void validateSession();
    }
  }, [sessionStatus, shouldVerifyServerSide, validateSession]);

  if (!isAuthenticated) {
    return (
      <Navigate
        to={APP_ROUTES.login}
        replace
        state={{from: location, sessionNotice}}
      />
    );
  }

  if (shouldVerifyServerSide && (sessionStatus === 'idle' || sessionStatus === 'validating')) {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-[#F8F4EE] px-6 text-[#251C21]"
        aria-busy="true"
        aria-live="polite"
      >
        <div className="max-w-md text-center">
          <p className="text-xs font-medium tracking-[0.22em] text-[#681332] uppercase">
            UNLOOP
          </p>
          <p className="mt-4 text-sm text-[#78656E]">Verifying your session…</p>
        </div>
      </main>
    );
  }

  if (shouldVerifyServerSide && sessionStatus === 'forbidden') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F4EE] px-6 text-[#251C21]">
        <div className="max-w-md border border-[#681332]/15 bg-white/75 p-10 text-center">
          <p className="text-xs font-medium tracking-[0.22em] text-[#681332] uppercase">
            Access Denied
          </p>
          <h1 className="mt-4 text-2xl font-medium tracking-tight text-[#251C21]">
            You do not have permission to view this page.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#78656E]">
            {verificationError?.message ??
              'Your account is signed in, but the server denied access to this protected resource.'}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to={APP_ROUTES.home}
              className="inline-flex min-h-[42px] items-center justify-center border border-[#681332]/25 px-5 text-sm font-medium text-[#681332] transition-colors hover:bg-[#EED6DF]/40"
            >
              Return Home
            </Link>
            <button
              type="button"
              onClick={() => clearSession()}
              className="inline-flex min-h-[42px] items-center justify-center bg-[#681332] px-5 text-sm font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26]"
            >
              Sign out
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (shouldVerifyServerSide && sessionStatus === 'error') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F4EE] px-6 text-[#251C21]">
        <div className="max-w-md border border-[#681332]/15 bg-white/75 p-10 text-center">
          <p className="text-xs font-medium tracking-[0.22em] text-[#681332] uppercase">
            Session Check Unavailable
          </p>
          <h1 className="mt-4 text-2xl font-medium tracking-tight text-[#251C21]">
            Unable to verify your session.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#78656E]">
            {verificationError?.message ??
              'The UNLOOP backend could not be reached to confirm your session status.'}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => void validateSession({force: true})}
              className="inline-flex min-h-[42px] items-center justify-center bg-[#681332] px-5 text-sm font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26]"
            >
              Retry check
            </button>
            <button
              type="button"
              onClick={() => clearSession()}
              className="inline-flex min-h-[42px] items-center justify-center border border-[#681332]/25 px-5 text-sm font-medium text-[#681332] transition-colors hover:bg-[#EED6DF]/40"
            >
              Back to Login
            </button>
          </div>
        </div>
      </main>
    );
  }

  return <Outlet />;
}
