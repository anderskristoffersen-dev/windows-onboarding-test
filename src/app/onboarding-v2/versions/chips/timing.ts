import { ENTRANCE_TIMING } from "../../lib/entranceTiming";

/** Chips variant entrance — reuses the map-spotlight sequence, swapping the
 * info card slot for staggered chip reveals. */
export const CHIPS_TIMING = {
  ...ENTRANCE_TIMING,
  /** First chip appears where the info card would have. */
  chipsStart: ENTRANCE_TIMING.infoCardAppear,
  chipStagger: 120,
  taglineAppear: 3700,
} as const;
