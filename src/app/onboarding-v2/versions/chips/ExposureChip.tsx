import * as Tooltip from "@radix-ui/react-tooltip";
import { motion } from "motion/react";
import type { ExposureChipDef } from "./chipData";

interface ExposureChipProps {
  chip: ExposureChipDef;
  delay?: number;
  /** When set, replaces `chip.label` (e.g. progressive masking). */
  displayLabel?: string;
  /** When set, replaces `chip.tooltip` (e.g. protected-state copy). */
  tooltipText?: string;
  disableTooltip?: boolean;
  animateEntrance?: boolean;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
}

/** Pill chip with icon + label; tooltip closes the instant the pointer leaves the chip. */
export default function ExposureChip({
  chip,
  delay = 0,
  displayLabel,
  tooltipText,
  disableTooltip = false,
  animateEntrance = true,
  onPointerEnter,
  onPointerLeave,
}: ExposureChipProps) {
  const Icon = chip.icon;
  const label = displayLabel ?? chip.label;
  const tooltip = tooltipText ?? chip.tooltip;

  const button = (
    <motion.button
      type="button"
      className="flex items-center gap-[4px] whitespace-nowrap rounded-full border border-[rgba(255,255,255,0.5)] bg-[rgba(255,255,255,0.2)] py-[8px] pl-[12px] pr-[16px] font-['Segoe_UI_Variable',sans-serif] text-[12px] font-semibold leading-[16px] text-white backdrop-blur-[2px] outline-none transition-colors hover:bg-[rgba(255,255,255,0.28)] focus-visible:bg-[rgba(255,255,255,0.28)]"
      style={{ fontVariationSettings: "'opsz' 8" }}
      initial={animateEntrance ? { opacity: 0, scale: 0.96 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={animateEntrance ? { delay, duration: 0.45, ease: "easeOut" } : { duration: 0.2 }}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <Icon size={16} strokeWidth={1.75} className="shrink-0 opacity-90" aria-hidden="true" />
      {label}
    </motion.button>
  );

  if (disableTooltip) return button;

  return (
    <Tooltip.Root delayDuration={200} disableHoverableContent>
      <Tooltip.Trigger asChild>{button}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          sideOffset={8}
          className="pointer-events-none z-[1300] max-w-[280px] rounded-[4px] border border-[rgba(255,255,255,0.2)] bg-[#292733] px-[8px] py-[4px] font-['Segoe_UI_Variable',sans-serif] text-[12px] leading-[16px] text-white shadow-[0px_4px_8px_rgba(0,0,0,0.26)]"
        >
          {tooltip}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
