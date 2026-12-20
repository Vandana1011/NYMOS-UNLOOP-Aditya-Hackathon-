import type {CSSProperties} from 'react';

interface ParticleSpec {
  top: string;
  left: string;
  size: number;
  color: string;
  dx: string;
  dy: string;
  duration: string;
  delay: string;
  opacityLow: number;
  opacityHigh: number;
}

/**
 * Calm, slow-moving square pixel particles positioned around the outer perimeter
 * of the branding panel logo to echo the official UNLOOP pixel dissolution motif.
 */
const PARTICLES: readonly ParticleSpec[] = [
  {top: '18%', left: '14%', size: 6, color: '#EED6DF', dx: '5px', dy: '-9px', duration: '9.5s', delay: '0s', opacityLow: 0.16, opacityHigh: 0.44},
  {top: '22%', left: '22%', size: 4, color: '#B85C7C', dx: '-4px', dy: '-7px', duration: '11s', delay: '1.2s', opacityLow: 0.22, opacityHigh: 0.56},
  {top: '16%', left: '78%', size: 5, color: '#EED6DF', dx: '4px', dy: '-10px', duration: '10.4s', delay: '0.6s', opacityLow: 0.18, opacityHigh: 0.48},
  {top: '24%', left: '84%', size: 7, color: '#B85C7C', dx: '-6px', dy: '-8px', duration: '12s', delay: '2.1s', opacityLow: 0.14, opacityHigh: 0.42},
  {top: '34%', left: '11%', size: 5, color: '#B85C7C', dx: '6px', dy: '6px', duration: '10.8s', delay: '0.9s', opacityLow: 0.2, opacityHigh: 0.5},
  {top: '39%', left: '88%', size: 4, color: '#EED6DF', dx: '-5px', dy: '8px', duration: '9.2s', delay: '1.7s', opacityLow: 0.18, opacityHigh: 0.46},
  {top: '50%', left: '15%', size: 6, color: '#EED6DF', dx: '4px', dy: '-6px', duration: '11.4s', delay: '2.6s', opacityLow: 0.14, opacityHigh: 0.38},
  {top: '53%', left: '82%', size: 5, color: '#B85C7C', dx: '-4px', dy: '-9px', duration: '10.2s', delay: '0.4s', opacityLow: 0.16, opacityHigh: 0.48},
  {top: '62%', left: '24%', size: 4, color: '#B85C7C', dx: '5px', dy: '-7px', duration: '12.5s', delay: '3.1s', opacityLow: 0.12, opacityHigh: 0.36},
  {top: '60%', left: '74%', size: 6, color: '#EED6DF', dx: '-5px', dy: '6px', duration: '9.8s', delay: '1.4s', opacityLow: 0.14, opacityHigh: 0.42},
  {top: '74%', left: '18%', size: 4, color: '#EED6DF', dx: '3px', dy: '-6px', duration: '11.8s', delay: '2.2s', opacityLow: 0.1, opacityHigh: 0.3},
  {top: '76%', left: '84%', size: 5, color: '#B85C7C', dx: '-4px', dy: '-8px', duration: '10.6s', delay: '0.8s', opacityLow: 0.12, opacityHigh: 0.34},
];

/**
 * Pure CSS ambient particles (transform & opacity only) that automatically pause
 * under prefers-reduced-motion.
 */
export function AuthParticles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none hidden lg:block absolute inset-0 overflow-hidden"
    >
      {PARTICLES.map((particle, index) => {
        const style = {
          top: particle.top,
          left: particle.left,
          width: `${particle.size}px`,
          height: `${particle.size}px`,
          backgroundColor: particle.color,
          '--particle-dx': particle.dx,
          '--particle-dy': particle.dy,
          '--particle-duration': particle.duration,
          '--particle-delay': particle.delay,
          '--particle-opacity-low': String(particle.opacityLow),
          '--particle-opacity-high': String(particle.opacityHigh),
        } as CSSProperties;

        return (
          <span
            key={`auth-particle-${index}`}
            className="unloop-auth-particle absolute rounded-[1px]"
            style={style}
          />
        );
      })}
    </div>
  );
}
