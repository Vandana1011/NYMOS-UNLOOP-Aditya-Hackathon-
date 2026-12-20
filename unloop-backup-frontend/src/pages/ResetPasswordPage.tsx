import {useEffect} from 'react';
import {Link} from 'react-router-dom';
import {AuthErrorMessage} from '@/src/components/auth/AuthErrorMessage';
import {APP_ROUTES} from '@/src/config/navigation';

/**
 * Password reset completion view clearly marked unavailable until supported by the backend.
 */
export function ResetPasswordPage() {
  useEffect(() => {
    document.title = 'Set New Password — UNLOOP';
  }, []);

  return (
    <div>
      <header className="mb-7">
        <h1 className="font-editorial text-[34px] sm:text-[38px] font-medium leading-[1.12] tracking-[-0.015em] text-[#681332]">
          Set a new password.
        </h1>
        <p className="mt-2 font-body text-[15px] leading-[1.6] text-[#78656E]">
          Token-based password resets will activate once backend support is provided.
        </p>
      </header>

      <div className="space-y-5">
        <AuthErrorMessage
          tone="info"
          message="Password reset completion is not yet supported in the current backend implementation."
        />

        <div className="pt-2 text-center">
          <Link
            to={APP_ROUTES.login}
            className="font-body text-[14.5px] font-semibold text-[#681332] hover:text-[#4E0E26] underline-offset-4 hover:underline transition-colors"
          >
            Return to Log in
          </Link>
        </div>
      </div>
    </div>
  );
}
