import { ENTRANCE_TIMING } from "../../lib/entranceTiming";

/** Animated line variant — entrance + suffix cycle timing. */
export const ANIMATED_LINE_TIMING = {
  ...ENTRANCE_TIMING,
  suffixLineAppear: ENTRANCE_TIMING.subtextAppear,
  chipsStart: ENTRANCE_TIMING.infoCardAppear,
  chipStagger: 120,
  taglineAppear: 3700,
  /** Delay between each letter's cascade-in. */
  letterStaggerMs: 42,
  /** Duration of each letter's scale + position + opacity tween. */
  letterDurationMs: 420,
  /** Stagger when letters exit before the next phrase. */
  letterExitStaggerMs: 22,
  letterExitDurationMs: 200,
  /** Hold after full phrase reveals before advancing. */
  phraseHoldMs: 2200,
  /** Crossfade between phrases when reduced motion is on. */
  reducedMotionCycleMs: 3000,
} as const;

/** Estimated ms until all letters in a phrase have finished animating. */
export function phraseRevealMs(phraseLength: number): number {
  return phraseLength * ANIMATED_LINE_TIMING.letterStaggerMs + ANIMATED_LINE_TIMING.letterDurationMs;
}
