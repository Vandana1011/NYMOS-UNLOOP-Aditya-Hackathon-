import {X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useLocation, useNavigate} from 'react-router-dom';
import {BrandLogo} from '@/src/components/common/BrandLogo';
import {APP_ROUTES, NAVBAR_ANCHORS, scrollToSection} from '@/src/config/navigation';
import {BRAND_IDENTITY} from '@/src/config/theme';
import {useReducedMotion} from '@/src/hooks/useReducedMotion';

/**
 * Compact deep burgundy footer preserving the official UNLOOP artwork,
 * institutional attribution, and accessible legal/policy navigation.
 */
export function Footer() {
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isPrivacyOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsPrivacyOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPrivacyOpen]);

  const handleSectionNavigation = (anchor: string) => {
    if (location.pathname !== APP_ROUTES.home) {
      navigate(`${APP_ROUTES.home}${anchor}`);
      return;
    }
    scrollToSection(anchor, prefersReducedMotion);
  };

  return (
    <>
      <footer className="w-full bg-[#681332] text-[#F8F4EE]">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-10 pb-8 md:pt-12 md:pb-9">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8 pb-8 border-b border-[#EED6DF]/20">
            {/* Brand artwork & core description */}
            <div className="flex flex-col items-start gap-3 max-w-[380px]">
              <BrandLogo variant="footer" />
              <p className="font-body text-[14.5px] leading-relaxed text-[#F8F4EE]/92">
                {BRAND_IDENTITY.fullTitle}
              </p>
              <p className="font-editorial italic text-[15px] text-[#EED6DF]">
                {BRAND_IDENTITY.tagline}
              </p>
            </div>

            {/* Footer links */}
            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-x-7 gap-y-3 md:pt-1"
            >
              <button
                type="button"
                onClick={() => handleSectionNavigation(NAVBAR_ANCHORS.howItWorks)}
                className="cursor-pointer font-body text-[14.5px] text-[#EED6DF] hover:text-[#F8F4EE] underline-offset-4 hover:underline transition-colors whitespace-nowrap"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => setIsPrivacyOpen(true)}
                className="cursor-pointer font-body text-[14.5px] text-[#EED6DF] hover:text-[#F8F4EE] underline-offset-4 hover:underline transition-colors whitespace-nowrap"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => handleSectionNavigation(NAVBAR_ANCHORS.disclaimer)}
                className="cursor-pointer font-body text-[14.5px] text-[#EED6DF] hover:text-[#F8F4EE] underline-offset-4 hover:underline transition-colors whitespace-nowrap"
              >
                Disclaimer
              </button>
            </nav>
          </div>

          {/* Bottom-centered attribution */}
          <div className="pt-6 text-center space-y-1">
            <p className="font-body text-[13.5px] font-medium text-[#F8F4EE]">
              {BRAND_IDENTITY.team}
            </p>
            <p className="font-body text-[13px] text-[#EED6DF]/90">
              {BRAND_IDENTITY.institution}
            </p>
            <p className="font-body text-[12.5px] text-[#EED6DF]/75 pt-1">
              {BRAND_IDENTITY.copyright}
            </p>
          </div>
        </div>
      </footer>

      {/* Accessible Privacy Policy modal dialog */}
      {isPrivacyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-policy-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#251C21]/55 px-4 py-6 backdrop-blur-[2px]"
          onClick={() => setIsPrivacyOpen(false)}
        >
          <div
            className="relative w-full max-w-[540px] rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-6 sm:p-8 text-[#251C21] shadow-[0_24px_60px_-20px_rgba(37,28,33,0.32)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5D5DA]">
              <h2
                id="privacy-policy-title"
                className="font-editorial text-[26px] font-medium leading-tight text-[#251C21]"
              >
                Privacy Policy
              </h2>
              <button
                type="button"
                onClick={() => setIsPrivacyOpen(false)}
                aria-label="Close Privacy Policy"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5D5DA] text-[#78656E] hover:text-[#681332] hover:border-[#681332]/40 transition-colors cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-4 space-y-3 font-body text-[15px] leading-relaxed text-[#78656E]">
              <p>
                This public homepage does not collect personal account credentials, tracking
                cookies, or submitted advertisement data.
              </p>
              <p>
                When the UNLOOP investigation workspace connects to the FastAPI backend and Oracle
                database in upcoming phases, full data handling, retention, and anonymization
                disclosures will be published prior to user sign-in.
              </p>
              <p>
                UNLOOP is designed to examine advertising signals and repeated claims without
                exposing private user information.
              </p>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setIsPrivacyOpen(false)}
                className="min-h-[40px] rounded-lg bg-[#681332] px-5 py-2 font-body text-[14px] font-medium text-[#F8F4EE] hover:bg-[#4E0E26] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
