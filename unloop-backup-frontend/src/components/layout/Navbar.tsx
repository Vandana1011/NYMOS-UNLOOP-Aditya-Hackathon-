import {Menu, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {BrandLogo} from '@/src/components/common/BrandLogo';
import {Button} from '@/src/components/common/Button';
import {APP_ROUTES, NAVBAR_ANCHORS, scrollToSection} from '@/src/config/navigation';
import {useReducedMotion} from '@/src/hooks/useReducedMotion';

/**
 * Slim sticky navigation bar featuring the compact official UNLOOP artwork,
 * smooth-scroll anchor navigation, and clear Login / Sign up actions.
 */
export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 18);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, {passive: true});
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  const handleHowItWorksClick = () => {
    setIsMobileMenuOpen(false);

    if (location.pathname !== APP_ROUTES.home) {
      navigate(`${APP_ROUTES.home}${NAVBAR_ANCHORS.howItWorks}`);
      return;
    }

    scrollToSection(NAVBAR_ANCHORS.howItWorks, prefersReducedMotion);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full animate-navbar-enter unloop-navbar ${
        isScrolled ? 'unloop-navbar--scrolled' : ''
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1160px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Left: Compact official UNLOOP artwork */}
        <Link
          to={APP_ROUTES.home}
          aria-label="UNLOOP Home"
          className="inline-flex items-center shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#681332]"
        >
          <BrandLogo variant="navbar" />
        </Link>

        {/* Right: Desktop navigation links & authentication controls */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 lg:gap-8 shrink-0"
        >
          <button
            type="button"
            onClick={handleHowItWorksClick}
            className="unloop-nav-link cursor-pointer font-body text-[14.5px] font-medium text-[#251C21] hover:text-[#681332] transition-colors whitespace-nowrap shrink-0"
          >
            How It Works
          </button>

          <div className="flex items-center gap-3 shrink-0">
            <Button to={APP_ROUTES.login} variant="outline" size="sm" className="text-[14.5px]">
              Log in
            </Button>
            <Button to={APP_ROUTES.signup} variant="primary" size="sm" className="text-[14.5px]">
              Sign up
            </Button>
          </div>
        </nav>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation-menu"
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#E5D5DA] bg-[#FFFCF9]/80 text-[#251C21] hover:text-[#681332] hover:border-[#681332]/40 transition-colors cursor-pointer"
        >
          {isMobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {/* Accessible mobile dropdown menu */}
      {isMobileMenuOpen && (
        <nav
          id="mobile-navigation-menu"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E5D5DA] bg-[#F8F4EE] px-4 pb-5 pt-3 shadow-[0_14px_30px_-14px_rgba(37,28,33,0.12)]"
        >
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleHowItWorksClick}
              className="flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 text-left font-body text-[15px] font-medium text-[#251C21] hover:bg-[#EED6DF]/40 hover:text-[#681332] transition-colors cursor-pointer"
            >
              How It Works
            </button>
            <div className="mt-2 grid grid-cols-2 gap-3 pt-2 border-t border-[#E5D5DA]/80">
              <Button to={APP_ROUTES.login} variant="outline" size="md" className="w-full">
                Log in
              </Button>
              <Button to={APP_ROUTES.signup} variant="primary" size="md" className="w-full">
                Sign up
              </Button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
