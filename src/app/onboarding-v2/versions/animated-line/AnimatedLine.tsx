import { useCallback, useLayoutEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronRight } from "lucide-react";
import { PadlockOpen } from "../../components/Padlocks";
import Spinner from "../../components/Spinner";
import { ENTRANCE_TIMING, sec } from "../../lib/entranceTiming";
import { CONNECTION_COPY, type ToneOfVoice } from "../../lib/toneOfVoice";
import type { ConnectionPhase } from "../types";
import type { GeoInfo } from "../../lib/useIpDetection";
import LocationChip from "../hybrid/LocationChip";
import ConnectionProtectedScene from "../lib/ConnectionProtectedScene";
import { useReducedMotion } from "../lib/useReducedMotion";
import AnimatedSuffixLine from "./AnimatedSuffixLine";
import { ANIMATED_LINE_TIMING } from "./timing";

interface AnimatedLineProps {
  phase: ConnectionPhase;
  geo: GeoInfo;
  isLive: boolean;
  onProtect: () => void;
  onContinue: () => void;
  tone?: ToneOfVoice;
  /** Keeps the map pin centered between the suffix block and location chip. */
  onPinOffsetChange?: (offsetY: number) => void;
}

/** "#5 - Animated line" — cycling purple suffix line + location chip below the pin. */
export default function AnimatedLine({
  phase,
  geo,
  isLive,
  onProtect,
  onContinue,
  tone = "straightforward",
  onPinOffsetChange,
}: AnimatedLineProps) {
  const copy = CONNECTION_COPY[tone].animatedLine;
  const reduced = useReducedMotion();
  const isUnprotected = phase === "unprotected";

  const rootRef = useRef<HTMLDivElement>(null);
  const headerBottomRef = useRef<HTMLDivElement>(null);
  const chipTopRef = useRef<HTMLDivElement>(null);

  const measure = useCallback(() => {
    if (phase === "protected") return;
    const root = rootRef.current;
    const header = headerBottomRef.current;
    const chip = chipTopRef.current;
    if (!root || !header || !chip || !onPinOffsetChange) return;
    const rootRect = root.getBoundingClientRect();
    const headerBottom = header.getBoundingClientRect().bottom - rootRect.top;
    const chipTop = chip.getBoundingClientRect().top - rootRect.top;
    const midpoint = (headerBottom + chipTop) / 2;
    onPinOffsetChange(midpoint - rootRect.height / 2);
  }, [onPinOffsetChange, phase]);

  useLayoutEffect(() => {
    if (phase === "protected") return;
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
  }, [measure, phase]);

  useLayoutEffect(() => {
    measure();
  }, [phase, measure]);

  if (phase === "protected") {
    return (
      <ConnectionProtectedScene copy={copy} onContinue={onContinue} onPinOffsetChange={onPinOffsetChange} />
    );
  }

  return (
    <div ref={rootRef} className="absolute inset-0 flex flex-col items-center px-[40px] pb-[24px] pt-[52px]">
      {/* Icon */}
      <div className="mb-[10px] flex h-[40px] items-center justify-center">
        <AnimatePresence mode="wait">
          {phase === "unprotected" && (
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
          {phase === "connecting" && (
            <motion.div key="spin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              <Spinner />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Title + animated suffix line */}
      <div className="w-full max-w-[600px] text-center">
        <div className="flex min-h-[40px] flex-col items-center justify-end">
          <AnimatePresence mode="wait">
            <motion.h1
              key={phase === "connecting" ? "connecting-title" : "exposed-title"}
              className="font-['Segoe_UI_Variable',sans-serif] text-[28px] font-semibold leading-[36px] text-white"
              style={{ fontVariationSettings: "'opsz' 24" }}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ delay: isUnprotected ? sec(ENTRANCE_TIMING.headlineAppear) : 0.1, duration: 0.5, ease: "easeOut" }}
            >
              {phase === "connecting" ? copy.connectingHeadline : copy.exposedHeadline}
            </motion.h1>
          </AnimatePresence>
        </div>

        <div ref={headerBottomRef} className="mt-[8px] flex min-h-[52px] flex-col items-center">
          <AnimatePresence mode="wait">
            {phase === "unprotected" && (
              <motion.div
                key="suffix-line"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ delay: sec(ANIMATED_LINE_TIMING.suffixLineAppear), duration: 0.5, ease: "easeOut" }}
              >
                <AnimatedSuffixLine
                  prefix={copy.pryingEyesPrefix}
                  phrases={copy.suffixPhrases}
                  active={isUnprotected}
                  reduced={reduced}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Map + pin breathing room — pin stays centered in this gap via focusOffsetY */}
      <div className="min-h-[110px] flex-1" />

      {/* Location + IP chip — below the map pin */}
      <div ref={chipTopRef}>
        <LocationChip
          phase={phase}
          country={geo.country}
          countryCode={geo.countryCode}
          ip={geo.ip}
          isLive={isLive}
          reduced={reduced}
        />
      </div>

      <div className="min-h-[24px] flex-1" />

      {/* Tagline */}
      <AnimatePresence>
        {isUnprotected && (
          <motion.p
            key="tagline"
            className="mb-[32px] max-w-[498px] text-center font-['Segoe_UI_Variable',sans-serif] text-[18px] leading-[24px] text-white"
            style={{ fontFeatureSettings: '"fina" 1, "init" 1' }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ delay: sec(ANIMATED_LINE_TIMING.taglineAppear), duration: 0.5, ease: "easeOut" }}
          >
            {copy.tagline}
          </motion.p>
        )}
      </AnimatePresence>

      {/* CTA */}
      <div className="flex h-[44px] items-center">
        <AnimatePresence mode="wait">
          {phase === "unprotected" && (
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
    </div>
  );
}
