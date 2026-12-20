import {useEffect, useRef} from 'react';
import {PixelLogoAnimation} from '@/src/components/welcome/PixelLogoAnimation';
import {WelcomeContent} from '@/src/components/welcome/WelcomeContent';
import {useAuth} from '@/src/hooks/useAuth';
import {useReducedMotion} from '@/src/hooks/useReducedMotion';
import {useWelcomeAnimation} from '@/src/hooks/useWelcomeAnimation';

export interface WelcomeExperienceProps {
  /** Verified display name from backend session, never exposing user email addresses. */
  userDisplayName?: string | null;
  /** Optional prop strictly for isolated design-inspection previews and tests. */
  forceReplay?: boolean;
  /** Optional destination override for the Start Investigation CTA (dev preview only). */
  actionTo?: string;
}

/**
 * Reusable full-screen cinematic welcome composition.
 * Exported separately so tests and design previews can inspect the experience
 * without bypassing route authentication guards in the live app.
 */
export function WelcomeExperience({
  userDisplayName = null,
  forceReplay = false,
  actionTo,
}: WelcomeExperienceProps) {
  const contentContainerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const {
    isComplete,
    isContentVisible,
    showLogoImage,
    skipAnimation,
    handlePhaseChange,
    handleFallback,
  } = useWelcomeAnimation({
    prefersReducedMotion,
    forceReplay,
    contentContainerRef,
  });

  return (
    <main
      aria-labelledby="welcome-heading"
      className="unloop-welcome-canvas relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-x-clip px-5 sm:px-8 py-12"
    >
      {/* Subtle Skip animation control shown only during the introductory sequence */}
      {!isComplete && (
        <button
          type="button"
          onClick={skipAnimation}
          className="fixed right-5 top-5 sm:right-8 sm:top-7 z-20 cursor-pointer rounded-md px-3 py-1.5 font-body text-[13px] font-medium text-[#78656E] hover:text-[#681332] hover:bg-[#EED6DF]/35 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
        >
          Skip animation
        </button>
      )}

      <section className="mx-auto flex w-full max-w-[780px] flex-col items-center justify-center">
        {/* Dominant sampled pixel-formation stage seamlessly revealing exact original logo */}
        <PixelLogoAnimation
          isComplete={isComplete}
          showLogoImage={showLogoImage}
          onPhaseChange={handlePhaseChange}
          onFallback={handleFallback}
        />

        {/* Sequentially revealed wordmark, welcome text, Start Investigation button & closing statement */}
        <div ref={contentContainerRef} className="w-full">
          <WelcomeContent
            userDisplayName={userDisplayName}
            isContentVisible={isContentVisible}
            isActionEnabled={isContentVisible}
            actionTo={actionTo}
          />
        </div>
      </section>
    </main>
  );
}

/**
 * Protected post-authentication Welcome page mounted exclusively behind ProtectedRoute.
 */
export function WelcomePage() {
  const {userDisplayName} = useAuth();

  useEffect(() => {
    document.title = 'Welcome to UNLOOP';
    window.scrollTo(0, 0);
  }, []);

  return <WelcomeExperience userDisplayName={userDisplayName} />;
}
