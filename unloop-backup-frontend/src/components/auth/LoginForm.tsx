import {AlertCircle, Loader2, Mail} from 'lucide-react';
import {type FormEvent, useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {AuthErrorMessage} from '@/src/components/auth/AuthErrorMessage';
import {GoogleAuthButton} from '@/src/components/auth/GoogleAuthButton';
import {PasswordInput} from '@/src/components/auth/PasswordInput';
import {APP_ROUTES} from '@/src/config/navigation';
import {useAuth} from '@/src/hooks/useAuth';
import {useReducedMotion} from '@/src/hooks/useReducedMotion';
import type {AuthServiceError, LoginFieldErrors} from '@/src/types/auth';
import {validateEmail, validateLoginForm, validateLoginPassword} from '@/src/utils/authValidation';

interface LoginLocationState {
  registrationSuccess?: boolean;
  email?: string;
}

/**
 * Login form matching POST /auth/login ({ email, password }).
 * Never simulates authentication or stores plaintext passwords.
 */
export function LoginForm() {
  const {login} = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  const locationState = (location.state as LoginLocationState | null) ?? null;

  const [email, setEmail] = useState(locationState?.email ?? '');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(
    locationState?.registrationSuccess
      ? 'Account created successfully. Please log in with your email and password.'
      : null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    setFormError(null);
    setSuccessNotice(null);
    const errors = validateLoginForm(email, password);
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await login({
        email: email.trim(),
        password,
      });

      setIsExiting(true);
      const delay = prefersReducedMotion ? 0 : 240;
      window.setTimeout(() => {
        navigate(APP_ROUTES.welcome, {replace: true});
      }, delay);
    } catch (error) {
      const authError = error as Partial<AuthServiceError>;
      setFormError(
        authError?.message ?? 'We could not sign you in right now. Please try again later.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={isExiting ? 'unloop-auth-form-exit' : undefined}>
      <header className="mb-7">
        <h1 className="font-editorial text-[34px] sm:text-[40px] font-medium leading-[1.12] tracking-[-0.015em] text-[#681332]">
          Welcome back.
        </h1>
        <p className="mt-2 font-body text-[15.5px] leading-[1.55] text-[#78656E]">
          Continue your journey with UNLOOP.
        </p>
      </header>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {successNotice && <AuthErrorMessage message={successNotice} tone="success" />}
        {formError && <AuthErrorMessage message={formError} tone="error" />}

        {/* Email address */}
        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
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
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={isSubmitting}
              value={email}
              placeholder="Enter your email address"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
              onChange={(event) => {
                setEmail(event.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({...prev, email: validateEmail(event.target.value)}));
                }
              }}
              onBlur={() => {
                if (email.length > 0) {
                  setFieldErrors((prev) => ({...prev, email: validateEmail(email)}));
                }
              }}
              className={`h-[48px] w-full rounded-[9px] border bg-[#FFFCF9] pl-10 pr-4 font-body text-[15px] text-[#251C21] placeholder:text-[#78656E]/70 transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-65 ${
                fieldErrors.email
                  ? 'border-[#B42318] focus:border-[#B42318] focus:ring-2 focus:ring-[#B42318]/18'
                  : 'border-[#E5D5DA] focus:border-[#681332] focus:ring-2 focus:ring-[#681332]/14'
              }`}
            />
          </div>
          {fieldErrors.email && (
            <p
              id="login-email-error"
              role="alert"
              className="flex items-start gap-1.5 font-body text-[12.5px] leading-[1.4] text-[#B42318]"
            >
              <AlertCircle className="mt-[2px] h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.email}</span>
            </p>
          )}
        </div>

        {/* Password */}
        <PasswordInput
          id="login-password"
          name="password"
          label="Password"
          value={password}
          placeholder="Enter your password"
          autoComplete="current-password"
          disabled={isSubmitting}
          error={fieldErrors.password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({
                ...prev,
                password: validateLoginPassword(event.target.value),
              }));
            }
          }}
        />

        {/* Remember me (disabled until backend supports persistent sessions) & Forgot password */}
        <div className="space-y-1.5 pt-0.5">
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="login-remember"
              className="inline-flex items-center gap-2.5 select-none font-body text-[13.5px] text-[#78656E] cursor-not-allowed"
            >
              <input
                id="login-remember"
                name="rememberMe"
                type="checkbox"
                checked={false}
                disabled
                aria-disabled="true"
                aria-describedby="login-remember-note"
                onChange={() => undefined}
                className="unloop-checkbox opacity-55 cursor-not-allowed"
              />
              <span>Remember me</span>
            </label>

            <Link
              to={APP_ROUTES.forgotPassword}
              className="font-body text-[13.5px] font-medium text-[#681332] hover:text-[#4E0E26] underline-offset-4 hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
            >
              Forgot password?
            </Link>
          </div>
          <p id="login-remember-note" className="font-body text-[11.5px] text-[#78656E]">
            Persistent sessions are not yet supported by the current backend.
          </p>
        </div>

        {/* Primary submit button */}
        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="mt-1 inline-flex h-[50px] w-full items-center justify-center gap-2.5 rounded-[9px] bg-[#681332] font-body text-[15px] font-medium text-[#F8F4EE] transition-colors duration-200 hover:bg-[#4E0E26] active:bg-[#3F0B1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332] cursor-pointer disabled:cursor-not-allowed disabled:opacity-75"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>{isSubmitting ? 'Signing in...' : 'Log in'}</span>
        </button>
      </form>

      {/* Alternative authentication divider */}
      <div className="my-6 flex items-center gap-4" role="separator" aria-label="or">
        <span className="h-px flex-1 bg-[#E5D5DA]" aria-hidden="true" />
        <span className="font-body text-[13px] text-[#78656E]">or</span>
        <span className="h-px flex-1 bg-[#E5D5DA]" aria-hidden="true" />
      </div>

      <GoogleAuthButton label="Continue with Google" disabled={isSubmitting} />

      {/* Switch to Sign up */}
      <p className="mt-7 text-center font-body text-[14.5px] text-[#78656E]">
        New to UNLOOP?{' '}
        <Link
          to={APP_ROUTES.signup}
          className="font-semibold text-[#681332] hover:text-[#4E0E26] underline-offset-4 hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
