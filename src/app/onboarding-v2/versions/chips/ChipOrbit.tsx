import { motion } from "motion/react";
import ExposureChip from "./ExposureChip";
import { EXPOSURE_CHIPS, chipRingContainerSize, chipRingPosition } from "./chipData";
import { CHIPS_TIMING } from "./timing";
import { sec } from "../../lib/entranceTiming";

interface ChipOrbitProps {
  visible: boolean;
  labelOverrides?: Record<string, string>;
  animateEntrance?: boolean;
  disableTooltips?: boolean;
  /** Use each chip's `protectedTooltip` instead of the default exposure copy. */
  protectedTooltips?: boolean;
  onChipEnter?: (id: string) => void;
  onChipLeave?: (id: string) => void;
}

/** Chips evenly spaced on a fixed ring around the map pin — no rotation. */
export default function ChipOrbit({
  visible,
  labelOverrides,
  animateEntrance = true,
  disableTooltips = false,
  protectedTooltips = false,
  onChipEnter,
  onChipLeave,
}: ChipOrbitProps) {
  if (!visible) return null;

  const diameter = chipRingContainerSize();

  return (
    <motion.div
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
      initial={animateEntrance ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="relative" style={{ width: diameter, height: diameter }}>
        {EXPOSURE_CHIPS.map((chip, i) => {
          const { x, y } = chipRingPosition(chip);
          return (
            <div
              key={chip.id}
              className="pointer-events-auto absolute left-1/2 top-1/2"
              style={{ transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))` }}
            >
              <ExposureChip
                chip={chip}
                delay={animateEntrance ? sec(CHIPS_TIMING.chipsStart + i * CHIPS_TIMING.chipStagger) : 0}
                displayLabel={labelOverrides?.[chip.id]}
                tooltipText={protectedTooltips ? chip.protectedTooltip : undefined}
                disableTooltip={disableTooltips}
                animateEntrance={animateEntrance}
                onPointerEnter={onChipEnter ? () => onChipEnter(chip.id) : undefined}
                onPointerLeave={onChipLeave ? () => onChipLeave(chip.id) : undefined}
              />
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
