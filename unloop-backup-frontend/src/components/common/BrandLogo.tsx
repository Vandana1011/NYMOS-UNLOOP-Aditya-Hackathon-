import {useState} from 'react';
import {BRAND_ASSETS, BRAND_IDENTITY} from '@/src/config/theme';

export type BrandLogoVariant = 'hero' | 'navbar' | 'footer';

interface BrandLogoProps {
  variant: BrandLogoVariant;
  className?: string;
  loading?: 'eager' | 'lazy';
}

/**
 * Displays the extracted transparent UNLOOP infinity-loop symbol separately
 * from HTML brand typography, preserving original proportions and details.
 */
export function BrandLogo({variant, className = '', loading = 'eager'}: BrandLogoProps) {
  const [hasError, setHasError] = useState(false);

  if (variant === 'navbar') {
    return (
      <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
        {!hasError && (
          <img
            src={BRAND_ASSETS.symbolPath}
            alt=""
            aria-hidden="true"
            width={BRAND_ASSETS.symbolWidth}
            height={BRAND_ASSETS.symbolHeight}
            loading={loading}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="block h-8 sm:h-9 w-auto object-contain select-none"
          />
        )}
        <span className="font-body text-[15px] font-semibold tracking-[0.22em] text-[#251C21] whitespace-nowrap">
          {BRAND_IDENTITY.name}
        </span>
      </span>
    );
  }

  if (variant === 'footer') {
    return (
      <span className={`inline-flex items-center gap-3 ${className}`}>
        {!hasError && (
          <span className="inline-flex items-center justify-center rounded-md bg-[#F8F4EE] px-2 py-1 shrink-0">
            <img
              src={BRAND_ASSETS.symbolPath}
              alt=""
              aria-hidden="true"
              width={BRAND_ASSETS.symbolWidth}
              height={BRAND_ASSETS.symbolHeight}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setHasError(true)}
              className="block h-7 w-auto object-contain select-none"
            />
          </span>
        )}
        <span className="font-body text-[18px] font-semibold tracking-[0.24em] text-[#F8F4EE] whitespace-nowrap">
          {BRAND_IDENTITY.name}
        </span>
      </span>
    );
  }

  if (hasError) {
    return null;
  }

  return (
    <img
      src={BRAND_ASSETS.symbolPath}
      alt={BRAND_ASSETS.symbolAlt}
      width={BRAND_ASSETS.symbolWidth}
      height={BRAND_ASSETS.symbolHeight}
      loading={loading}
      decoding="sync"
      fetchPriority="high"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`block h-auto w-[92vw] max-w-[460px] sm:max-w-[560px] md:max-w-[620px] lg:max-w-[680px] xl:max-w-[730px] object-contain mx-auto select-none mix-blend-multiply ${className}`}
    />
  );
}
