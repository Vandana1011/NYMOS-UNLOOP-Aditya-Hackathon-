import type {LogoParticle, ParticleSampleOptions} from '@/src/types/animation';

const SEED_PALETTE = ['#681332', '#B85C7C', '#EED6DF', '#8F3457'] as const;

/**
 * Computes a sensible particle budget according to viewport width and logical CPU cores
 * so the formation stays smooth across laptops and mobile devices.
 */
export function getOptimalParticleBudget(canvasWidth: number): number {
  const cores =
    typeof navigator !== 'undefined' && typeof navigator.hardwareConcurrency === 'number'
      ? navigator.hardwareConcurrency
      : 4;

  if (canvasWidth < 460 || cores <= 2) {
    return 850;
  }
  if (canvasWidth < 620 || cores <= 4) {
    return 1450;
  }
  return 2100;
}

/**
 * Caps device pixel ratio to keep Canvas memory and GPU fill rate comfortable.
 */
export function getClampedDevicePixelRatio(): number {
  if (typeof window === 'undefined') {
    return 1;
  }
  return Math.min(window.devicePixelRatio || 1, 2);
}

/**
 * Deterministically samples visible pixels from the loaded UNLOOP logo image
 * and builds convergence particles positioned around the central artwork area.
 * Throws if Canvas 2D pixel reading is unavailable so callers can trigger the static fallback.
 */
export function sampleLogoParticles(
  image: HTMLImageElement,
  options: ParticleSampleOptions,
): LogoParticle[] {
  const {width, height, maxParticles} = options;

  const offscreen = document.createElement('canvas');
  offscreen.width = Math.max(1, Math.round(width));
  offscreen.height = Math.max(1, Math.round(height));

  const ctx = offscreen.getContext('2d', {willReadFrequently: true});
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable for pixel sampling.');
  }

  ctx.clearRect(0, 0, offscreen.width, offscreen.height);
  ctx.drawImage(image, 0, 0, offscreen.width, offscreen.height);

  const imageData = ctx.getImageData(0, 0, offscreen.width, offscreen.height);
  const {data, width: imgW, height: imgH} = imageData;

  // First pass: collect candidate opaque/semi-opaque artwork pixels on a gentle grid.
  const stride = Math.max(2, Math.round(Math.sqrt((imgW * imgH) / (maxParticles * 3.4))));
  const candidates: Array<{
    x: number;
    y: number;
    r: number;
    g: number;
    b: number;
    a: number;
  }> = [];

  for (let y = 0; y < imgH; y += stride) {
    for (let x = 0; x < imgW; x += stride) {
      const idx = (y * imgW + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3] / 255;

      // Skip near-transparent background and faint white haze pixels.
      if (a < 0.24) {
        continue;
      }
      const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
      if (luminance > 242 && a < 0.72) {
        continue;
      }

      candidates.push({x, y, r, g, b, a});
    }
  }

  if (candidates.length === 0) {
    throw new Error('No visible logo pixels could be sampled.');
  }

  // Subsample evenly if candidates exceed the device particle budget.
  const step = candidates.length > maxParticles ? candidates.length / maxParticles : 1;
  const particles: LogoParticle[] = [];

  const centerX = imgW / 2;
  const centerY = imgH / 2;
  const maxScatterRadius = Math.max(imgW, imgH) * 0.58;

  for (let i = 0; i < candidates.length && particles.length < maxParticles; i += step) {
    const sample = candidates[Math.floor(i)];
    if (!sample) {
      continue;
    }

    // Seeded pseudo-random values derived cleanly from index + coordinates for organic symmetry.
    const hashA = Math.sin(sample.x * 12.9898 + sample.y * 78.233 + particles.length) * 43758.5453;
    const randA = hashA - Math.floor(hashA);
    const hashB = Math.sin(sample.x * 39.3468 + sample.y * 11.135 + i) * 24634.6345;
    const randB = hashB - Math.floor(hashB);

    const dx = sample.x - centerX;
    const dy = sample.y - centerY;
    const baseAngle = Math.atan2(dy, dx) + (randA - 0.5) * 0.9;
    const scatterDist = maxScatterRadius * (0.35 + randB * 0.65);

    const startX = centerX + Math.cos(baseAngle) * scatterDist;
    const startY = centerY + Math.sin(baseAngle) * scatterDist * 0.72;

    // Slight radial inward-first staggered delay so the outer pixels gather organically.
    const distNorm = Math.min(1, Math.hypot(dx, dy) / Math.max(1, maxScatterRadius));
    const delay = (1 - distNorm) * 0.14 + randA * 0.14;

    particles.push({
      startX,
      startY,
      targetX: sample.x,
      targetY: sample.y,
      arcOffset: (randB - 0.5) * 42,
      seedColor: SEED_PALETTE[particles.length % SEED_PALETTE.length],
      targetR: sample.r,
      targetG: sample.g,
      targetB: sample.b,
      targetAlpha: Math.min(1, sample.a * 1.05),
      size: Math.max(2, Math.min(4.2, stride * (0.72 + randA * 0.45))),
      delay,
      alphaScale: 0.75 + randB * 0.25,
    });
  }

  return particles;
}

