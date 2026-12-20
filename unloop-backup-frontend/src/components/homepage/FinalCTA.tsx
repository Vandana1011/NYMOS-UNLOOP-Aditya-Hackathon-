import {ArrowRight} from 'lucide-react';
import {useRef} from 'react';
import {Button} from '@/src/components/common/Button';
import {APP_ROUTES} from '@/src/config/navigation';
import {BRAND_IDENTITY} from '@/src/config/theme';
import {FINAL_CTA_COPY} from '@/src/constants/roadmapContent';
import {useReducedMotion} from '@/src/hooks/useReducedMotion';
import {useEditorialReveal} from '@/src/hooks/useScrollAnimation';

/**
 * Compact closing editorial call to action inviting visitors to begin an investigation.
 */
export function FinalCTA() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEditorialReveal(sectionRef, prefersReducedMotion);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="final-cta-heading"
      className="unloop-cta-canvas w-full border-t border-[#E5D5DA] py-20 md:py-24 px-4 sm:px-6 lg:px-8"
    >
      <div
        data-scroll-reveal
        className="mx-auto flex w-full max-w-[720px] flex-col items-center text-center"
      >
        <h2
          id="final-cta-heading"
          className="font-editorial text-[2.1rem] sm:text-[2.5rem] lg:text-[2.75rem] font-medium leading-[1.15] tracking-[-0.015em] text-[#251C21]"
        >
          {FINAL_CTA_COPY.heading}
        </h2>
        <p className="mt-4 max-w-[540px] font-body text-[16.5px] md:text-[18px] leading-[1.65] text-[#78656E]">
          {FINAL_CTA_COPY.supportingText}
        </p>

        <div className="mt-8">
          <Button to={APP_ROUTES.signup} variant="primary" size="lg">
            <span>{FINAL_CTA_COPY.buttonLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <p className="mt-8 font-editorial italic text-[17px] text-[#681332]">
          {BRAND_IDENTITY.tagline}
        </p>
      </div>
    </section>
  );
}
