import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";
import { cn } from "@/lib/utils";
import {
  createDemoUserSession,
  isAuthBackendReady,
  registerRequest,
} from "@/services/authService";
import { ApiError } from "@/types/api";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function computePasswordStrength(password: string): 0 | 1 | 2 | 3 | 4 {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.max(1, Math.min(4, score)) as 1 | 2 | 3 | 4;
}

const STRENGTH_META = {
  0: { labelKey: "auth.strength.empty", color: "bg-[#E5D9DD]", text: "text-[#665860]" },
  1: { labelKey: "auth.strength.weak", color: "bg-[#A32028]", text: "text-[#A32028]" },
  2: { labelKey: "auth.strength.fair", color: "bg-[#915B00]", text: "text-[#915B00]" },
  3: { labelKey: "auth.strength.good", color: "bg-[#B85C7C]", text: "text-[#681332]" },
  4: { labelKey: "auth.strength.strong", color: "bg-[#1D6F42]", text: "text-[#1D6F42]" },
} as const;

export function SignUpPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const { setDemoMode } = usePreferences();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    consent?: string;
  }>({});

  const strength = useMemo(() => computePasswordStrength(password), [password]);
  const backendReady = isAuthBackendReady();

  const validate = () => {
    const errors: typeof fieldErrors = {};
    if (!fullName.trim()) errors.fullName = t("auth.validation.fullNameRequired");
    if (!email.trim()) {
      errors.email = t("auth.validation.emailRequired");
    } else if (!EMAIL_RE.test(email.trim())) {
      errors.email = t("auth.validation.emailInvalid");
    }
    if (!password) {
      errors.password = t("auth.validation.passwordRequired");
    } else if (password.length < 8) {
      errors.password = t("auth.validation.passwordMin");
    }
    if (confirmPassword !== password) {
      errors.confirmPassword = t("auth.validation.passwordMismatch");
    }
    if (!privacyConsent) {
      errors.consent = t("auth.validation.consentRequired");
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const session = await registerRequest({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        privacyConsent,
      });
      setDemoMode(false);
      setSession(session);
      navigate("/welcome", { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError(t("states.errorMessage"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoPreview = () => {
    setDemoMode(true);
    setSession(createDemoUserSession(email || undefined, fullName || undefined));
    navigate("/welcome", { replace: true });
  };

  return (
    <Card className="w-full max-w-md p-6 sm:p-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#251C21]">
          {t("auth.signupTitle")}
        </h1>
        <p className="mt-1.5 text-sm text-[#665860]">{t("auth.signupSubtitle")}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-[#E9BCC0] bg-[#FCEBEC] px-3.5 py-2.5 text-sm text-[#A32028]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <div>
          <label htmlFor="signup-name" className="mb-1.5 block text-sm font-medium text-[#251C21]">
            {t("auth.fullName")}
          </label>
          <Input
            id="signup-name"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={t("auth.fullNamePlaceholder")}
            hasError={Boolean(fieldErrors.fullName)}
          />
          {fieldErrors.fullName && (
            <p className="mt-1 text-xs font-medium text-[#A32028]">{fieldErrors.fullName}</p>
          )}
        </div>

        <div>
          <label htmlFor="signup-email" className="mb-1.5 block text-sm font-medium text-[#251C21]">
            {t("auth.email")}
          </label>
          <Input
            id="signup-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("auth.emailPlaceholder")}
            hasError={Boolean(fieldErrors.email)}
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs font-medium text-[#A32028]">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor="signup-password" className="mb-1.5 block text-sm font-medium text-[#251C21]">
            {t("auth.password")}
          </label>
          <div className="relative">
            <Input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t("auth.passwordPlaceholder")}
              hasError={Boolean(fieldErrors.password)}
              className="pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
              className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-r-[10px] text-[#665860] hover:text-[#681332]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Password strength bar */}
          <div className="mt-2" aria-live="polite">
            <div className="grid grid-cols-4 gap-1.5" role="meter" aria-valuemin={0} aria-valuemax={4} aria-valuenow={strength} aria-label={t("auth.strengthLabel")}>
              {[1, 2, 3, 4].map((segment) => (
                <span
                  key={segment}
                  className={cn(
                    "h-1.5 rounded-full transition-colors duration-200",
                    segment <= strength ? STRENGTH_META[strength].color : "bg-[#E5D9DD]"
                  )}
                />
              ))}
            </div>
            <p className={cn("mt-1 text-xs font-medium", STRENGTH_META[strength].text)}>
              {t(STRENGTH_META[strength].labelKey)}
            </p>
          </div>
          {fieldErrors.password && (
            <p className="mt-1 text-xs font-medium text-[#A32028]">{fieldErrors.password}</p>
          )}
        </div>

        <div>
          <label htmlFor="signup-confirm" className="mb-1.5 block text-sm font-medium text-[#251C21]">
            {t("auth.confirmPassword")}
          </label>
          <Input
            id="signup-confirm"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder={t("auth.confirmPasswordPlaceholder")}
            hasError={Boolean(fieldErrors.confirmPassword)}
          />
          {fieldErrors.confirmPassword && (
            <p className="mt-1 text-xs font-medium text-[#A32028]">
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#3B3036]">
            <input
              type="checkbox"
              checked={privacyConsent}
              onChange={(e) => setPrivacyConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#D3BFC6] accent-[#681332]"
            />
            <span>{t("auth.privacyConsent")}</span>
          </label>
          {fieldErrors.consent && (
            <p className="mt-1 text-xs font-medium text-[#A32028]">{fieldErrors.consent}</p>
          )}
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {submitting ? t("auth.creatingAccount") : t("auth.signupButton")}
        </Button>
      </form>

      {!backendReady && (
        <div className="mt-5 rounded-xl border border-[#E3C1CE] bg-[#F5E8ED]/70 p-4">
          <p className="text-xs font-bold text-[#681332]">{t("auth.demo.title")}</p>
          <p className="mt-1 text-xs leading-relaxed text-[#3B3036]">
            {t("auth.demo.description")}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDemoPreview}
            className="mt-3 w-full border-[#B85C7C]/50"
          >
            {t("auth.demo.button")}
          </Button>
        </div>
      )}

      <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-[#665860]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#681332]" aria-hidden="true" />
        <span>{t("auth.roleNote")}</span>
      </p>

      <p className="mt-5 border-t border-[#E5D9DD] pt-4 text-center text-sm text-[#3B3036]">
        {t("auth.haveAccount")}{" "}
        <Link to="/login" className="font-semibold text-[#681332] hover:underline">
          {t("auth.loginLink")}
        </Link>
      </p>
    </Card>
  );
}

export default SignUpPage;
