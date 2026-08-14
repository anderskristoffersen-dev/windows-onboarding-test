import { useCallback, useLayoutEffect, useRef, type ReactNode } from "react";
import { motion } from "motion/react";
import { PadlockClosed } from "../../components/Padlocks";
import ProtectedLocationChip from "./ProtectedLocationChip";

export interface ConnectionProtectedCopy {
  protectedHeadline: ReactNode;
  protectedSub: ReactNode;
}

interface ConnectionProtectedSceneProps {
  copy: ConnectionProtectedCopy;
  onContinue: () => void;
  /** Keeps the map pin centered between the subtext and location chip. */
  onPinOffsetChange?: (offsetY: number) => void;
}

/** Shared connected-state layout for #4 Chips and #5 Animated line — Figma node 22518:3903. */
export default function ConnectionProtectedScene({ copy, onContinue, onPinOffsetChange }: ConnectionProtectedSceneProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const headerBottomRef = useRef<HTMLDivElement>(null);
  const chipTopRef = useRef<HTMLDivElement>(null);

  const measure = useCallback(() => {
    const root = rootRef.current;
    const header = headerBottomRef.current;
    const chip = chipTopRef.current;
    if (!root || !header || !chip || !onPinOffsetChange) return;
    const rootRect = root.getBoundingClientRect();
    const headerBottom = header.getBoundingClientRect().bottom - rootRect.top;
    const chipTop = chip.getBoundingClientRect().top - rootRect.top;
    const midpoint = (headerBottom + chipTop) / 2;
    onPinOffsetChange(midpoint - rootRect.height / 2);
  }, [onPinOffsetChange]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    measure();
    const raf = requestAnimationFrame(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [measure]);

  return (
    <div ref={rootRef} className="absolute inset-0 flex flex-col items-center px-[40px] pb-[24px] pt-[52px]">
      {/* Lock + headline + subtext — Figma Top column */}
      <div className="flex w-full max-w-[644px] flex-col items-center gap-[24px]">
        <div className="flex h-[32px] items-center justify-center">
          <PadlockClosed />
        </div>

        <div ref={headerBottomRef} className="flex w-full flex-col items-center gap-[8px] text-center">
          <motion.h1
            className="font-['Segoe_UI_Variable',sans-serif] text-[28px] font-semibold leading-[36px] text-[#2cffcc]"
            style={{ fontVariationSettings: "'opsz' 24" }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            {copy.protectedHeadline}
          </motion.h1>
          <motion.p
            className="mx-auto max-w-[644px] font-['Segoe_UI_Variable',sans-serif] text-[18px] leading-[24px] text-[rgba(255,255,255,0.7)]"
            style={{ fontFeatureSettings: '"fina" 1, "init" 1' }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5, ease: "easeOut" }}
          >
            {copy.protectedSub}
          </motion.p>
        </div>
      </div>

      {/* Map pin breathing room — pin renders on the shared map behind this overlay */}
      <div className="min-h-[110px] w-full flex-1" />

      {/* Location chip below the pin — 16px visual gap handled by map pin offset */}
      <div ref={chipTopRef}>
        <ProtectedLocationChip />
      </div>

      {/* Continue CTA — Figma 22518:3933 */}
      <div className="flex w-full justify-center py-[24px]">
        <motion.button
          onClick={onContinue}
          className="w-[250px] rounded-[4px] bg-[#6d4aff] px-[24px] pb-[12px] pt-[10px] font-['Segoe_UI_Variable',sans-serif] text-[16px] font-semibold leading-[20px] text-white transition-colors duration-150 hover:bg-[#7c5cff] active:scale-[0.98]"
          style={{ fontFeatureSettings: '"fina" 1, "init" 1' }}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3, ease: "easeOut" }}
        >
          Continue
        </motion.button>
      </div>
    </div>
  );
}
