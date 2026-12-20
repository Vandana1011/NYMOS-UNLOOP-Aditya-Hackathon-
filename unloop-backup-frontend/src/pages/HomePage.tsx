import {useEffect} from 'react';
import {useLocation} from 'react-router-dom';
import {Disclaimer} from '@/src/components/homepage/Disclaimer';
import {DiscoverSection} from '@/src/components/homepage/DiscoverSection';
import {FinalCTA} from '@/src/components/homepage/FinalCTA';
import {HeroSection} from '@/src/components/homepage/HeroSection';
import {HowItWorks} from '@/src/components/homepage/HowItWorks';
import {Footer} from '@/src/components/layout/Footer';
import {Navbar} from '@/src/components/layout/Navbar';
import {DeveloperPreviewButton} from '@/src/components/preview/DeveloperPreviewButton';
import {scrollToSection} from '@/src/config/navigation';
import {useReducedMotion} from '@/src/hooks/useReducedMotion';

/**
 * Public UNLOOP homepage assembling the navigation bar, hero artwork center-piece,
 * editorial discovery section, animated four-pillar roadmap, closing call to action,
 * educational disclaimer, and institutional footer.
 */
export function HomePage() {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    document.title = 'UNLOOP — Digital Influence Investigation & Protection System';
  }, []);

  useEffect(() => {
    if (!location.hash) {
      return;
    }

    const timer = window.setTimeout(() => {
      scrollToSection(location.hash, prefersReducedMotion);
    }, 60);

    return () => {
      window.clearTimeout(timer);
    };
  }, [location.hash, prefersReducedMotion]);

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F8F4EE] text-[#251C21]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#681332] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#F8F4EE]"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" className="flex-1 w-full">
        <HeroSection />
        <DiscoverSection />
        <HowItWorks />
        <FinalCTA />
        <Disclaimer />
      </main>

      <Footer />

      {import.meta.env.DEV && <DeveloperPreviewButton />}
    </div>
  );
}
