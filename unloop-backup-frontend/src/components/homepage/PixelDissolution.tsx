interface DissolveParticle {
  x: number;
  y: number;
  size: number;
  color: string;
  dx: number;
  dy: number;
  endOpacity: number;
}

/**
 * Restrained pixel dissolution cluster anchored strictly inside the 140px roadmap
 * corridor beneath Stage 04 — visually symbolizing breaking the influence loop.
 */
const PIXEL_PARTICLES: readonly DissolveParticle[] = [
  {x: -2, y: 0, size: 5, color: '#681332', dx: -4, dy: 10, endOpacity: 0.6},
  {x: 4, y: 6, size: 4, color: '#681332', dx: 10, dy: 14, endOpacity: 0.48},
  {x: -8, y: 11, size: 4, color: '#B85C7C', dx: -16, dy: 18, endOpacity: 0.42},
  {x: 2, y: 16, size: 5, color: '#681332', dx: 2, dy: 24, endOpacity: 0.45},
  {x: 11, y: 18, size: 4, color: '#EED6DF', dx: 22, dy: 24, endOpacity: 0.65},
  {x: -14, y: 22, size: 5, color: '#681332', dx: -26, dy: 28, endOpacity: 0.34},
  {x: 0, y: 28, size: 4, color: '#B85C7C', dx: -6, dy: 34, endOpacity: 0.38},
  {x: 14, y: 31, size: 4, color: '#681332', dx: 28, dy: 34, endOpacity: 0.28},
  {x: -9, y: 36, size: 3, color: '#EED6DF', dx: -20, dy: 42, endOpacity: 0.46},
  {x: 7, y: 39, size: 5, color: '#B85C7C', dx: 16, dy: 44, endOpacity: 0.28},
  {x: -20, y: 42, size: 4, color: '#B85C7C', dx: -34, dy: 44, endOpacity: 0.2},
  {x: 20, y: 45, size: 3, color: '#681332', dx: 34, dy: 46, endOpacity: 0.18},
  {x: -2, y: 50, size: 4, color: '#681332', dx: -4, dy: 52, endOpacity: 0.22},
  {x: 10, y: 54, size: 3, color: '#EED6DF', dx: 18, dy: 56, endOpacity: 0.25},
];

interface PixelDissolutionProps {
  prefersReducedMotion: boolean;
}

/**
 * Compact, contained pixel dissolution ending directly below the S-curve tail.
 */
export function PixelDissolution({prefersReducedMotion}: PixelDissolutionProps) {
  return (
    <div
      data-pixel-dissolution
      aria-hidden="true"
      className="relative mx-auto h-[112px] w-[140px] overflow-hidden"
    >
      <div className="relative mx-auto h-full w-0">
        {PIXEL_PARTICLES.map((particle, index) => (
          <span
            key={`dissolve-pixel-${index}`}
            data-dissolve-pixel
            data-dx={particle.dx}
            data-dy={particle.dy}
            data-end-opacity={particle.endOpacity}
            className="block absolute rounded-[1px]"
            style={{
              left: `${particle.x}px`,
              top: `${particle.y}px`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              backgroundColor: particle.color,
              opacity: prefersReducedMotion ? particle.endOpacity + 0.1 : 0.88,
              transform: prefersReducedMotion
                ? `translate(${particle.dx * 0.6}px, ${particle.dy * 0.55}px)`
                : undefined,
            }}
          />
        ))}
      </div>
    </div>
  );
}
