import {useCallback, useRef, useState} from 'react';
import {PixelDissolution} from '@/src/components/homepage/PixelDissolution';
import {RoadmapNode} from '@/src/components/homepage/RoadmapNode';
import {ROADMAP_STAGES} from '@/src/constants/roadmapContent';
import {useReducedMotion} from '@/src/hooks/useReducedMotion';
import {useRoadmapScroll} from '@/src/hooks/useScrollAnimation';

/**
 * Desktop S-curve geometry locked to a dedicated 140×840 central corridor.
 * Vertical tangents guarantee silk-smooth inflection through all 4 exact node centers:
 * (38, 100), (102, 300), (38, 500), (102, 700), finishing at (70, 816).
 */
const DESKTOP_S_CURVE_PATH =
  'M 70 16 C 70 48, 38 64, 38 100 C 38 182, 102 218, 102 300 C 102 382, 38 418, 38 500 C 38 582, 102 618, 102 700 C 102 752, 70 774, 70 816';

/**
 * Mobile gentle curved rail kept strictly on the left edge (never crossing text).
 */
const MOBILE_CURVE_PATH =
  'M 17 18 C 17 60, 26 95, 17 148 C 8 200, 26 250, 17 308 C 8 366, 26 420, 17 480 C 8 538, 26 592, 17 650';

/**
 * Clean, architectural four-pillar S-shaped roadmap driven by GSAP ScrollTrigger.
 * The SVG corridor stays completely isolated from stage headings and descriptions.
 */
export function AnimatedRoadmap() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const desktopPathRef = useRef<SVGPathElement | null>(null);
  const mobilePathRef = useRef<SVGPathElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const [activeStages, setActiveStages] = useState<Set<number>>(() =>
    prefersReducedMotion ? new Set([0, 1, 2, 3]) : new Set<number>([0]),
  );

  const handleActivateStage = useCallback((stageIndex: number) => {
    setActiveStages((prev) => {
      if (prev.has(stageIndex)) {
        return prev;
      }
      const next = new Set(prev);
      next.add(stageIndex);
      return next;
    });
  }, []);

  useRoadmapScroll({
    containerRef,
    desktopPathRef,
    mobilePathRef,
    prefersReducedMotion,
    onActivateStage: handleActivateStage,
  });

  return (
    <div ref={containerRef} className="relative mx-auto w-full max-w-[1040px]">
      {/* Desktop: dedicated 140px central corridor surrounded by alternating copy */}
      <div className="relative hidden md:block">
        {/* Continuous 1:1 unstretched SVG S-curve centered cleanly in column 2 */}
        <svg
          width="140"
          height="840"
          viewBox="0 0 140 840"
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2"
        >
          {/* Subtle pale-pink inactive track */}
          <path
            d={DESKTOP_S_CURVE_PATH}
            fill="none"
            stroke="#E5D5DA"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Thin deep burgundy scroll-drawn active path */}
          <path
            ref={desktopPathRef}
            d={DESKTOP_S_CURVE_PATH}
            fill="none"
            stroke="#681332"
            strokeWidth="2.25"
            strokeLinecap="round"
          />
        </svg>

        {/* Exactly four evenly spaced 200px stage rows */}
        <div className="relative z-10">
          {ROADMAP_STAGES.map((stage, index) => (
            <RoadmapNode
              key={stage.id}
              stage={stage}
              stageIndex={index}
              isActive={prefersReducedMotion || activeStages.has(index)}
              layout="desktop"
            />
          ))}
        </div>

        {/* Contained pixel dissolution directly beneath the tail at (70, 816) */}
        <div className="mt-4 flex justify-center">
          <PixelDissolution prefersReducedMotion={prefersReducedMotion} />
        </div>
      </div>

      {/* Mobile: clean left curved rail + right aligned descriptions */}
      <div className="relative md:hidden">
        <svg
          viewBox="0 0 34 660"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-6 h-[calc(100%-130px)] w-[34px]"
        >
          <path
            d={MOBILE_CURVE_PATH}
            fill="none"
            stroke="#E5D5DA"
            strokeWidth="1.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <path
            ref={mobilePathRef}
            d={MOBILE_CURVE_PATH}
            fill="none"
            stroke="#681332"
            strokeWidth="2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className="relative z-10 flex flex-col gap-2">
          {ROADMAP_STAGES.map((stage, index) => (
            <RoadmapNode
              key={`mobile-${stage.id}`}
              stage={stage}
              stageIndex={index}
              isActive={prefersReducedMotion || activeStages.has(index)}
              layout="mobile"
            />
          ))}
        </div>

        <div className="mt-1 flex justify-start pl-[4px]">
          <PixelDissolution prefersReducedMotion={prefersReducedMotion} />
        </div>
      </div>
    </div>
  );
}
