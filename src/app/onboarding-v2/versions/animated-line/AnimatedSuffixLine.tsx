import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ANIMATED_LINE_BLOCK_HEIGHT_PX,
  ANIMATED_LINE_WIDTH_PX,
  ANIMATED_SUFFIX_COLOR,
  nextPhraseIndex,
} from "./animatedLineData";
import { ANIMATED_LINE_TIMING, phraseRevealMs } from "./timing";

const SWOOP_EASE = [0.22, 1, 0.36, 1] as const;

interface AnimatedSuffixLineProps {
  prefix: string;
  phrases: readonly string[];
  active: boolean;
  reduced: boolean;
}

/** Renders "Prying eyes can see {suffix}" with per-letter scale/position/opacity
 *  cascade on the purple suffix, plus a static ghost row previewing the next phrase. */
export default function AnimatedSuffixLine({ prefix, phrases, active, reduced }: AnimatedSuffixLineProps) {
  const [index, setIndex] = useState(0);
  const prefixRef = useRef<HTMLSpanElement>(null);
  const [suffixLeftPx, setSuffixLeftPx] = useState(0);

  const currentPhrase = phrases[index] ?? "";
  const nextPhrase = phrases[nextPhraseIndex(index, phrases.length)] ?? "";

  const measurePrefix = useCallback(() => {
    const el = prefixRef.current;
    if (!el) return;
    const block = el.closest("[data-animated-line-block]");
    if (!block) return;
    const blockRect = block.getBoundingClientRect();
    const prefixRect = el.getBoundingClientRect();
    setSuffixLeftPx(prefixRect.left - blockRect.left);
  }, []);

  useLayoutEffect(() => {
    measurePrefix();
    const block = prefixRef.current?.closest("[data-animated-line-block]");
    if (!block) return;
    const ro = new ResizeObserver(measurePrefix);
    ro.observe(block);
    return () => ro.disconnect();
  }, [measurePrefix, prefix, currentPhrase]);

  useEffect(() => {
    if (!active || phrases.length <= 1) return;

    const advance = () => setIndex((i) => nextPhraseIndex(i, phrases.length));

    if (reduced) {
      const id = window.setInterval(advance, ANIMATED_LINE_TIMING.reducedMotionCycleMs);
      return () => window.clearInterval(id);
    }

    const hold = phraseRevealMs(currentPhrase.length) + ANIMATED_LINE_TIMING.phraseHoldMs;
    const id = window.setTimeout(advance, hold);
    return () => window.clearTimeout(id);
  }, [active, reduced, index, currentPhrase, phrases.length]);

  if (phrases.length === 0) return null;

  const staggerSec = ANIMATED_LINE_TIMING.letterStaggerMs / 1000;
  const durationSec = ANIMATED_LINE_TIMING.letterDurationMs / 1000;
  const exitStaggerSec = ANIMATED_LINE_TIMING.letterExitStaggerMs / 1000;
  const exitDurationSec = ANIMATED_LINE_TIMING.letterExitDurationMs / 1000;

  return (
    <div
      data-animated-line-block
      className="relative mx-auto text-center"
      style={{ width: ANIMATED_LINE_WIDTH_PX, minHeight: ANIMATED_LINE_BLOCK_HEIGHT_PX }}
    >
      {/* Sizing ghost — reserves width for longest full line */}
      <span
        aria-hidden
        className="pointer-events-none invisible absolute inset-x-0 top-0 font-['Segoe_UI_Variable',sans-serif] text-[18px] leading-[24px]"
        style={{ fontFeatureSettings: '"fina" 1, "init" 1' }}
      >
        {prefix}
        {phrases.reduce((a, b) => (a.length >= b.length ? a : b), "")}
      </span>

      {/* Row 1 — active line */}
      <p
        className="relative font-['Segoe_UI_Variable',sans-serif] text-[18px] leading-[24px] text-white"
        style={{ fontFeatureSettings: '"fina" 1, "init" 1' }}
      >
        <span ref={prefixRef}>{prefix}</span>
        {reduced ? (
          <AnimatePresence mode="wait">
            <motion.span
              key={currentPhrase}
              className="inline"
              style={{ color: ANIMATED_SUFFIX_COLOR }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              {currentPhrase}
            </motion.span>
          </AnimatePresence>
        ) : (
          <AnimatePresence mode="wait">
            <motion.span
              key={currentPhrase}
              className="inline"
              style={{ color: ANIMATED_SUFFIX_COLOR }}
              aria-live="polite"
            >
              {currentPhrase.split("").map((char, i) => (
                <motion.span
                  key={`${currentPhrase}-${i}`}
                  className="inline-block origin-bottom"
                  initial={{ opacity: 0, y: 18, scale: 0.72 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{
                    opacity: 0,
                    y: -10,
                    scale: 0.86,
                    transition: {
                      duration: exitDurationSec,
                      ease: "easeIn",
                      delay: (currentPhrase.length - 1 - i) * exitStaggerSec,
                    },
                  }}
                  transition={{
                    duration: durationSec,
                    ease: SWOOP_EASE,
                    delay: i * staggerSec,
                  }}
                >
                  {char === " " ? "\u00A0" : char}
                </motion.span>
              ))}
            </motion.span>
          </AnimatePresence>
        )}
      </p>

      {/* Row 2 — ghost preview of next phrase (mid-swoop snapshot) */}
      {active && !reduced && (
        <div
          className="pointer-events-none absolute top-[24px] whitespace-nowrap font-['Segoe_UI_Variable',sans-serif] text-[18px] leading-[24px]"
          style={{ left: suffixLeftPx, color: ANIMATED_SUFFIX_COLOR, fontFeatureSettings: '"fina" 1, "init" 1' }}
          aria-hidden
        >
          <GhostLetters text={nextPhrase} />
        </div>
      )}
    </div>
  );
}

/** Static mid-animation snapshot — letters partially revealed with scale + opacity gradient. */
function GhostLetters({ text }: { text: string }) {
  const midIndex = Math.max(1, Math.floor(text.length * 0.45));
  return (
    <>
      {text.split("").map((char, i) => {
        let opacity = 0.06;
        let y = 10;
        let scale = 0.78;
        if (i < midIndex) {
          opacity = 0.55;
          y = 3;
          scale = 0.94;
        } else if (i === midIndex) {
          opacity = 0.28;
          y = 7;
          scale = 0.86;
        }
        return (
          <span
            key={i}
            className="inline-block origin-bottom"
            style={{ opacity, transform: `translateY(${y}px) scale(${scale})` }}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        );
      })}
    </>
  );
}
