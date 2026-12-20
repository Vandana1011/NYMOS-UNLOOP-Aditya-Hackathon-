import {Globe, Menu, PanelLeftClose, PanelLeftOpen} from 'lucide-react';
import {Link, useLocation} from 'react-router-dom';
import {APP_ROUTES, findWorkspaceNavItem} from '@/src/config/navigation';
import {useAuth} from '@/src/context/AuthContext';
import {useLanguage} from '@/src/context/LanguageContext';
import {resolveWorkspacePath, usePreviewMode} from '@/src/context/PreviewModeContext';
import {SUPPORTED_LOCALES, translations} from '@/src/i18n';
import type {SupportedLanguage} from '@/src/types/api.types';

interface WorkspaceHeaderProps {
  isSidebarCollapsed: boolean;
  onToggleSidebarCollapse: () => void;
  onOpenMobileMenu: () => void;
}

function getInitials(displayName: string): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

/**
 * Slim protected workspace top header with responsive navigation toggle,
 * contextual breadcrumbs, live English/Telugu/Hindi language selector, and user profile.
 * In dev-only preview mode, never displays a fake authenticated user.
 */
export function WorkspaceHeader({
  isSidebarCollapsed,
  onToggleSidebarCollapse,
  onOpenMobileMenu,
}: WorkspaceHeaderProps) {
  const location = useLocation();
  const {userDisplayName, user} = useAuth();
  const {locale, setLocale, t} = useLanguage();
  const {isPreviewMode} = usePreviewMode();

  const normalizedPath = location.pathname.startsWith('/preview/')
    ? `/app/${location.pathname.slice('/preview/'.length)}`
    : location.pathname;

  const activeItem = findWorkspaceNavItem(normalizedPath);
  const currentPageLabel = activeItem
    ? t.workspace.nav[activeItem.labelKey]
    : t.workspace.nav.investigation;

  const profileName = isPreviewMode
    ? 'Preview'
    : userDisplayName || user?.username || user?.email || 'Account';

  return (
    <header
      className={`sticky z-20 flex h-16 w-full shrink-0 items-center justify-between gap-3 border-b border-[#E5D5DA] bg-[#FFFCF9]/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8 print:hidden ${
        isPreviewMode ? 'top-[34px]' : 'top-0'
      }`}
    >
      {/* Left: Drawer/collapse trigger + breadcrumbs */}
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label={t.common.openMenu}
          className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] text-[#251C21] transition-colors hover:border-[#B85C7C]/50 hover:bg-[#F8F4EE] lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onToggleSidebarCollapse}
          aria-label={isSidebarCollapsed ? t.common.expandSidebar : t.common.collapseSidebar}
          aria-pressed={isSidebarCollapsed}
          className="hidden h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] text-[#78656E] transition-colors hover:border-[#B85C7C]/50 hover:text-[#681332] lg:inline-flex"
        >
          {isSidebarCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex items-center gap-2 text-[13px] sm:text-[13.5px]">
            <li className="hidden sm:block whitespace-nowrap">
              <Link
                to={resolveWorkspacePath(APP_ROUTES.investigation, isPreviewMode)}
                className="text-[#78656E] transition-colors hover:text-[#681332]"
              >
                {t.workspace.breadcrumbsRoot}
              </Link>
            </li>
            <li className="hidden sm:block text-[#B85C7C]/60" aria-hidden="true">
              /
            </li>
            <li
              aria-current="page"
              className="truncate font-medium text-[#251C21] whitespace-nowrap"
            >
              {currentPageLabel}
            </li>
          </ol>
        </nav>
      </div>

      {/* Right: Language switcher + user profile (neutral Preview label in dev preview) */}
      <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
        <div className="relative inline-flex items-center">
          <Globe
            className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#78656E]"
            aria-hidden="true"
          />
          <label htmlFor="workspace-language-select" className="sr-only">
            {t.common.languageLabel}
          </label>
          <select
            id="workspace-language-select"
            value={locale}
            onChange={(event) => setLocale(event.target.value as SupportedLanguage)}
            className="h-9 cursor-pointer appearance-none rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] py-1.5 pr-6 pl-8 font-body text-[12.5px] font-medium text-[#251C21] transition-colors hover:border-[#B85C7C]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
          >
            {SUPPORTED_LOCALES.map((code) => (
              <option key={code} value={code}>
                {translations[code].meta.nativeName}
              </option>
            ))}
          </select>
        </div>

        <Link
          to={resolveWorkspacePath(APP_ROUTES.myProfile, isPreviewMode)}
          className="inline-flex min-w-0 items-center gap-2.5 rounded-lg py-1 pr-1 transition-colors hover:text-[#681332] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
          aria-label={
            isPreviewMode
              ? 'Preview mode — not signed in'
              : `${t.workspace.signedInAs} ${profileName}`
          }
        >
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EED6DF] font-body text-[12px] font-semibold text-[#681332]"
          >
            {isPreviewMode ? 'PV' : getInitials(profileName)}
          </span>
          <span className="hidden max-w-[140px] truncate text-[13px] font-medium text-[#251C21] sm:inline">
            {profileName}
          </span>
        </Link>
      </div>
    </header>
  );
}
