import gsap from 'gsap';
import {type RefObject, useCallback, useEffect, useRef, useState} from 'react';
import type {WelcomeAnimationPhase} from '@/src/types/animation';

const SESSION_PLAYED_KEY = 'unloop_welcome_intro_played';

function hasPlayedThisSession(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_PLAYED_KEY) === 'true';
  } catch {
    return false;
  }
}

function markPlayedThisSession(): void {
  try {
    window.sessionStorage.setItem(SESSION_PLAYED_KEY, 'true');
  } catch {
    // Ignore storage quota or restricted-browser errors cleanly.
  }
}

interface UseWelcomeAnimationOptions {
  prefersReducedMotion: boolean;
  /** Optional override used by isolated visual preview tests. */
  forceReplay?: boolean;
  contentContainerRef: RefObject<HTMLElement | null>;
}

/**
 * Coordinates the 4-stage ~3.4s UNLOOP welcome sequence:
 *   Stage 1 (0.00 - 0.50s): Scattered brand pixels appear
 *   Stage 2 (0.50 - 2.00s): Particles converge into the original artwork
 *   Stage 3 (2.00 - 2.65s): Original PNG fades cleanly atop converged canvas
 *   Stage 4 (2.65 - 3.40s): Sequential fade-and-rise reveal of welcome copy & CTA
 */
export function useWelcomeAnimation({
  prefersReducedMotion,
  forceReplay = false,
  contentContainerRef,
}: UseWelcomeAnimationOptions) {
  const shouldSkipImmediately =
    prefersReducedMotion || (!forceReplay && hasPlayedThisSession());

  const [phase, setPhase] = useState<WelcomeAnimationPhase>(
    shouldSkipImmediately ? 'complete' : 'scatter',
  );
  const [usedFallback, setUsedFallback] = useState(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const hasRevealedContentRef = useRef(shouldSkipImmediately);

  const revealContentSequentially = useCallback(
    (instant = false) => {
      const container = contentContainerRef.current;
      if (!container) {
        setPhase('complete');
        markPlayedThisSession();
        return;
      }

      const items = gsap.utils.toArray<HTMLElement>('[data-welcome-reveal]', container);
      if (instant || prefersReducedMotion || items.length === 0) {
        items.forEach((el) => {
          gsap.set(el, {opacity: 1, y: 0, clearProps: 'transform,opacity'});
        });
        setPhase('complete');
        markPlayedThisSession();
        return;
      }

      if (hasRevealedContentRef.current) {
        return;
      }
      hasRevealedContentRef.current = true;
      setPhase('content');

      timelineRef.current?.kill();
      const tl = gsap.timeline({
        onComplete: () => {
          setPhase('complete');
          markPlayedThisSession();
        },
      });

      tl.fromTo(
        items,
        {opacity: 0, y: 14},
        {
          opacity: 1,
          y: 0,
          duration: 0.46,
          stagger: 0.12,
          ease: 'power2.out',
          clearProps: 'transform',
        },
      );

      timelineRef.current = tl;
    },
    [contentContainerRef, prefersReducedMotion],
  );

  // Immediately show final state when reduced-motion or repeat session visit applies.
  useEffect(() => {
    if (shouldSkipImmediately) {
      revealContentSequentially(true);
    }
  }, [revealContentSequentially, shouldSkipImmediately]);

  // Clean up GSAP timeline on unmount.
  useEffect(() => {
    return () => {
      timelineRef.current?.kill();
      timelineRef.current = null;
    };
  }, []);

  const handlePhaseChange = useCallback(
    (nextPhase: WelcomeAnimationPhase) => {
      setPhase((current) => (current === 'complete' ? current : nextPhase));
      if (nextPhase === 'content') {
        revealContentSequentially(false);
      }
    },
    [revealContentSequentially],
  );

  const handleFallback = useCallback(() => {
    setUsedFallback(true);
    revealContentSequentially(true);
  }, [revealContentSequentially]);

  const skipAnimation = useCallback(() => {
    timelineRef.current?.kill();
    timelineRef.current = null;
    hasRevealedContentRef.current = true;
    revealContentSequentially(true);
  }, [revealContentSequentially]);

  const isComplete = phase === 'complete';
  const showLogoImage =
    isComplete || usedFallback || phase === 'revealing' || phase === 'content';
  const isContentVisible = isComplete || usedFallback || phase === 'content';

  return {
    phase,
    isComplete,
    isContentVisible,
    showLogoImage,
    usedFallback,
    skipAnimation,
    handlePhaseChange,
    handleFallback,
  };
}
