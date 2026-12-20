import {AnimatedRoadmap} from '@/src/components/homepage/AnimatedRoadmap';

/**
 * Editorial wrapper introducing the signature four-step UNLOOP roadmap.
 */
export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="relative w-full border-t border-[#E5D5DA]/80 bg-[#F8F4EE] py-18 md:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-16 overflow-x-clip"
    >
      <div className="mx-auto w-full max-w-[1160px]">
        {/* Section header */}
        <header className="mx-auto mb-12 md:mb-14 max-w-[680px] text-center">
          <h2
            id="how-it-works-heading"
            className="font-editorial text-[2.2rem] sm:text-[2.5rem] lg:text-[2.75rem] font-medium leading-[1.15] tracking-[-0.015em] text-[#251C21]"
          >
            How UNLOOP Works
          </h2>
          <p className="mt-3 font-body text-[16.5px] md:text-[18px] leading-[1.6] text-[#78656E]">
            Four steps towards a more informed decision.
          </p>
        </header>

        <AnimatedRoadmap />
      </div>
    </section>
  );
}
