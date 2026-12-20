import {WelcomeAction} from '@/src/components/welcome/WelcomeAction';
import {BRAND_IDENTITY} from '@/src/config/theme';

interface WelcomeContentProps {
  /** Verified display name from backend session, never exposing user email addresses. */
  userDisplayName?: string | null;
  /** Controls sequential opacity visibility prior to GSAP stagger reveal. */
  isContentVisible: boolean;
  /** Enables keyboard focus and clicking on the primary button once visible or skipped. */
  isActionEnabled: boolean;
  /** Optional destination override used strictly by dev-only preview mode. */
  actionTo?: string;
}

/**
 * Sequentially revealed welcome typography, optional personalized greeting,
 * single Start Investigation action, and closing brand statement.
 */
export function WelcomeContent({
  userDisplayName,
  isContentVisible,
  isActionEnabled,
  actionTo,
}: WelcomeContentProps) {
  const initialClass = isContentVisible ? 'opacity-100' : 'opacity-0 translate-y-3';
  const safeDisplayName = userDisplayName?.trim() || null;

  return (
    <div className="flex flex-col items-center text-center">
      {/* 1. UNLOOP brand wordmark (rendered cleanly because extracted artwork has no baked text) */}
      <p
        data-welcome-reveal
        className={`mt-4 sm:mt-5 font-body text-[28px] sm:text-[34px] lg:text-[38px] font-medium leading-none tracking-[8px] -mr-[8px] text-[#681332] ${initialClass}`}
      >
        {BRAND_IDENTITY.name}
      </p>

      {/* 2. Welcome heading + optional subtle greeting */}
      <div data-welcome-reveal className={`mt-6 sm:mt-7 ${initialClass}`}>
        {safeDisplayName && (
          <p className="mb-1.5 font-body text-[14px] font-medium tracking-[0.04em] text-[#B85C7C]">
            Hello, {safeDisplayName}
          </p>
        )}
        <h1
          id="welcome-heading"
          className="font-editorial text-[34px] sm:text-[40px] lg:text-[44px] font-medium leading-[1.14] tracking-[-0.015em] text-[#251C21]"
        >
          Welcome to UNLOOP.
        </h1>
      </div>

      {/* 3. Subtitle and supporting statement */}
      <div data-welcome-reveal className={`mt-3.5 max-w-[540px] space-y-2 ${initialClass}`}>
        <p className="font-editorial italic text-[19px] sm:text-[21px] text-[#681332]">
          A new perspective begins here.
        </p>
        <p className="font-body text-[15.5px] sm:text-[16.5px] leading-[1.65] text-[#78656E]">
          Understand the influence. Examine the evidence. Make your own decision.
        </p>
      </div>

      {/* 4. Exactly one primary action button */}
      <div data-welcome-reveal className={`mt-8 sm:mt-9 ${initialClass}`}>
        <WelcomeAction isEnabled={isActionEnabled} to={actionTo} />
      </div>

      {/* 5. Closing brand statement */}
      <p
        data-welcome-reveal
        className={`mt-8 sm:mt-9 font-editorial italic text-[16px] text-[#78656E] ${initialClass}`}
      >
        {BRAND_IDENTITY.tagline}
      </p>
    </div>
  );
}
