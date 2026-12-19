import { useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  Bell,
  BookOpen,
  Brain,
  FileText,
  HeartPulse,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  SearchCheck,
  Settings,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { BrandMark } from "@/components/brand/BrandMark";
import { LanguageSelector } from "@/components/common/LanguageSelector";
import { useAuth } from "@/context/AuthContext";
import { useInvestigation } from "@/context/InvestigationContext";
import { cn } from "@/lib/utils";
import { logoutRequest } from "@/services/authService";

interface NavItem {
  to: string;
  labelKey: string;
  icon: typeof SearchCheck;
  requiresActiveIndicator?: boolean;
}

/**
 * Exact 8-module sidebar order mandated by UNLOOP Frontend Spec (Section 5).
 * Dashboard MUST remain the last main module.
 */
const MAIN_MODULES: NavItem[] = [
  { to: "/app/investigation", labelKey: "workspace.nav.investigation", icon: SearchCheck },
  {
    to: "/app/evidence",
    labelKey: "workspace.nav.evidence",
    icon: ShieldCheck,
    requiresActiveIndicator: true,
  },
  {
    to: "/app/psychology",
    labelKey: "workspace.nav.psychology",
    icon: Brain,
    requiresActiveIndicator: true,
  },
  {
    to: "/app/emotional-appeal",
    labelKey: "workspace.nav.emotional",
    icon: HeartPulse,
    requiresActiveIndicator: true,
  },
  { to: "/app/diary", labelKey: "workspace.nav.diary", icon: BookOpen },
  { to: "/app/activity", labelKey: "workspace.nav.activity", icon: Activity },
  { to: "/app/reports", labelKey: "workspace.nav.reports", icon: FileText },
  { to: "/app/dashboard", labelKey: "workspace.nav.dashboard", icon: LayoutDashboard },
];

const UTILITY_MODULES: NavItem[] = [
  { to: "/app/settings", labelKey: "workspace.nav.settings", icon: Settings },
  { to: "/app/help", labelKey: "workspace.nav.help", icon: HelpCircle },
  { to: "/app/profile", labelKey: "workspace.nav.profile", icon: User },
];

const PAGE_TITLE_MAP: Record<string, string> = {
  "/app/investigation": "workspace.nav.investigation",
  "/app/evidence": "workspace.nav.evidence",
  "/app/psychology": "workspace.nav.psychology",
  "/app/emotional-appeal": "workspace.nav.emotional",
  "/app/diary": "workspace.nav.diary",
  "/app/activity": "workspace.nav.activity",
  "/app/reports": "workspace.nav.reports",
  "/app/dashboard": "workspace.nav.dashboard",
  "/app/settings": "workspace.nav.settings",
  "/app/help": "workspace.nav.help",
  "/app/profile": "workspace.nav.profile",
};

export function WorkspaceLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { activeResult, clearInvestigation } = useInvestigation();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const pageTitleKey =
    PAGE_TITLE_MAP[location.pathname] ??
    (location.pathname.startsWith("/app/reports/")
      ? "workspace.nav.reports"
      : "workspace.nav.investigation");

  const highInfluenceAlert =
    typeof activeResult?.influenceScore === "number" && activeResult.influenceScore > 70;

  const handleLogout = async () => {
    await logoutRequest();
    clearInvestigation();
    logout();
    navigate("/login", { replace: true });
  };

  const closeDrawer = () => setDrawerOpen(false);

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center justify-between border-b border-[#E5D9DD] px-4">
        <Link
          to="/app/investigation"
          onClick={closeDrawer}
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
          aria-label="UNLOOP Investigation Workspace"
        >
          <BrandMark size="sm" />
        </Link>
        <button
          type="button"
          onClick={closeDrawer}
          aria-label={t("nav.closeMenu")}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#665860] hover:bg-[#F5E8ED] hover:text-[#681332] lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Exact 8-module navigation */}
      <nav aria-label={t("workspace.mainNavLabel")} className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {MAIN_MODULES.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.to ||
              (item.to === "/app/reports" && location.pathname.startsWith("/app/reports/"));

            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={closeDrawer}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex min-h-10 items-center justify-between gap-2.5 rounded-[10px] px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-[#681332] text-white"
                      : "text-[#3B3036] hover:bg-[#F5E8ED] hover:text-[#681332]"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t(item.labelKey)}</span>
                  </span>
                  {item.requiresActiveIndicator && activeResult && (
                    <span
                      title={t("workspace.activeInvestigationReady")}
                      className={cn(
                        "h-2 w-2 shrink-0 rounded-full",
                        isActive ? "bg-[#EED6DF]" : "bg-[#B85C7C]"
                      )}
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Utility navigation below main modules */}
        <div className="mt-5 border-t border-[#E5D9DD] pt-4">
          <div className="mb-2 px-1">
            <LanguageSelector className="w-full justify-between" />
          </div>

          <ul className="space-y-1">
            {UTILITY_MODULES.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.to;
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={closeDrawer}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex min-h-10 items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-[#F5E8ED] text-[#681332]"
                        : "text-[#3B3036] hover:bg-[#F5E8ED] hover:text-[#681332]"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t(item.labelKey)}</span>
                  </Link>
                </li>
              );
            })}

            <li>
              <button
                type="button"
                onClick={handleLogout}
                className="flex min-h-10 w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left text-sm font-medium text-[#A32028] transition-colors hover:bg-[#FCEBEC]"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t("workspace.nav.logout")}</span>
              </button>
            </li>
          </ul>
        </div>
      </nav>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8F4EE] text-[#251C21]">
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E5D9DD] lg:sticky lg:top-0 lg:block lg:h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile slide-over drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={t("workspace.mainNavLabel")}>
          <button
            type="button"
            aria-label={t("nav.closeMenu")}
            onClick={closeDrawer}
            className="absolute inset-0 bg-[#251C21]/40 backdrop-blur-[1px]"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-[#E5D9DD] bg-white shadow-xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E5D9DD] bg-[#F8F4EE]/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={t("nav.openMenu")}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#E5D9DD] bg-white text-[#251C21] hover:border-[#B85C7C] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <h1 className="truncate font-display text-lg font-extrabold tracking-[-0.02em] text-[#251C21] sm:text-xl">
              {t(pageTitleKey)}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden sm:block">
              <LanguageSelector />
            </div>

            {/* Notifications popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-expanded={notifOpen}
                aria-label={t("workspace.notifications")}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E5D9DD] bg-white text-[#251C21] transition-colors hover:border-[#B85C7C] hover:text-[#681332]"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {highInfluenceAlert && (
                  <span
                    className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#A32028]"
                    aria-hidden="true"
                  />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#E5D9DD] bg-white p-4 shadow-[0_18px_40px_-16px_rgba(104,19,50,0.22)]">
                  <p className="font-display text-sm font-bold text-[#251C21]">
                    {t("workspace.notifications")}
                  </p>
                  {highInfluenceAlert ? (
                    <div className="mt-2.5 rounded-xl border border-[#E9CFA0] bg-[#FCF4E2] p-3 text-xs text-[#915B00]">
                      <p className="font-semibold">{t("pause.title")}</p>
                      <p className="mt-1 leading-relaxed">{t("pause.message")}</p>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-[#665860]">
                      {t("workspace.noNotifications")}
                    </p>
                  )}
                </div>
              )}
            </div>

            <Link
              to="/app/profile"
              aria-label={t("workspace.nav.profile")}
              className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[#E5D9DD] bg-white px-2.5 text-sm font-medium text-[#251C21] transition-colors hover:border-[#B85C7C]"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#681332] text-xs font-bold text-white">
                {(user?.fullName?.[0] || "U").toUpperCase()}
              </span>
              <span className="hidden max-w-[120px] truncate md:inline">
                {user?.fullName || "User"}
              </span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
