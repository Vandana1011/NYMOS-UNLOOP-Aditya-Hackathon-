import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, RotateCcw, SkipForward } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";
import { cn } from "@/lib/utils";

interface PixelParticle {
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  size: number;
  color: string;
  delay: number;
  scatteredTint: string;
}

const ANIMATION_DURATION_MS = 3300;
const BG_COLOR = "#F8F4EE";
const SCATTER_PALETTE = ["#681332", "#B85C7C", "#8E284D", "#C97A95", "#4E0D25"];

function easeOutQuint(t: number): number {
  return 1 - Math.pow(1 - t, 5);
}

/**
 * Page 4 — Animated Welcome Page.
 * Reconstructs the EXACT attached original UNLOOP logo (`public/unloop-home-logo.png`)
 * from scattered burgundy and rose pixels using HTML Canvas (~3.3s), then cross-fades
 * to the crisp final image, tagline, and Start Investigation CTA.
 * Honors Skip Animation, reduced-motion, and plays only once per login session.
 */
export function WelcomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasSeenWelcomeThisSession, markWelcomeSeen } = useAuth();
  const { reducedMotion } = usePreferences();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const [phase, setPhase] = useState<"animating" | "complete">(
    reducedMotion ? "complete" : "animating"
  );
  const [runSeed, setRunSeed] = useState(0);
  const [logoFailed, setLogoFailed] = useState(false);

  const skipAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setPhase("complete");
  }, []);

  const handleStartInvestigation = useCallback(() => {
    markWelcomeSeen();
    navigate("/app/investigation", { replace: true });
  }, [markWelcomeSeen, navigate]);

  const handleReplay = useCallback(() => {
    setPhase("animating");
    setRunSeed((n) => n + 1);
  }, []);

  useEffect(() => {
    if (hasSeenWelcomeThisSession) return;
    if (reducedMotion || phase === "complete") return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setPhase("complete");
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.src = "/unloop-home-logo.png";

    img.onerror = () => {
      if (!cancelled) {
        setLogoFailed(true);
        setPhase("complete");
      }
    };

    img.onload = () => {
      if (cancelled) return;

      const rect = canvas.getBoundingClientRect();
      const width = Math.max(300, Math.round(rect.width || 720));
      const height = Math.max(188, Math.round(rect.height || Math.round(width * 0.625)));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Draw original logo onto an offscreen canvas at logical dimensions (object-cover centered)
      const offscreen = document.createElement("canvas");
      offscreen.width = width;
      offscreen.height = height;
      const offCtx = offscreen.getContext("2d");
      if (!offCtx) {
        setPhase("complete");
        return;
      }

      const imgRatio = img.naturalWidth / img.naturalHeight;
      const canvasRatio = width / height;
      let drawW = width;
      let drawH = height;
      let offsetX = 0;
      let offsetY = 0;

      if (imgRatio > canvasRatio) {
        drawH = height;
        drawW = height * imgRatio;
        offsetX = (width - drawW) / 2;
      } else {
        drawW = width;
        drawH = width / imgRatio;
        offsetY = (height - drawH) / 2;
      }

      offCtx.fillStyle = BG_COLOR;
      offCtx.fillRect(0, 0, width, height);
      offCtx.drawImage(img, offsetX, offsetY, drawW, drawH);

      const imageData = offCtx.getImageData(0, 0, width, height).data;
      const step = width < 480 ? 5 : 4;
      const centerX = width / 2;
      const centerY = height / 2;
      const maxDist = Math.hypot(centerX, centerY);

      const particles: PixelParticle[] = [];
      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const i = (y * width + x) * 4;
          const r = imageData[i];
          const g = imageData[i + 1];
          const b = imageData[i + 2];

          // Skip near-ivory background pixels so only the loop, human silhouette, and wordmark shatter
          const distFromIvory = Math.abs(r - 248) + Math.abs(g - 244) + Math.abs(b - 238);
          if (distFromIvory < 46) continue;

          // Keep total particles performant for smooth 60fps across mobile & desktop
          if (particles.length > 4200 && Math.random() > 0.65) continue;

          const angle = Math.random() * Math.PI * 2;
          const spread = (0.35 + Math.random() * 0.72) * maxDist;
          const sx = centerX + Math.cos(angle) * spread;
          const sy = centerY + Math.sin(angle) * spread * 0.82;
          const distRatio = Math.hypot(x - centerX, y - centerY) / maxDist;

          particles.push({
            tx: x,
            ty: y,
            sx,
            sy,
            size: step - 0.6,
            color: `rgb(${r},${g},${b})`,
            scatteredTint:
              SCATTER_PALETTE[Math.floor(Math.random() * SCATTER_PALETTE.length)],
            delay: distRatio * 0.22 + Math.random() * 0.14,
          });
        }
      }

      const startTime = performance.now();

      const tick = (now: number) => {
        if (cancelled) return;
        const elapsed = now - startTime;
        const rawProgress = Math.min(1, elapsed / ANIMATION_DURATION_MS);

        ctx.fillStyle = BG_COLOR;
        ctx.fillRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          const localProgress = Math.max(
            0,
            Math.min(1, (rawProgress - p.delay) / (0.76 - p.delay * 0.45))
          );
          const eased = easeOutQuint(localProgress);

          const x = p.sx + (p.tx - p.sx) * eased;
          const y = p.sy + (p.ty - p.sy) * eased;
          const size = p.size * (0.85 + 0.15 * eased);

          ctx.globalAlpha = 0.28 + 0.72 * eased;
          ctx.fillStyle = eased < 0.48 ? p.scatteredTint : p.color;
          ctx.fillRect(x, y, size, size);
        }

        // Cross-fade into the exact original UNLOOP logo near the end
        if (rawProgress > 0.72) {
          const fade = (rawProgress - 0.72) / 0.28;
          ctx.globalAlpha = Math.min(1, fade);
          ctx.drawImage(offscreen, 0, 0);
        }

        ctx.globalAlpha = 1;

        if (rawProgress < 1) {
          rafRef.current = window.requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
          setPhase("complete");
        }
      };

      rafRef.current = window.requestAnimationFrame(tick);
    };

    return () => {
      cancelled = true;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [hasSeenWelcomeThisSession, reducedMotion, phase, runSeed]);

  // Do not replay Welcome animation on internal page navigation within the same login session
  if (hasSeenWelcomeThisSession) {
    return <Navigate to="/app/investigation" replace />;
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-x-clip bg-[#F8F4EE] px-4 py-10 text-[#251C21]">
      {/* Skip animation button while reconstruction runs */}
      {phase === "animating" && (
        <Button
          variant="outline"
          size="sm"
          onClick={skipAnimation}
          className="fixed top-4 right-4 z-20"
        >
          <SkipForward className="h-4 w-4" aria-hidden="true" />
          {t("welcome.skip")}
        </Button>
      )}

      <main className="flex w-full max-w-[780px] flex-col items-center text-center">
        <div className="relative w-full overflow-hidden rounded-[22px] bg-[#F8F4EE]">
          <div className="relative aspect-[16/10] w-full overflow-hidden">
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={t("welcome.canvasLabel")}
              className={cn(
                "block h-full w-full transition-opacity duration-500",
                phase === "complete" ? "opacity-0" : "opacity-100"
              )}
            />
            <img
              src="/unloop-home-logo.png"
              alt={t("publicHome.hero.logoAlt")}
              onError={() => setLogoFailed(true)}
              className={cn(
                "absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700",
                phase === "complete" && !logoFailed ? "opacity-100" : "opacity-0"
              )}
              width={1280}
              height={800}
            />
            {logoFailed && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#F8F4EE]">
                <span className="font-display text-4xl font-extrabold tracking-[0.2em] text-[#681332]">
                  UNLOOP
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Tagline and CTA fade in once reconstruction completes */}
        <div
          className={cn(
            "mt-6 flex flex-col items-center transition-all duration-700",
            phase === "complete"
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-3 opacity-0"
          )}
        >
          <h1 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#251C21] sm:text-3xl">
            {t("welcome.tagline")}
          </h1>
          <p className="mt-2 max-w-md text-sm text-[#665860] sm:text-base">
            {t("welcome.subtitle")}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" onClick={handleStartInvestigation}>
              {t("welcome.startInvestigation")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            {!reducedMotion && (
              <Button variant="ghost" size="sm" onClick={handleReplay}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {t("welcome.replay")}
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default WelcomePage;
