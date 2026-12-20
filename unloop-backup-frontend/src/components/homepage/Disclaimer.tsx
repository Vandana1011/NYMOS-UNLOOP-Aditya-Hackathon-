import {DISCLAIMER_COPY} from '@/src/constants/roadmapContent';

/**
 * Understated educational disclaimer placed gently above the footer.
 */
export function Disclaimer() {
  return (
    <section
      id="disclaimer"
      aria-label="Platform disclaimer"
      className="w-full border-t border-[#E5D5DA] bg-[#EED6DF]/42 py-8 md:py-9 px-4 sm:px-6 lg:px-8 scroll-mt-20"
    >
      <div className="mx-auto max-w-[920px] text-center">
        <p className="font-body text-[13.5px] md:text-[14.5px] leading-[1.7] text-[#5C4A52]">
          {DISCLAIMER_COPY}
        </p>
      </div>
    </section>
  );
}
