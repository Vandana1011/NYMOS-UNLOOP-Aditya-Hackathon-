import {Link} from 'react-router-dom';
import {AuthParticles} from '@/src/components/auth/AuthParticles';
import {APP_ROUTES} from '@/src/config/navigation';
import {BRAND_ASSETS, BRAND_IDENTITY} from '@/src/config/theme';

/**
 * Persistent left branding panel (55% width on desktop) preserving the original
 * UNLOOP infinity-loop artwork through a soft feathered ivory-to-burgundy light treatment.
 * Collapses into a compact refined header on mobile viewports.
 */
export function AuthBrandPanel() {
  return (
    <>
      {/* Desktop / tablet split branding panel */}
      <aside
        aria-label="UNLOOP brand presentation"
        className="unloop-auth-brand-panel hidden md:flex md:w-[46%] lg:w-[55%] md:min-h-screen shrink-0 flex-col items-center justify-between px-8 lg:px-14 py-10 lg:py-12 text-center text-[#F8F4EE]"
      >
        <AuthParticles />

        {/* Subtle top spacer for balanced vertical anchoring */}
        <div className="h-4" aria-hidden="true" />

        {/* Centerpiece: illuminated original UNLOOP symbol + statement */}
        <div className="relative z-10 flex w-full max-w-[540px] flex-col items-center">
          <Link
            to={APP_ROUTES.home}
            aria-label="UNLOOP Home"
            className="group relative flex w-full items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EED6DF]"
          >
            {/* Feathered radial spotlight lets the dark-burgundy transparent symbol sit seamlessly with zero rectangular frame */}
            <div className="unloop-auth-logo-spotlight relative flex w-full max-w-[460px] lg:max-w-[520px] items-center justify-center px-6 py-10 lg:px-8 lg:py-12">
              <img
                src={BRAND_ASSETS.symbolPath}
                alt={BRAND_ASSETS.symbolAlt}
                width={BRAND_ASSETS.symbolWidth}
                height={BRAND_ASSETS.symbolHeight}
                decoding="sync"
                referrerPolicy="no-referrer"
                className="block h-auto w-full max-w-[300px] lg:max-w-[390px] object-contain mix-blend-multiply select-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.015]"
              />
            </div>
          </Link>

          <p className="mt-1 font-body text-[26px] lg:text-[32px] font-medium leading-none tracking-[8px] -mr-[8px] text-[#F8F4EE]">
            {BRAND_IDENTITY.name}
          </p>

          <h2 className="mt-8 lg:mt-10 font-editorial text-[30px] lg:text-[40px] font-normal leading-[1.18] tracking-[-0.01em] text-[#F8F4EE]">
            <span className="block">Break the algorithm loop.</span>{' '}
            <span className="block text-[#EED6DF]">Reclaim your choice.</span>
          </h2>

          <p className="mt-4 max-w-[420px] font-body text-[15px] lg:text-[16px] leading-[1.65] text-[#EED6DF]/88">
            Understand the influence. Examine the evidence. Make your own decision.
          </p>
        </div>

        {/* Bottom attribution */}
        <footer className="relative z-10 pt-8">
          <p className="font-body text-[12.5px] lg:text-[13px] tracking-[0.03em] text-[#EED6DF]/78">
            Made by Team NYMOS — Aditya Degree Women’s College
          </p>
        </footer>
      </aside>

      {/* Mobile compact brand banner above the form */}
      <div className="unloop-auth-brand-panel md:hidden flex w-full flex-col items-center px-5 py-6 text-center text-[#F8F4EE]">
        <Link
          to={APP_ROUTES.home}
          aria-label="UNLOOP Home"
          className="flex flex-col items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EED6DF]"
        >
          <div className="unloop-auth-logo-spotlight flex items-center justify-center px-7 py-4">
            <img
              src={BRAND_ASSETS.symbolPath}
              alt={BRAND_ASSETS.symbolAlt}
              width={BRAND_ASSETS.symbolWidth}
              height={BRAND_ASSETS.symbolHeight}
              decoding="sync"
              referrerPolicy="no-referrer"
              className="block h-auto w-[148px] object-contain mix-blend-multiply select-none"
            />
          </div>
          <span className="mt-0.5 font-body text-[20px] font-medium tracking-[6px] -mr-[6px] text-[#F8F4EE]">
            {BRAND_IDENTITY.name}
          </span>
        </Link>
        <p className="mt-2 font-editorial text-[16px] text-[#EED6DF]/90">
          Break the algorithm loop. Reclaim your choice.
        </p>
      </div>
    </>
  );
}
