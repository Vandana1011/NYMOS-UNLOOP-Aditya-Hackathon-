/**
 * Types supporting the UNLOOP cinematic welcome pixel-formation sequence.
 */

export type WelcomeAnimationPhase =
  | 'idle'
  | 'scatter'
  | 'forming'
  | 'revealing'
  | 'content'
  | 'complete';

export interface LogoParticle {
  /** Initial scattered origin coordinate in CSS pixels within the canvas. */
  startX: number;
  startY: number;
  /** Exact sampled destination coordinate on the logo in CSS pixels. */
  targetX: number;
  targetY: number;
  /** Perpendicular gentle swirl offset applied during mid-convergence. */
  arcOffset: number;
  /** Initial palette square color (burgundy, muted rose, or soft pink). */
  seedColor: string;
  /** Exact sampled RGBA color from the original logo artwork. */
  targetR: number;
  targetG: number;
  targetB: number;
  targetAlpha: number;
  /** Square particle dimension in CSS pixels. */
  size: number;
  /** Per-particle delay fraction (0..0.28) creating organic inward assembly. */
  delay: number;
  /** Individual opacity curve multiplier for subtle depth. */
  alphaScale: number;
}

export interface ParticleSampleOptions {
  /** Logical canvas width in CSS pixels. */
  width: number;
  /** Logical canvas height in CSS pixels. */
  height: number;
  /** Maximum particle budget tuned to device capability. */
  maxParticles: number;
}

export interface WelcomeTimelineState {
  phase: WelcomeAnimationPhase;
  isComplete: boolean;
  isSkipping: boolean;
  usedFallback: boolean;
  progress: number;
}
