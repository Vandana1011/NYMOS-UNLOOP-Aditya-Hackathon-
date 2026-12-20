import {LogOut, X} from 'lucide-react';
import {useEffect} from 'react';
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

interface MobileNavigationProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}

/**
 * Accessible slide-over burgundy navigation drawer for tablet and mobile viewports.
 * Locks background scroll while open and supports Escape-key dismissal.
 */
export function MobileNavigation({isOpen, onClose, onLogout}: MobileNavigationProps) {
  const {t} = useLanguage();
  const {isPreviewMode} = usePreviewMode();

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile workspace navigation"
    >
      {/* Backdrop scrim */}
      <button
        type="button"
        aria-label={t.common.closeMenu}
        onClick={onClose}
        className="fixed inset-0 bg-[#251C21]/45 backdrop-blur-[1px] transition-opacity"
      />

      {/* Drawer panel */}
      <div className="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col bg-[#681332] text-[#F8F4EE] shadow-xl">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#F8F4EE]/12 px-5">
          <Link
            to={resolveWorkspacePath(APP_ROUTES.investigation, isPreviewMode)}
            onClick={onClose}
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
            <span className="font-body text-[15px] font-semibold tracking-[0.22em] text-[#F8F4EE] whitespace-nowrap">
              {BRAND_IDENTITY.name}
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.closeMenu}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#EED6DF] transition-colors hover:bg-[#F8F4EE]/12 hover:text-[#F8F4EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EED6DF]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile workspace links" className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {WORKSPACE_NAV_ITEMS.map((item) => {
              const label = t.workspace.nav[item.labelKey];
              return (
                <li key={item.key}>
                  <NavLink
                    to={resolveWorkspacePath(item.path, isPreviewMode)}
                    onClick={onClose}
                    className={({isActive}) =>
                      `flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-[14px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EED6DF] ${
                        isActive
                          ? 'bg-[#F8F4EE]/16 text-[#F8F4EE]'
                          : 'text-[#EED6DF]/90 hover:bg-[#F8F4EE]/10 hover:text-[#F8F4EE]'
                      }`
                    }
                  >
                    <WorkspaceNavIcon name={item.icon} />
                    <span className="truncate">{label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="shrink-0 border-t border-[#F8F4EE]/14 px-3 py-3">
          <ul className="space-y-1">
            {WORKSPACE_BOTTOM_NAV_ITEMS.map((item) => {
              const label = t.workspace.nav[item.labelKey];
              return (
                <li key={item.key}>
                  <NavLink
                    to={resolveWorkspacePath(item.path, isPreviewMode)}
                    onClick={onClose}
                    className={({isActive}) =>
                      `flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-[14px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EED6DF] ${
                        isActive
                          ? 'bg-[#F8F4EE]/16 text-[#F8F4EE]'
                          : 'text-[#EED6DF]/90 hover:bg-[#F8F4EE]/10 hover:text-[#F8F4EE]'
                      }`
                    }
                  >
                    <WorkspaceNavIcon name={item.icon} />
                    <span className="truncate">{label}</span>
                  </NavLink>
                </li>
              );
            })}
            <li>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-[14px] font-medium text-[#EED6DF]/90 transition-colors duration-150 hover:bg-[#4E0E26] hover:text-[#F8F4EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EED6DF]"
              >
                <LogOut className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                <span>{t.workspace.nav.logout}</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
