import {Navigate, Route, Routes} from 'react-router-dom';
import {AuthLayout} from '@/src/components/auth/AuthLayout';
import {AppLayout} from '@/src/components/workspace/AppLayout';
import {
  APP_ROUTES,
  PLACEHOLDER_ROUTES,
  WORKSPACE_BOTTOM_NAV_ITEMS,
  WORKSPACE_NAV_ITEMS,
} from '@/src/config/navigation';
import {PreviewModeProvider} from '@/src/context/PreviewModeContext';
import {DecisionCentrePage} from '@/src/pages/DecisionCentrePage';
import {EmotionalAppealPage} from '@/src/pages/EmotionalAppealPage';
import {EvidenceLookupPage} from '@/src/pages/EvidenceLookupPage';
import {ForgotPasswordPage} from '@/src/pages/ForgotPasswordPage';
import {HomePage} from '@/src/pages/HomePage';
import {InfluenceNetworkPage} from '@/src/pages/InfluenceNetworkPage';
import {InvestigationPage} from '@/src/pages/InvestigationPage';
import {LoginPage} from '@/src/pages/LoginPage';
import {PlaceholderPage} from '@/src/pages/PlaceholderPage';
import {PreviewWelcomePage} from '@/src/pages/PreviewWelcomePage';
import {PsychologicalBehaviourPage} from '@/src/pages/PsychologicalBehaviourPage';
import {ResetPasswordPage} from '@/src/pages/ResetPasswordPage';
import {SignupPage} from '@/src/pages/SignupPage';
import {VerifyEmailPage} from '@/src/pages/VerifyEmailPage';
import {WelcomePage} from '@/src/pages/WelcomePage';
import {WorkspacePlaceholderPage} from '@/src/pages/WorkspacePlaceholderPage';
import {ProtectedRoute} from '@/src/routes/ProtectedRoute';

const WORKSPACE_PLACEHOLDER_ITEMS = [
  ...WORKSPACE_NAV_ITEMS.filter(
    (item) =>
      item.key !== 'investigation' &&
      item.key !== 'evidenceLookup' &&
      item.key !== 'psychologicalBehaviour' &&
      item.key !== 'emotionalAppeal' &&
      item.key !== 'influenceNetwork' &&
      item.key !== 'decisionCentre',
  ),
  ...WORKSPACE_BOTTOM_NAV_ITEMS,
];

function toPreviewSubpath(appPath: string): string {
  return appPath.startsWith('/app/') ? appPath.slice('/app/'.length) : appPath;
}

/**
 * Centralized frontend route table preserving public homepage, split-screen
 * authentication, animated welcome page, and protected UNLOOP workspace shell.
 * Development-only preview routes (/preview/*) are excluded in production builds
 * via import.meta.env.DEV and never bypass real authentication on /welcome or /app/*.
 */
export function AppRoutes() {
  return (
    <Routes>
      {/* Public homepage */}
      <Route path={APP_ROUTES.home} element={<HomePage />} />

      {/* Split-screen authentication workflow (preserves left branding panel across switches) */}
      <Route element={<AuthLayout />}>
        <Route path={APP_ROUTES.login} element={<LoginPage />} />
        <Route path={APP_ROUTES.signup} element={<SignupPage />} />
        <Route path={APP_ROUTES.forgotPassword} element={<ForgotPasswordPage />} />
        <Route path={APP_ROUTES.resetPassword} element={<ResetPasswordPage />} />
        <Route path={APP_ROUTES.verifyEmail} element={<VerifyEmailPage />} />
      </Route>

      {/* Clearly labelled temporary policy placeholders */}
      <Route path={APP_ROUTES.terms} element={<PlaceholderPage meta={PLACEHOLDER_ROUTES.terms} />} />
      <Route
        path={APP_ROUTES.privacy}
        element={<PlaceholderPage meta={PLACEHOLDER_ROUTES.privacy} />}
      />

      {/* Protected application routes (redirect unauthenticated users to /login) */}
      <Route element={<ProtectedRoute />}>
        <Route path={APP_ROUTES.welcome} element={<WelcomePage />} />

        {/* Protected UNLOOP Workspace Shell */}
        <Route element={<AppLayout />}>
          <Route path={APP_ROUTES.investigation} element={<InvestigationPage />} />
          <Route path={APP_ROUTES.evidenceLookup} element={<EvidenceLookupPage />} />
          <Route
            path={APP_ROUTES.psychologicalBehaviour}
            element={<PsychologicalBehaviourPage />}
          />
          <Route path={APP_ROUTES.emotionalAppeal} element={<EmotionalAppealPage />} />
          <Route path={APP_ROUTES.influenceNetwork} element={<InfluenceNetworkPage />} />
          <Route path={APP_ROUTES.decisionCentre} element={<DecisionCentrePage />} />
          {WORKSPACE_PLACEHOLDER_ITEMS.map((item) => (
            <Route
              key={item.key}
              path={item.path}
              element={<WorkspacePlaceholderPage navKey={item.key} path={item.path} />}
            />
          ))}
        </Route>
      </Route>

      {/* Development-only UI Preview Mode (never mounted in production builds) */}
      {import.meta.env.DEV && (
        <Route
          path="/preview"
          element={
            <PreviewModeProvider isPreviewMode>
              <AppLayout />
            </PreviewModeProvider>
          }
        >
          <Route index element={<Navigate to="/preview/investigation" replace />} />
          <Route path="investigation" element={<InvestigationPage />} />
          <Route path="evidence-lookup" element={<EvidenceLookupPage />} />
          <Route path="psychological-behaviour" element={<PsychologicalBehaviourPage />} />
          <Route path="emotional-appeal" element={<EmotionalAppealPage />} />
          <Route path="influence-network" element={<InfluenceNetworkPage />} />
          <Route path="decision-centre" element={<DecisionCentrePage />} />
          {WORKSPACE_PLACEHOLDER_ITEMS.map((item) => (
            <Route
              key={`preview-${item.key}`}
              path={toPreviewSubpath(item.path)}
              element={<WorkspacePlaceholderPage navKey={item.key} path={item.path} />}
            />
          ))}
        </Route>
      )}
      {import.meta.env.DEV && (
        <Route
          path="/preview/welcome"
          element={
            <PreviewModeProvider isPreviewMode>
              <PreviewWelcomePage />
            </PreviewModeProvider>
          }
        />
      )}

      <Route path="*" element={<Navigate to={APP_ROUTES.home} replace />} />
    </Routes>
  );
}
