import {useCallback, useState} from 'react';
import {Outlet, useNavigate} from 'react-router-dom';
import {PreviewBanner} from '@/src/components/preview/PreviewBanner';
import {AppSidebar} from '@/src/components/workspace/AppSidebar';
import {MobileNavigation} from '@/src/components/workspace/MobileNavigation';
import {WorkspaceHeader} from '@/src/components/workspace/WorkspaceHeader';
import {APP_ROUTES} from '@/src/config/navigation';
import {useAuth} from '@/src/context/AuthContext';
import {usePreviewMode} from '@/src/context/PreviewModeContext';

/**
 * UNLOOP application shell pairing the fixed burgundy desktop sidebar with the
 * slim top header, slide-over mobile drawer, and warm ivory workspace canvas.
 * In dev-only preview mode, renders the persistent PreviewBanner and exits
 * cleanly to / without mutating authentication state.
 */
export function AppLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const {clearSession} = useAuth();
  const {isPreviewMode} = usePreviewMode();
  const navigate = useNavigate();

  const handleLogout = useCallback(() => {
    if (isPreviewMode) {
      navigate(APP_ROUTES.home, {replace: true});
      return;
    }
    clearSession();
    navigate(APP_ROUTES.login, {replace: true});
  }, [clearSession, isPreviewMode, navigate]);

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-[#F8F4EE] text-[#251C21]">
      {isPreviewMode && <PreviewBanner />}

      <div className="flex flex-1 min-w-0">
        <AppSidebar isCollapsed={isSidebarCollapsed} onLogout={handleLogout} />

        <MobileNavigation
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
          onLogout={handleLogout}
        />

        <div
          className={`flex min-h-screen min-w-0 flex-1 flex-col transition-[padding-left] duration-200 ease-out motion-reduce:transition-none print:pl-0 ${
            isSidebarCollapsed ? 'lg:pl-[76px]' : 'lg:pl-[250px]'
          }`}
        >
          <WorkspaceHeader
            isSidebarCollapsed={isSidebarCollapsed}
            onToggleSidebarCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          />

          <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-12 print:p-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
