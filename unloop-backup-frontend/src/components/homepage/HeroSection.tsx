import {ChevronDown} from 'lucide-react';
import {useRef} from 'react';
import {BrandLogo} from '@/src/components/common/BrandLogo';
import {Button} from '@/src/components/common/Button';
import {APP_ROUTES, NAVBAR_ANCHORS, scrollToSection} from '@/src/config/navigation';
import {BRAND_IDENTITY} from '@/src/config/theme';
import {HERO_COPY} from '@/src/constants/roadmapContent';
import {useReducedMotion} from '@/src/hooks/useReducedMotion';
import {useHeroEntrance} from '@/src/hooks/useScrollAnimation';

/**
 * Editorial hero showcasing the dominant burgundy infinity-loop artwork above
 * the tracked UNLOOP wordmark, exact dark-plum serif headline, concise supporting
 * line, balanced Log in / Sign up actions, and Discover More scroll indicator.
 */
export function HeroSection() {
  const heroRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useHeroEntrance(heroRef, prefersReducedMotion);

  const handleScrollToDiscover = () => {
    scrollToSection(NAVBAR_ANCHORS.discover, prefersReducedMotion);
  };

  return (
    <section
      ref={heroRef}
      aria-labelledby="hero-headline"
      className="unloop-hero-canvas unloop-hero-section relative flex w-full flex-col items-center justify-center px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:pt-8 sm:pb-14 lg:pt-8 lg:pb-16"
    >
      <div className="mx-auto flex w-full max-w-[1120px] flex-col items-center text-center">
        {/* 1. Dominant original burgundy infinity-loop artwork */}
        <div
          data-hero-animate="artwork"
          className="flex w-full items-center justify-center"
        >
          <BrandLogo variant="hero" />
        </div>

        {/* 2. Medium-weight sans-serif UNLOOP brand wordmark directly beneath */}
        <p
          data-hero-animate="wordmark"
          className="unloop-wordmark mt-3 sm:mt-4 font-body text-[34px] sm:text-[42px] lg:text-[48px] font-medium leading-none tracking-[9px] text-[#681332] -mr-[9px]"
        >
          {BRAND_IDENTITY.name}
        </p>

        {/* 3. Exact dark-plum serif headline — no italics or separate color highlights */}
        <h1
          id="hero-headline"
          data-hero-animate="headline"
          className="unloop-hero-headline mt-7 sm:mt-8 lg:mt-9 font-editorial text-[34px] sm:text-[44px] lg:text-[56px] xl:text-[60px] font-normal leading-[1.12] tracking-[-0.015em] text-[#251C21]"
        >
          <span className="block">{HERO_COPY.headlineLineOne}</span>{' '}
          <span className="block">{HERO_COPY.headlineLineTwo}</span>
        </h1>

        {/* 4. Concise supporting text */}
        <p
          data-hero-animate="description"
          className="mt-4 sm:mt-5 max-w-[600px] font-body text-[16px] sm:text-[17.5px] leading-[1.6] text-[#78656E]"
        >
          {HERO_COPY.supportingDescription}
        </p>

        {/* 5. Equal-height, balanced authentication buttons */}
        <div
          data-hero-animate="actions"
          className="mt-7 sm:mt-8 flex flex-row items-center justify-center gap-4"
        >
          <Button
            to={APP_ROUTES.login}
            variant="secondary"
            size="lg"
            className="min-w-[136px] sm:min-w-[148px] h-[48px] border-[#681332]"
          >
            {HERO_COPY.loginLabel}
          </Button>

          <Button
            to={APP_ROUTES.signup}
            variant="primary"
            size="lg"
            className="min-w-[136px] sm:min-w-[148px] h-[48px]"
          >
            {HERO_COPY.signupLabel}
          </Button>
        </div>

        {/* 6. Minimal Discover More scroll indicator */}
        <div data-hero-animate="discover" className="mt-8 sm:mt-10">
          <button
            type="button"
            onClick={handleScrollToDiscover}
            aria-label="Scroll to Discover More section"
            className="inline-flex flex-col items-center gap-1 cursor-pointer rounded-md px-3 py-1 font-body text-[12px] font-medium tracking-[0.12em] uppercase text-[#78656E] hover:text-[#681332] transition-colors"
          >
            <span>{HERO_COPY.discoverLabel}</span>
            <ChevronDown
              className="h-4 w-4 text-[#681332] animate-gentle-float"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </section>
  );
}
