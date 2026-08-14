/**
 * Centralized timing config for the onboarding → main app transition.
 * All values are in milliseconds unless noted.
 * Change values here to tune the whole sequence.
 */
export const TRANSITION_TIMING = {
  /** Onboarding welcome content fades + scales out */
  contentExit: { start: 0, duration: 400 },
  /** Map crossfade: OnboardingV2 overlay fades to transparent */
  mapCrossfade: { start: 0, duration: 500 },
  /** All main-app chrome panels enter together after the map crossfade. */
  panelsEntrance: { start: 500, duration: 500 },
  connectionCard: { start: 500, duration: 500 },
  connectionDetails: { start: 500, duration: 500 },
  featureRail: { start: 500, duration: 500 },
  /** Left panel (left → slides right) — handled in App.tsx */
  leftPanel: { start: 500, duration: 500 },
} as const;

/** Framer-friendly delay in seconds from a TRANSITION_TIMING entry start (ms). */
export function delaySec(startMs: number): number {
  return startMs / 1000;
}
