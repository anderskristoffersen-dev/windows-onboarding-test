import { motion, AnimatePresence } from "motion/react";
import { ChevronRight } from "lucide-react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { PadlockOpen } from "../../components/Padlocks";
import Spinner from "../../components/Spinner";
import { ENTRANCE_TIMING, sec } from "../../lib/entranceTiming";
import { CONNECTION_COPY, type ToneOfVoice } from "../../lib/toneOfVoice";
import type { ConnectionPhase } from "../types";
import type { GeoInfo } from "../../lib/useIpDetection";
import SkipConnectionLaterButton from "../../components/SkipConnectionLaterButton";
import ChipOrbit from "./ChipOrbit";
import ChipsProtectedScene from "./ChipsProtectedScene";
import { EXPOSURE_CHIPS } from "./chipData";
import { useRandomLetterMask } from "./useRandomLetterMask";
import { CHIPS_TIMING } from "./timing";

interface ChipsProps {
  phase: ConnectionPhase;
  geo: GeoInfo;
  isLive: boolean;
  onProtect: () => void;
  onContinue: () => void;
  onSkip?: () => void;
  tone?: ToneOfVoice;
  onPinOffsetChange?: (offsetY: number) => void;
}

/** "#4 - Chips" — map-spotlight pin with floating exposure chips (no reticle,
 * no location chip, no info card). Tagline + rounded pill CTA per Figma. */
export default function Chips({
  phase,
  geo,
  isLive,
  onProtect,
  onContinue,
  onSkip,
  tone = "straightforward",
  onPinOffsetChange,
}: ChipsProps) {
  const copy = CONNECTION_COPY[tone].chips;
  const isUnprotected = phase === "unprotected";
  const isConnecting = phase === "connecting";
  const isProtected = phase === "protected";

  const maskedLabels = useRandomLetterMask(EXPOSURE_CHIPS, {
    masking: isConnecting,
    reset: isUnprotected,
  });

  if (isProtected) {
    return (
      <ChipsProtectedScene
        copy={copy}
        onContinue={onContinue}
        onPinOffsetChange={onPinOffsetChange}
      />
    );
  }

  const showChips = isUnprotected || isConnecting;

  return (
    <Tooltip.Provider>
      <div className="absolute inset-0 flex flex-col items-center px-[40px] pb-[24px] pt-[52px]">
        {/* Icon */}
        <div className="mb-[10px] flex h-[40px] items-center justify-center">
          <AnimatePresence mode="wait">
            {isUnprotected && (
              <motion.div
                key="open"
                initial={{ opacity: 0, y: -15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.25 } }}
                transition={{ delay: sec(ENTRANCE_TIMING.padlockAppear), duration: 0.5, ease: "easeOut" }}
              >
                <PadlockOpen />
              </motion.div>
            )}
            {isConnecting && (
              <motion.div key="spin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                <Spinner />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Title + description */}
        <div className="w-full max-w-[600px] text-center">
          <div className="flex min-h-[40px] flex-col items-center justify-end">
            <AnimatePresence mode="wait">
              <motion.h1
                key={isConnecting ? "connecting-title" : "exposed-title"}
                className="font-['Segoe_UI_Variable',sans-serif] text-[28px] font-semibold leading-[36px] text-white"
                style={{ fontVariationSettings: "'opsz' 24" }}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ delay: isUnprotected ? sec(ENTRANCE_TIMING.headlineAppear) : 0.1, duration: 0.5, ease: "easeOut" }}
              >
                {isConnecting ? copy.connectingHeadline : copy.exposedHeadline}
              </motion.h1>
            </AnimatePresence>
          </div>

          <div className="mt-[8px] flex min-h-[48px] flex-col items-center">
            <AnimatePresence mode="wait">
              {!isConnecting && (
                <motion.p
                  key="exposed-sub"
                  className="mx-auto max-w-[600px] font-['Segoe_UI_Variable',sans-serif] text-[18px] leading-[24px] text-[rgba(255,255,255,0.7)]"
                  style={{ fontFeatureSettings: '"fina" 1, "init" 1' }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  transition={{ delay: isUnprotected ? sec(ENTRANCE_TIMING.subtextAppear) : 0.2, duration: 0.5, ease: "easeOut" }}
                >
                  {copy.exposedSub}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Spacer — chips orbit the map pin (rendered behind this overlay). */}
        <div className="mt-[8px] min-h-[110px] flex-1" />

        <ChipOrbit
          visible={showChips}
          labelOverrides={isConnecting ? maskedLabels : undefined}
          animateEntrance={isUnprotected}
          disableTooltips={isConnecting}
        />

        {/* Tagline */}
        <AnimatePresence>
          {isUnprotected && (
            <motion.p
              key="tagline"
              className="mb-[32px] max-w-[624px] text-center font-['Segoe_UI_Variable',sans-serif] text-[16px] leading-[20px] text-white"
              style={{ fontFeatureSettings: '"rclt" 0' }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ delay: sec(CHIPS_TIMING.taglineAppear), duration: 0.5, ease: "easeOut" }}
            >
              {copy.tagline}
            </motion.p>
          )}
        </AnimatePresence>

        {/* CTA + skip — skip sits centred below the primary button */}
        <div className="flex flex-col items-center gap-[12px]">
          <div className="flex h-[44px] items-center">
            <AnimatePresence mode="wait">
              {isUnprotected && (
                <motion.button
                  key="cta-protect"
                  onClick={onProtect}
                  disabled={!isLive}
                  className="ob2-cta-glow flex items-center gap-[10px] whitespace-nowrap rounded-full bg-[#6d4aff] py-[9px] pl-[16px] pr-[14px] font-['Segoe_UI_Variable',sans-serif] text-[14px] font-semibold leading-[20px] text-white transition-[background-color] duration-300 hover:bg-[#7c5cff] active:scale-[0.97] disabled:cursor-default disabled:opacity-50"
                  style={{ fontVariationSettings: "'opsz' 12", fontFeatureSettings: '"fina" 1, "init" 1' }}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95, transition: { duration: 0.3 } }}
                  transition={{
                    delay: sec(ENTRANCE_TIMING.ctaAppear),
                    type: "tween",
                    duration: 0.5,
                    ease: "easeOut",
                  }}
                >
                  {copy.ctaProtect}
                  <ChevronRight size={16} strokeWidth={2.25} aria-hidden="true" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
          {isUnprotected && onSkip && (
            <SkipConnectionLaterButton onClick={onSkip} />
          )}
        </div>
      </div>
    </Tooltip.Provider>
  );
}
