import {AlertCircle, Loader2, Mail, User} from 'lucide-react';
import {type FormEvent, useMemo, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {AuthErrorMessage} from '@/src/components/auth/AuthErrorMessage';
import {GoogleAuthButton} from '@/src/components/auth/GoogleAuthButton';
import {PasswordInput} from '@/src/components/auth/PasswordInput';
import {PasswordStrength} from '@/src/components/auth/PasswordStrength';
import {APP_ROUTES} from '@/src/config/navigation';
import {useAuth} from '@/src/hooks/useAuth';
import type {AuthServiceError, SignupFieldErrors} from '@/src/types/auth';
import {
  evaluatePasswordStrength,
  MAX_USERNAME_LENGTH,
  MIN_USERNAME_LENGTH,
  validateConfirmPassword,
  validateEmail,
  validateSignupForm,
  validateSignupPassword,
  validateTermsAccepted,
  validateUsername,
} from '@/src/utils/authValidation';

/**
 * Registration form matching POST /auth/register ({ email, username, password }).
 * Confirm password and Terms consent are validated client-side only and never sent to the API.
 */
export function SignupForm() {
  const {signup} = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<SignupFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordStrength = useMemo(() => evaluatePasswordStrength(password), [password]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    setFormError(null);
    const errors = validateSignupForm({
      username,
      email,
      password,
      confirmPassword,
      acceptedTerms,
    });
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await signup({
        username: username.trim(),
        email: email.trim(),
        password,
        confirmPassword,
        acceptedTerms,
      });

      // HTTP 201 does not return an access token; navigate to /login with success feedback.
      navigate(APP_ROUTES.login, {
        replace: true,
        state: {
          registrationSuccess: true,
          email: email.trim(),
        },
      });
    } catch (error) {
      const authError = error as Partial<AuthServiceError>;
      setFormError(
        authError?.message ??
          'Unable to create your account right now. Please try again later.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-editorial text-[34px] sm:text-[38px] font-medium leading-[1.12] tracking-[-0.015em] text-[#681332]">
          Create your account.
        </h1>
        <p className="mt-2 font-body text-[15px] leading-[1.55] text-[#78656E]">
          Start your journey towards informed decisions.
        </p>
      </header>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && <AuthErrorMessage message={formError} tone="error" />}

        {/* Username (3-50 characters) */}
        <div className="space-y-1.5">
          <label
            htmlFor="signup-username"
            className="block font-body text-[14px] font-medium text-[#251C21]"
          >
            Username
          </label>
          <div className="relative">
            <User
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-[17px] w-[17px] text-[#78656E]"
            />
            <input
              id="signup-username"
              name="username"
              type="text"
              autoComplete="username"
              minLength={MIN_USERNAME_LENGTH}
              maxLength={MAX_USERNAME_LENGTH}
              required
              disabled={isSubmitting}
              value={username}
              placeholder="Choose a username"
              aria-invalid={Boolean(fieldErrors.username)}
              aria-describedby={fieldErrors.username ? 'signup-username-error' : undefined}
              onChange={(event) => {
                setUsername(event.target.value);
                if (fieldErrors.username) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    username: validateUsername(event.target.value),
                  }));
                }
              }}
              onBlur={() => {
                const trimmed = username.trim();
                if (trimmed !== username) {
                  setUsername(trimmed);
                }
                if (trimmed.length > 0) {
                  setFieldErrors((prev) => ({...prev, username: validateUsername(trimmed)}));
                }
              }}
              className={`h-[46px] w-full rounded-[9px] border bg-[#FFFCF9] pl-10 pr-4 font-body text-[15px] text-[#251C21] placeholder:text-[#78656E]/70 transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-65 ${
                fieldErrors.username
                  ? 'border-[#B42318] focus:border-[#B42318] focus:ring-2 focus:ring-[#B42318]/18'
                  : 'border-[#E5D5DA] focus:border-[#681332] focus:ring-2 focus:ring-[#681332]/14'
              }`}
            />
          </div>
          {fieldErrors.username && (
            <p
              id="signup-username-error"
              role="alert"
              className="flex items-start gap-1.5 font-body text-[12.5px] leading-[1.4] text-[#B42318]"
            >
              <AlertCircle className="mt-[2px] h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.username}</span>
            </p>
          )}
        </div>

        {/* Email address */}
        <div className="space-y-1.5">
          <label
            htmlFor="signup-email"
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
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={isSubmitting}
              value={email}
              placeholder="Enter your email address"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'signup-email-error' : undefined}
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
              className={`h-[46px] w-full rounded-[9px] border bg-[#FFFCF9] pl-10 pr-4 font-body text-[15px] text-[#251C21] placeholder:text-[#78656E]/70 transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-65 ${
                fieldErrors.email
                  ? 'border-[#B42318] focus:border-[#B42318] focus:ring-2 focus:ring-[#B42318]/18'
                  : 'border-[#E5D5DA] focus:border-[#681332] focus:ring-2 focus:ring-[#681332]/14'
              }`}
            />
          </div>
          {fieldErrors.email && (
            <p
              id="signup-email-error"
              role="alert"
              className="flex items-start gap-1.5 font-body text-[12.5px] leading-[1.4] text-[#B42318]"
            >
              <AlertCircle className="mt-[2px] h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.email}</span>
            </p>
          )}
        </div>

        {/* Password + strength indicator */}
        <div>
          <PasswordInput
            id="signup-password"
            name="password"
            label="Password"
            value={password}
            placeholder="Create a password"
            autoComplete="new-password"
            disabled={isSubmitting}
            error={fieldErrors.password}
            describedById={password.length > 0 ? 'signup-password-strength' : undefined}
            onChange={(event) => {
              const nextValue = event.target.value;
              setPassword(nextValue);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({
                  ...prev,
                  password: validateSignupPassword(nextValue),
                }));
              }
              if (confirmPassword.length > 0 && fieldErrors.confirmPassword) {
                setFieldErrors((prev) => ({
                  ...prev,
                  confirmPassword: validateConfirmPassword(nextValue, confirmPassword),
                }));
              }
            }}
          />
          {password.length > 0 && (
            <PasswordStrength id="signup-password-strength" strength={passwordStrength} />
          )}
        </div>

        {/* Confirm password (frontend-only validation) */}
        <PasswordInput
          id="signup-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          value={confirmPassword}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          disabled={isSubmitting}
          error={fieldErrors.confirmPassword}
          onChange={(event) => {
            const nextValue = event.target.value;
            setConfirmPassword(nextValue);
            if (fieldErrors.confirmPassword) {
              setFieldErrors((prev) => ({
                ...prev,
                confirmPassword: validateConfirmPassword(password, nextValue),
              }));
            }
          }}
          onBlur={() => {
            if (confirmPassword.length > 0) {
              setFieldErrors((prev) => ({
                ...prev,
                confirmPassword: validateConfirmPassword(password, confirmPassword),
              }));
            }
          }}
        />

        {/* Terms of Use & Privacy Policy (frontend-only consent validation) */}
        <div className="space-y-1.5 pt-1">
          <label
            htmlFor="signup-terms"
            className="flex items-start gap-2.5 cursor-pointer font-body text-[13.5px] leading-[1.48] text-[#251C21]"
          >
            <input
              id="signup-terms"
              name="acceptedTerms"
              type="checkbox"
              checked={acceptedTerms}
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.acceptedTerms)}
              aria-describedby={fieldErrors.acceptedTerms ? 'signup-terms-error' : undefined}
              onChange={(event) => {
                setAcceptedTerms(event.target.checked);
                if (fieldErrors.acceptedTerms) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    acceptedTerms: validateTermsAccepted(event.target.checked),
                  }));
                }
              }}
              className="unloop-checkbox mt-[2px]"
            />
            <span>
              I agree to the{' '}
              <Link
                to={APP_ROUTES.terms}
                className="font-medium text-[#681332] hover:text-[#4E0E26] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
              >
                Terms of Use
              </Link>{' '}
              and{' '}
              <Link
                to={APP_ROUTES.privacy}
                className="font-medium text-[#681332] hover:text-[#4E0E26] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {fieldErrors.acceptedTerms && (
            <p
              id="signup-terms-error"
              role="alert"
              className="flex items-start gap-1.5 font-body text-[12.5px] leading-[1.4] text-[#B42318]"
            >
              <AlertCircle className="mt-[2px] h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.acceptedTerms}</span>
            </p>
          )}
        </div>

        {/* Create account submit button */}
        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="mt-1 inline-flex h-[50px] w-full items-center justify-center gap-2.5 rounded-[9px] bg-[#681332] font-body text-[15px] font-medium text-[#F8F4EE] transition-colors duration-200 hover:bg-[#4E0E26] active:bg-[#3F0B1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332] cursor-pointer disabled:cursor-not-allowed disabled:opacity-75"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>{isSubmitting ? 'Creating account...' : 'Create account'}</span>
        </button>
      </form>

      {/* Alternative registration divider */}
      <div className="my-5 flex items-center gap-4" role="separator" aria-label="or">
        <span className="h-px flex-1 bg-[#E5D5DA]" aria-hidden="true" />
        <span className="font-body text-[13px] text-[#78656E]">or</span>
        <span className="h-px flex-1 bg-[#E5D5DA]" aria-hidden="true" />
      </div>

      <GoogleAuthButton label="Sign up with Google" disabled={isSubmitting} />

      {/* Switch to Log in */}
      <p className="mt-6 text-center font-body text-[14.5px] text-[#78656E]">
        Already have an account?{' '}
        <Link
          to={APP_ROUTES.login}
          className="font-semibold text-[#681332] hover:text-[#4E0E26] underline-offset-4 hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
