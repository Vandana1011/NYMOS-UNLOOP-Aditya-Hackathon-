import {LogOut} from 'lucide-react';
import {Link, NavLink} from 'react-router-dom';
import {WorkspaceNavIcon} from '@/src/components/workspace/workspaceIcons';
import {
  APP_ROUTES,
  WORKSPACE_BOTTOM_NAV_ITEMS,
  WORKSPACE_NAV_ITEMS,
} from '@/src/config/navigation';
import {BRAND_ASSETS, BRAND_IDENTITY} from '@/src/config/theme';
import {useLanguage} from '@/src/context/LanguageContext';
import {resolveWorkspacePath, usePreviewMode} from '@/src/context/PreviewModeContext';

interface AppSidebarProps {
  isCollapsed: boolean;
  onLogout: () => void;
}

/**
 * Fixed burgundy desktop sidebar (~250px expanded, 76px collapsed) displaying the
 * original UNLOOP emblem and wordmark, the 10 primary investigation links in exact
 * order, and utility/logout controls pinned cleanly to the bottom section.
 */
export function AppSidebar({isCollapsed, onLogout}: AppSidebarProps) {
  const {t} = useLanguage();
  const {isPreviewMode} = usePreviewMode();

  const homePath = resolveWorkspacePath(APP_ROUTES.investigation, isPreviewMode);

  return (
    <aside
      aria-label="Workspace navigation"
      className={`hidden print:hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 bg-[#681332] text-[#F8F4EE] border-r border-[#4E0E26] transition-[width] duration-200 ease-out motion-reduce:transition-none ${
        isPreviewMode ? 'lg:top-[34px]' : ''
      } ${isCollapsed ? 'lg:w-[76px]' : 'lg:w-[250px]'}`}
    >
      {/* Brand header preserving original UNLOOP emblem and wordmark */}
      <div
        className={`flex h-16 shrink-0 items-center border-b border-[#F8F4EE]/12 ${
          isCollapsed ? 'justify-center px-2' : 'px-5'
        }`}
      >
        <Link
          to={homePath}
          aria-label={BRAND_IDENTITY.name}
          className="inline-flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EED6DF]"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#F8F4EE] p-1">
            <img
              src={BRAND_ASSETS.symbolPath}
              alt=""
              aria-hidden="true"
              width={BRAND_ASSETS.symbolWidth}
              height={BRAND_ASSETS.symbolHeight}
              referrerPolicy="no-referrer"
              className="block h-full w-full object-contain select-none"
            />
          </span>
          {!isCollapsed && (
            <span className="truncate font-body text-[15px] font-semibold tracking-[0.22em] text-[#F8F4EE] whitespace-nowrap">
              {BRAND_IDENTITY.name}
            </span>
          )}
        </Link>
      </div>

      {/* Scrollable primary links (10 items in exact order) */}
      <nav
        aria-label="Primary workspace sections"
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        <ul className="space-y-1">
          {WORKSPACE_NAV_ITEMS.map((item) => {
            const label = t.workspace.nav[item.labelKey];
            return (
              <li key={item.key}>
                <NavLink
                  to={resolveWorkspacePath(item.path, isPreviewMode)}
                  title={isCollapsed ? label : undefined}
                  className={({isActive}) =>
                    `flex min-h-[40px] items-center gap-3 rounded-lg text-[13.5px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EED6DF] ${
                      isCollapsed ? 'justify-center px-0' : 'px-3'
                    } ${
                      isActive
                        ? 'bg-[#F8F4EE]/16 text-[#F8F4EE]'
                        : 'text-[#EED6DF]/88 hover:bg-[#F8F4EE]/10 hover:text-[#F8F4EE]'
                    }`
                  }
                >
                  <WorkspaceNavIcon name={item.icon} />
                  {!isCollapsed && <span className="truncate whitespace-nowrap">{label}</span>}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom utility links + Logout */}
      <div className="shrink-0 border-t border-[#F8F4EE]/14 px-3 py-3">
        <ul className="space-y-1">
          {WORKSPACE_BOTTOM_NAV_ITEMS.map((item) => {
            const label = t.workspace.nav[item.labelKey];
            return (
              <li key={item.key}>
                <NavLink
                  to={resolveWorkspacePath(item.path, isPreviewMode)}
                  title={isCollapsed ? label : undefined}
                  className={({isActive}) =>
                    `flex min-h-[40px] items-center gap-3 rounded-lg text-[13.5px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EED6DF] ${
                      isCollapsed ? 'justify-center px-0' : 'px-3'
                    } ${
                      isActive
                        ? 'bg-[#F8F4EE]/16 text-[#F8F4EE]'
                        : 'text-[#EED6DF]/88 hover:bg-[#F8F4EE]/10 hover:text-[#F8F4EE]'
                    }`
                  }
                >
                  <WorkspaceNavIcon name={item.icon} />
                  {!isCollapsed && <span className="truncate whitespace-nowrap">{label}</span>}
                </NavLink>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={onLogout}
              title={isCollapsed ? t.workspace.nav.logout : undefined}
              className={`flex min-h-[40px] w-full cursor-pointer items-center gap-3 rounded-lg text-[13.5px] font-medium text-[#EED6DF]/88 transition-colors duration-150 hover:bg-[#4E0E26] hover:text-[#F8F4EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EED6DF] ${
                isCollapsed ? 'justify-center px-0' : 'px-3'
              }`}
            >
              <LogOut className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              {!isCollapsed && (
                <span className="truncate whitespace-nowrap">{t.workspace.nav.logout}</span>
              )}
            </button>
          </li>
        </ul>
      </div>
    </aside>
  );
}
