import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";
import {
  createDemoUserSession,
  forgotPasswordRequest,
  isAuthBackendReady,
  loginRequest,
} from "@/services/authService";
import { ApiError } from "@/types/api";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const { setDemoMode } = usePreferences();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);

  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotStatus, setForgotStatus] = useState<string | null>(null);
  const [forgotLoading, setForgotLoading] = useState(false);

  const backendReady = isAuthBackendReady();

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      errors.email = t("auth.validation.emailRequired");
    } else if (!EMAIL_RE.test(email.trim())) {
      errors.email = t("auth.validation.emailInvalid");
    }
    if (!password) {
      errors.password = t("auth.validation.passwordRequired");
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
      const session = await loginRequest({ email: email.trim(), password });
      setDemoMode(false);
      setSession(session);
      if (session.user.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/welcome", { replace: true });
      }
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

  const handleForgotSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setForgotStatus(null);
    if (!forgotEmail.trim() || !EMAIL_RE.test(forgotEmail.trim())) {
      setForgotStatus(t("auth.validation.emailInvalid"));
      return;
    }
    if (!backendReady) {
      setForgotStatus(t("auth.forgotPasswordUnavailable"));
      return;
    }
    setForgotLoading(true);
    try {
      const res = await forgotPasswordRequest(forgotEmail.trim());
      setForgotStatus(res.message);
    } catch (error) {
      setForgotStatus(
        error instanceof ApiError ? error.message : t("auth.forgotPasswordUnavailable")
      );
    } finally {
      setForgotLoading(false);
    }
  };

  const handleDemoPreview = () => {
    setDemoMode(true);
    setSession(createDemoUserSession(email || undefined));
    navigate("/welcome", { replace: true });
  };

  return (
    <Card className="w-full max-w-md p-6 sm:p-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#251C21]">
          {t("auth.loginTitle")}
        </h1>
        <p className="mt-1.5 text-sm text-[#665860]">{t("auth.loginSubtitle")}</p>
      </div>

      {!showForgot ? (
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
            <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-[#251C21]">
              {t("auth.email")}
            </label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("auth.emailPlaceholder")}
              hasError={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
            />
            {fieldErrors.email && (
              <p id="login-email-error" className="mt-1 text-xs font-medium text-[#A32028]">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="login-password" className="text-sm font-medium text-[#251C21]">
                {t("auth.password")}
              </label>
              <button
                type="button"
                onClick={() => {
                  setForgotEmail(email);
                  setForgotStatus(null);
                  setShowForgot(true);
                }}
                className="text-xs font-medium text-[#681332] hover:underline"
              >
                {t("auth.forgotPassword")}
              </button>
            </div>
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("auth.passwordPlaceholder")}
                hasError={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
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
            {fieldErrors.password && (
              <p id="login-password-error" className="mt-1 text-xs font-medium text-[#A32028]">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {submitting ? t("auth.loggingIn") : t("auth.loginButton")}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleForgotSubmit} noValidate className="space-y-4">
          <div className="rounded-xl border border-[#E5D9DD] bg-[#F8F4EE] p-3.5">
            <h2 className="font-display text-sm font-bold text-[#251C21]">
              {t("auth.forgotPasswordTitle")}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#665860]">
              {t("auth.forgotPasswordDescription")}
            </p>
          </div>

          <div>
            <label htmlFor="forgot-email" className="mb-1.5 block text-sm font-medium text-[#251C21]">
              {t("auth.email")}
            </label>
            <Input
              id="forgot-email"
              type="email"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder={t("auth.emailPlaceholder")}
            />
          </div>

          {forgotStatus && (
            <p role="status" className="rounded-xl bg-[#FCF4E2] px-3.5 py-2.5 text-xs font-medium text-[#915B00]">
              {forgotStatus}
            </p>
          )}

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="submit" className="flex-1" disabled={forgotLoading}>
              {forgotLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {t("auth.forgotPasswordSubmit")}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowForgot(false)}
              className="sm:w-auto"
            >
              {t("auth.forgotPasswordCancel")}
            </Button>
          </div>
        </form>
      )}

      {/* Explicit Demo Mode separation when backend URL is not configured */}
      {!backendReady && (
        <div className="mt-6 rounded-xl border border-[#E3C1CE] bg-[#F5E8ED]/70 p-4">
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
        {t("auth.noAccount")}{" "}
        <Link to="/register" className="font-semibold text-[#681332] hover:underline">
          {t("auth.signUpLink")}
        </Link>
      </p>
    </Card>
  );
}

export default LoginPage;
