import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "../components/auth/ProtectedRoute";
import { StateFeedback } from "../components/common/StateFeedback";
import { AdminLayout } from "../layouts/AdminLayout";
import { AuthLayout } from "../layouts/AuthLayout";
import { WorkspaceLayout } from "../layouts/WorkspaceLayout";
import { R3DemoLayout } from "../components/demo/R3DemoLayout";
import Home from "../pages/Home";

const LoginPage = lazy(() => import("../pages/LoginPage"));
const SignUpPage = lazy(() => import("../pages/SignUpPage"));
const WelcomePage = lazy(() => import("../pages/WelcomePage"));
const InvestigationPage = lazy(() => import("../pages/InvestigationPage"));
const EvidenceLookupPage = lazy(() => import("../pages/EvidenceLookupPage"));
const PsychologyPage = lazy(() => import("../pages/PsychologyPage"));
const EmotionalAppealPage = lazy(() => import("../pages/EmotionalAppealPage"));
const InfluenceDiaryPage = lazy(() => import("../pages/InfluenceDiaryPage"));
const MyActivityPage = lazy(() => import("../pages/MyActivityPage"));
const SavedReportsPage = lazy(() => import("../pages/SavedReportsPage"));
const ReportDetailPage = lazy(() => import("../pages/ReportDetailPage"));
const DashboardPage = lazy(() => import("../pages/DashboardPage"));
const SettingsPage = lazy(() => import("../pages/SettingsPage"));
const HelpTutorialPage = lazy(() => import("../pages/HelpTutorialPage"));
const ProfilePage = lazy(() => import("../pages/ProfilePage"));
const AdminPortalPage = lazy(() => import("../pages/AdminPortalPage"));
const R3DemoHubPage = lazy(() => import("../pages/demo/R3DemoHubPage"));
const R3EvidenceDemoPage = lazy(() => import("../pages/demo/R3EvidenceDemoPage"));
const R3DiaryDemoPage = lazy(() => import("../pages/demo/R3DiaryDemoPage"));
const PsychologyLegacy = lazy(() => import("../pages/Psychology"));
const DecisionCentreLegacy = lazy(() => import("../pages/DecisionCentre"));
const InvestigationResultsLegacy = lazy(() => import("../pages/InvestigationResults"));

function ComingSoon({ title }) {
  return (
    <section className="rounded-2xl border border-[#E5D9DD] bg-white p-8">
      <h2 className="font-display text-2xl font-bold text-[#251C21]">{title}</h2>
      <p className="mt-2 text-sm text-[#665860]">
        This module is queued next in our module-by-module implementation order.
      </p>
    </section>
  );
}

function RouteFallback() {
  return <StateFeedback kind="loading" title="Loading module…" className="my-6" />;
}

function WorkspaceRoute({ children }) {
  return (
    <ProtectedRoute>
      <WorkspaceLayout>
        <Suspense fallback={<RouteFallback />}>{children}</Suspense>
      </WorkspaceLayout>
    </ProtectedRoute>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* Public landing page — original editorial hero + GSAP ScrollTrigger roadmap */}
        <Route path="/" element={<Home />} />

        {/* Public R3 Sample Showcase Pages (Evidence Lookup + Influence Diary + Weekly Summary) */}
        <Route
          path="/demo/r3"
          element={
            <R3DemoLayout>
              <R3DemoHubPage />
            </R3DemoLayout>
          }
        />
        <Route
          path="/demo/r3/evidence"
          element={
            <R3DemoLayout>
              <R3EvidenceDemoPage />
            </R3DemoLayout>
          }
        />
        <Route
          path="/demo/r3/diary"
          element={
            <R3DemoLayout>
              <R3DiaryDemoPage />
            </R3DemoLayout>
          }
        />
        <Route
          path="/login"
          element={
            <AuthLayout>
              <LoginPage />
            </AuthLayout>
          }
        />
        <Route
          path="/register"
          element={
            <AuthLayout>
              <SignUpPage />
            </AuthLayout>
          }
        />

        {/* Post-login pixel reconstruction Welcome page (once per login session) */}
        <Route
          path="/welcome"
          element={
            <ProtectedRoute>
              <WelcomePage />
            </ProtectedRoute>
          }
        />

        {/* Authenticated Workspace — exact 8-module order (Dashboard last) */}
        <Route
          path="/app/investigation"
          element={
            <WorkspaceRoute>
              <InvestigationPage />
            </WorkspaceRoute>
          }
        />
        <Route
          path="/app/evidence"
          element={
            <WorkspaceRoute>
              <EvidenceLookupPage />
            </WorkspaceRoute>
          }
        />
        <Route
          path="/app/psychology"
          element={
            <WorkspaceRoute>
              <PsychologyPage />
            </WorkspaceRoute>
          }
        />
        <Route
          path="/app/emotional-appeal"
          element={
            <WorkspaceRoute>
              <EmotionalAppealPage />
            </WorkspaceRoute>
          }
        />
        <Route
          path="/app/diary"
          element={
            <WorkspaceRoute>
              <InfluenceDiaryPage />
            </WorkspaceRoute>
          }
        />
        <Route
          path="/app/activity"
          element={
            <WorkspaceRoute>
              <MyActivityPage />
            </WorkspaceRoute>
          }
        />
        <Route
          path="/app/reports"
          element={
            <WorkspaceRoute>
              <SavedReportsPage />
            </WorkspaceRoute>
          }
        />
        <Route
          path="/app/reports/:id"
          element={
            <WorkspaceRoute>
              <ReportDetailPage />
            </WorkspaceRoute>
          }
        />
        <Route
          path="/app/dashboard"
          element={
            <WorkspaceRoute>
              <DashboardPage />
            </WorkspaceRoute>
          }
        />

        {/* Utility routes */}
        <Route
          path="/app/settings"
          element={
            <WorkspaceRoute>
              <SettingsPage />
            </WorkspaceRoute>
          }
        />
        <Route
          path="/app/help"
          element={
            <WorkspaceRoute>
              <HelpTutorialPage />
            </WorkspaceRoute>
          }
        />
        <Route
          path="/app/profile"
          element={
            <WorkspaceRoute>
              <ProfilePage />
            </WorkspaceRoute>
          }
        />

        {/* Legacy prototype route redirects/fallbacks */}
        <Route path="/investigate" element={<Navigate to="/app/investigation" replace />} />
        <Route
          path="/investigation/results"
          element={
            <ProtectedRoute>
              <InvestigationResultsLegacy />
            </ProtectedRoute>
          }
        />
        <Route
          path="/psychology"
          element={
            <ProtectedRoute>
              <PsychologyLegacy />
            </ProtectedRoute>
          }
        />
        <Route
          path="/decision-centre"
          element={
            <ProtectedRoute>
              <DecisionCentreLegacy />
            </ProtectedRoute>
          }
        />
        <Route path="/report" element={<Navigate to="/app/reports" replace />} />

        {/* Separate Protected Admin Portal */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout>
                <AdminPortalPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<ComingSoon title="Page not found" />} />
      </Routes>
    </Suspense>
  );
}
