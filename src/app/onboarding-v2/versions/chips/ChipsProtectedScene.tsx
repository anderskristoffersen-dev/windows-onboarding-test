import { useEffect } from "react";
import { motion } from "motion/react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { PadlockClosed } from "../../components/Padlocks";
import type { ConnectionProtectedCopy } from "../lib/ConnectionProtectedScene";
import ChipOrbit from "./ChipOrbit";
import { EXPOSURE_CHIPS } from "./chipData";
import { useProtectedChipHoverMask } from "./useRandomLetterMask";

interface ChipsProtectedSceneProps {
  copy: ConnectionProtectedCopy;
  onContinue: () => void;
  onPinOffsetChange?: (offsetY: number) => void;
}

/** #4 connected state — Figma headline/sub + fully (or partially) masked chips around the pin. */
export default function ChipsProtectedScene({
  copy,
  onContinue,
  onPinOffsetChange,
}: ChipsProtectedSceneProps) {
  const { labels, onChipEnter, onChipLeave } = useProtectedChipHoverMask(EXPOSURE_CHIPS);
  useEffect(() => {
    onPinOffsetChange?.(0);
  }, [onPinOffsetChange]);

  return (
    <Tooltip.Provider>
      <div className="absolute inset-0 flex flex-col items-center px-[40px] pb-[24px] pt-[52px]">
        <div className="flex w-full max-w-[644px] flex-col items-center gap-[24px]">
          <div className="flex h-[32px] items-center justify-center">
            <PadlockClosed />
          </div>

          <div className="flex w-full flex-col items-center gap-[8px] text-center">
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

        <div className="min-h-[110px] w-full flex-1" />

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

        <ChipOrbit
          visible
          labelOverrides={labels}
          animateEntrance={false}
          protectedTooltips
          onChipEnter={onChipEnter}
          onChipLeave={onChipLeave}
        />
      </div>
    </Tooltip.Provider>
  );
}
