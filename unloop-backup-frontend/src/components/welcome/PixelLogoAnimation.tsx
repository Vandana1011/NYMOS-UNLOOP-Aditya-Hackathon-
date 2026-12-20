import {useEffect, useRef, useState} from 'react';
import {BRAND_ASSETS} from '@/src/config/theme';
import type {LogoParticle, WelcomeAnimationPhase} from '@/src/types/animation';
import {
  getClampedDevicePixelRatio,
  getOptimalParticleBudget,
  renderParticleFrame,
  sampleLogoParticles,
} from '@/src/utils/particleEngine';

interface PixelLogoAnimationProps {
  /** When true, skips the particle build and immediately displays the exact original logo. */
  isComplete: boolean;
  /** Whether the original high-resolution logo image should be faded into view. */
  showLogoImage: boolean;
  /** Notifies parent hook when the canvas crosses Stage 1 -> Stage 2 -> Stage 3 -> Stage 4. */
  onPhaseChange: (phase: WelcomeAnimationPhase) => void;
  /** Triggered when Canvas 2D or image sampling is unavailable so the static fallback engages. */
  onFallback: () => void;
}

const STAGE_FORMATION_START = 0.5;
const STAGE_REVEAL_START = 2.0;
const STAGE_CONTENT_START = 2.62;
const CANVAS_END_TIME = 2.75;

/**
 * Reconstructs the exact original UNLOOP logo artwork via sampled Canvas pixel
 * particles before cross-fading seamlessly into the original transparent PNG asset.
 */
export function PixelLogoAnimation({
  isComplete,
  showLogoImage,
  onPhaseChange,
  onFallback,
}: PixelLogoAnimationProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  const rafIdRef = useRef<number | null>(null);
  const particlesRef = useRef<LogoParticle[]>([]);
  const phaseNotifiedRef = useRef<Set<WelcomeAnimationPhase>>(new Set());

  useEffect(() => {
    const img = imageRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setImageLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (isComplete) {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    if (!imageLoaded) {
      return;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;
    const image = imageRef.current;
    if (!container || !canvas || !image) {
      onFallback();
      return;
    }

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }

    if (!ctx) {
      onFallback();
      return;
    }

    const rect = container.getBoundingClientRect();
    const logicalWidth = Math.max(240, Math.round(rect.width || 640));
    const logicalHeight = Math.max(
      124,
      Math.round((logicalWidth * BRAND_ASSETS.symbolHeight) / BRAND_ASSETS.symbolWidth),
    );
    const dpr = getClampedDevicePixelRatio();

    canvas.width = Math.round(logicalWidth * dpr);
    canvas.height = Math.round(logicalHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    try {
      particlesRef.current = sampleLogoParticles(image, {
        width: logicalWidth,
        height: logicalHeight,
        maxParticles: getOptimalParticleBudget(logicalWidth),
      });
    } catch {
      onFallback();
      return;
    }

    let startTimestamp = performance.now();
    let pausedAt: number | null = null;
    let isDisposed = false;

    const notifyOnce = (nextPhase: WelcomeAnimationPhase) => {
      if (!phaseNotifiedRef.current.has(nextPhase)) {
        phaseNotifiedRef.current.add(nextPhase);
        onPhaseChange(nextPhase);
      }
    };

    const tick = (now: number) => {
      if (isDisposed || !ctx) {
        return;
      }

      const elapsedSeconds = (now - startTimestamp) / 1000;

      if (elapsedSeconds >= STAGE_FORMATION_START) {
        notifyOnce('forming');
      }
      if (elapsedSeconds >= STAGE_REVEAL_START) {
        notifyOnce('revealing');
      }
      if (elapsedSeconds >= STAGE_CONTENT_START) {
        notifyOnce('content');
      }

      renderParticleFrame(ctx, particlesRef.current, logicalWidth, logicalHeight, elapsedSeconds);

      if (elapsedSeconds < CANVAS_END_TIME) {
        rafIdRef.current = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, logicalWidth, logicalHeight);
        rafIdRef.current = null;
      }
    };

    // Pause animation cleanly when browser tab is hidden to conserve battery & CPU.
    const handleVisibilityChange = () => {
      if (document.hidden) {
        pausedAt = performance.now();
        if (rafIdRef.current !== null) {
          window.cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
      } else if (pausedAt !== null && !isDisposed) {
        const pausedDuration = performance.now() - pausedAt;
        startTimestamp += pausedDuration;
        pausedAt = null;
        rafIdRef.current = window.requestAnimationFrame(tick);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    rafIdRef.current = window.requestAnimationFrame(tick);

    return () => {
      isDisposed = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [imageLoaded, isComplete, onFallback, onPhaseChange]);

  return (
    <div ref={containerRef} className="unloop-welcome-artwork-stage">
      {/* Live Canvas particle layer reconstructing the exact logo pixels */}
      {!isComplete && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      )}

      {/* Exact original UNLOOP artwork cross-fading seamlessly onto identical coordinates */}
      <img
        ref={imageRef}
        src={BRAND_ASSETS.symbolPath}
        alt={BRAND_ASSETS.symbolAlt}
        width={BRAND_ASSETS.symbolWidth}
        height={BRAND_ASSETS.symbolHeight}
        loading="eager"
        decoding="sync"
        referrerPolicy="no-referrer"
        onLoad={() => setImageLoaded(true)}
        onError={() => onFallback()}
        className={`unloop-welcome-logo-image absolute inset-0 block h-full w-full object-contain select-none ${
          showLogoImage ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
