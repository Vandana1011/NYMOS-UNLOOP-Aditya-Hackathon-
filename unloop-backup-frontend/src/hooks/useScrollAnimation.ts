import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {type RefObject, useEffect} from 'react';

gsap.registerPlugin(ScrollTrigger);

/**
 * Runs a calm ~1.15s entrance sequence across the hero elements.
 * Cleans up via gsap.context on unmount and preserves instant display
 * when prefers-reduced-motion is active.
 */
export function useHeroEntrance(
  containerRef: RefObject<HTMLElement | null>,
  prefersReducedMotion: boolean,
): void {
  useEffect(() => {
    const root = containerRef.current;
    if (!root || prefersReducedMotion) {
      return;
    }

    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: {
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
      });

      timeline
        .from('[data-hero-animate="artwork"]', {
          opacity: 0,
          y: 12,
          duration: 0.62,
        })
        .from(
          '[data-hero-animate="wordmark"]',
          {
            opacity: 0,
            y: 10,
            duration: 0.5,
          },
          '-=0.36',
        )
        .from(
          '[data-hero-animate="headline"]',
          {
            opacity: 0,
            y: 12,
            duration: 0.5,
          },
          '-=0.34',
        )
        .from(
          '[data-hero-animate="description"]',
          {
            opacity: 0,
            y: 10,
            duration: 0.44,
          },
          '-=0.3',
        )
        .from(
          '[data-hero-animate="actions"]',
          {
            opacity: 0,
            y: 8,
            duration: 0.42,
          },
          '-=0.28',
        )
        .from(
          '[data-hero-animate="discover"]',
          {
            opacity: 0,
            duration: 0.36,
          },
          '-=0.2',
        );
    }, root);

    return () => {
      ctx.revert();
    };
  }, [containerRef, prefersReducedMotion]);
}

/**
 * Reveals editorial blocks softly when entering the viewport.
 */
export function useEditorialReveal(
  containerRef: RefObject<HTMLElement | null>,
  prefersReducedMotion: boolean,
): void {
  useEffect(() => {
    const root = containerRef.current;
    if (!root || prefersReducedMotion) {
      return;
    }

    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>('[data-scroll-reveal]', root);

      targets.forEach((element, index) => {
        gsap.from(element, {
          opacity: 0,
          y: 16,
          duration: 0.6,
          delay: index * 0.06,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: element,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, root);

    return () => {
      ctx.revert();
    };
  }, [containerRef, prefersReducedMotion]);
}

interface RoadmapScrollOptions {
  containerRef: RefObject<HTMLElement | null>;
  desktopPathRef: RefObject<SVGPathElement | null>;
  mobilePathRef: RefObject<SVGPathElement | null>;
  prefersReducedMotion: boolean;
  onActivateStage: (stageIndex: number) => void;
}

/**
 * Drives only stroke-dashoffset along the central SVG path, individual stage
 * reveal triggers, and gentle contained pixel dissolution at the end.
 * Never pins scroll, moves the roadmap, or alters layout dimensions.
 */
export function useRoadmapScroll({
  containerRef,
  desktopPathRef,
  mobilePathRef,
  prefersReducedMotion,
  onActivateStage,
}: RoadmapScrollOptions): void {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const desktopPath = desktopPathRef.current;
    const mobilePath = mobilePathRef.current;

    const initPathDash = (path: SVGPathElement | null): number => {
      if (!path) {
        return 0;
      }
      const length = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 960;
      path.style.strokeDasharray = `${length}`;
      return length;
    };

    const desktopLength = initPathDash(desktopPath);
    const mobileLength = initPathDash(mobilePath);

    if (prefersReducedMotion) {
      if (desktopPath) {
        desktopPath.style.strokeDashoffset = '0';
      }
      if (mobilePath) {
        mobilePath.style.strokeDashoffset = '0';
      }
      for (let i = 0; i < 4; i += 1) {
        onActivateStage(i);
      }
      return;
    }

    const ctx = gsap.context(() => {
      if (desktopPath && desktopLength > 0) {
        gsap.set(desktopPath, {strokeDashoffset: desktopLength});
        gsap.to(desktopPath, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top 72%',
            end: 'bottom 78%',
            scrub: 0.45,
          },
        });
      }

      if (mobilePath && mobileLength > 0) {
        gsap.set(mobilePath, {strokeDashoffset: mobileLength});
        gsap.to(mobilePath, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top 75%',
            end: 'bottom 82%',
            scrub: 0.45,
          },
        });
      }

      const stageElements = gsap.utils.toArray<HTMLElement>('[data-roadmap-stage]', container);
      stageElements.forEach((stageEl) => {
        const indexAttr = Number(stageEl.dataset.roadmapStage ?? '0');

        ScrollTrigger.create({
          trigger: stageEl,
          start: 'top 78%',
          once: true,
          onEnter: () => {
            onActivateStage(indexAttr);
          },
        });
      });

      const pixelElements = gsap.utils.toArray<HTMLElement>('[data-dissolve-pixel]', container);
      if (pixelElements.length > 0) {
        pixelElements.forEach((pixel) => {
          const offsetX = Number(pixel.dataset.dx ?? '0');
          const offsetY = Number(pixel.dataset.dy ?? '0');
          const targetOpacity = Number(pixel.dataset.endOpacity ?? '0.25');

          gsap.fromTo(
            pixel,
            {
              x: 0,
              y: 0,
              opacity: 0.92,
            },
            {
              x: offsetX,
              y: offsetY,
              opacity: targetOpacity,
              ease: 'none',
              scrollTrigger: {
                trigger: '[data-pixel-dissolution]',
                start: 'top 86%',
                end: 'bottom 58%',
                scrub: 0.5,
              },
            },
          );
        });
      }
    }, container);

    return () => {
      ctx.revert();
    };
  }, [containerRef, desktopPathRef, mobilePathRef, onActivateStage, prefersReducedMotion]);
}
