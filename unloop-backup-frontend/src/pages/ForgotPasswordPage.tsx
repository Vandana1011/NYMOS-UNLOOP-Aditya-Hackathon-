import {Mail} from 'lucide-react';
import {useEffect} from 'react';
import {Link} from 'react-router-dom';
import {AuthErrorMessage} from '@/src/components/auth/AuthErrorMessage';
import {APP_ROUTES} from '@/src/config/navigation';

/**
 * Password recovery view clearly marked unavailable until supported by the FastAPI backend.
 */
export function ForgotPasswordPage() {
  useEffect(() => {
    document.title = 'Forgot Password — UNLOOP';
  }, []);

  return (
    <div>
      <header className="mb-7">
        <h1 className="font-editorial text-[34px] sm:text-[38px] font-medium leading-[1.12] tracking-[-0.015em] text-[#681332]">
          Reset your password.
        </h1>
        <p className="mt-2 font-body text-[15px] leading-[1.6] text-[#78656E]">
          Account password recovery will connect here once supported by the UNLOOP backend.
        </p>
      </header>

      <div className="space-y-5">
        <AuthErrorMessage
          tone="info"
          message="Password recovery is not yet supported in the current backend implementation. Please contact your team administrator if you need account assistance."
        />

        <div className="space-y-1.5 opacity-60">
          <label
            htmlFor="forgot-email"
            className="block font-body text-[14px] font-medium text-[#251C21]"
          >
            Email address
          </label>
          <div className="relative">
            <Mail
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-[17px] w-[17px] text-[#78656E]"
            />
            <input
              id="forgot-email"
              name="email"
              type="email"
              disabled
              placeholder="Unavailable until backend support is enabled"
              className="h-[48px] w-full rounded-[9px] border border-[#E5D5DA] bg-[#FFFCF9] pl-10 pr-4 font-body text-[15px] text-[#251C21] cursor-not-allowed"
            />
          </div>
        </div>

        <button
          type="button"
          disabled
          aria-disabled="true"
          className="inline-flex h-[50px] w-full items-center justify-center rounded-[9px] bg-[#681332] font-body text-[15px] font-medium text-[#F8F4EE] opacity-55 cursor-not-allowed"
        >
          Request reset link
        </button>
      </div>

      <p className="mt-7 text-center font-body text-[14.5px] text-[#78656E]">
        Remembered your password?{' '}
        <Link
          to={APP_ROUTES.login}
          className="font-semibold text-[#681332] hover:text-[#4E0E26] underline-offset-4 hover:underline transition-colors"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
