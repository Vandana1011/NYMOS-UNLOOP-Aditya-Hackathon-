import {MailCheck} from 'lucide-react';
import {useEffect} from 'react';
import {Link} from 'react-router-dom';
import {AuthErrorMessage} from '@/src/components/auth/AuthErrorMessage';
import {APP_ROUTES} from '@/src/config/navigation';

/**
 * Email verification view clearly marked unavailable until supported by the backend.
 */
export function VerifyEmailPage() {
  useEffect(() => {
    document.title = 'Verify Email — UNLOOP';
  }, []);

  return (
    <div>
      <header className="mb-7">
        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#E5D5DA] bg-[#EED6DF]/40 text-[#681332]">
          <MailCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="font-editorial text-[34px] sm:text-[38px] font-medium leading-[1.12] tracking-[-0.015em] text-[#681332]">
          Verify your email.
        </h1>
        <p className="mt-2 font-body text-[15px] leading-[1.6] text-[#78656E]">
          Email verification workflows will activate once supported by the UNLOOP backend.
        </p>
      </header>

      <div className="space-y-5">
        <AuthErrorMessage
          tone="info"
          message="Email verification is not yet supported in the current backend implementation."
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