/**
 * Cubic ease-out providing gentle deceleration as particles lock onto the artwork.
 */
function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Smoothstep interpolation used for cross-fading seed palette squares into real logo colors.
 */
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function parseHexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const value = Number.parseInt(clean, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/**
 * Renders one animation frame onto the visible Canvas 2D context.
 * Timeline mapping in seconds:
 *   0.00 - 0.50s : Stage 1 — scattered seed pixels gently appear
 *   0.50 - 2.00s : Stage 2 — particles curve smoothly into sampled logo positions
 *   2.00 - 2.65s : Stage 3 — particles settle & dissolve as exact original artwork fades in
 */
export function renderParticleFrame(
  ctx: CanvasRenderingContext2D,
  particles: readonly LogoParticle[],
  width: number,
  height: number,
  elapsedSeconds: number,
): void {
  ctx.clearRect(0, 0, width, height);

  // Stage 1: gentle fade-in (0.0 -> 0.5s)
  const scatterFadeIn = smoothstep(0, 0.42, elapsedSeconds);
  // Stage 3: smooth fade-out as the real original PNG takes over (2.05 -> 2.68s)
  const settleFadeOut = 1 - smoothstep(2.05, 2.68, elapsedSeconds);
  const globalAlpha = scatterFadeIn * settleFadeOut;

  if (globalAlpha <= 0.005) {
    return;
  }

  for (let i = 0; i < particles.length; i += 1) {
    const p = particles[i];

    // Individual convergence progress across Stage 2 (0.45s -> 2.0s)
    const localDuration = 1.32;
    const localStart = 0.45 + p.delay;
    const rawProgress = Math.max(0, Math.min(1, (elapsedSeconds - localStart) / localDuration));
    const eased = easeOutCubic(rawProgress);

    // Subtle organic perpendicular arc that shrinks cleanly to 0 at t=1.
    const arcEnvelope = Math.sin(eased * Math.PI);
    const vx = p.targetX - p.startX;
    const vy = p.targetY - p.startY;
    const len = Math.max(1, Math.hypot(vx, vy));
    const perpX = -vy / len;
    const perpY = vx / len;

    // Gentle floating drift during Stage 1 before convergence begins.
    const idleDriftX = Math.sin(elapsedSeconds * 1.4 + i * 0.37) * 4 * (1 - eased);
    const idleDriftY = Math.cos(elapsedSeconds * 1.1 + i * 0.53) * 4 * (1 - eased);

    const x = p.startX + vx * eased + perpX * p.arcOffset * arcEnvelope + idleDriftX;
    const y = p.startY + vy * eased + perpY * p.arcOffset * arcEnvelope + idleDriftY;

    // Cross-fade particle color from brand seed palette into exact sampled artwork RGB.
    const colorBlend = smoothstep(0.25, 0.9, eased);
    const [seedR, seedG, seedB] = parseHexToRgb(p.seedColor);
    const r = Math.round(seedR + (p.targetR - seedR) * colorBlend);
    const g = Math.round(seedG + (p.targetG - seedG) * colorBlend);
    const b = Math.round(seedB + (p.targetB - seedB) * colorBlend);

    // Slight shrink as particles lock into fine high-detail logo pixels.
    const drawSize = p.size * (1.12 - eased * 0.24);
    const alpha = globalAlpha * p.alphaScale * (0.68 + 0.32 * p.targetAlpha);

    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
    ctx.fillRect(x - drawSize / 2, y - drawSize / 2, drawSize, drawSize);
  }
}
