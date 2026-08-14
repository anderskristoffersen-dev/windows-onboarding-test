import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import * as Tooltip from "@radix-ui/react-tooltip";
import JtbdExpandableRow from "./JtbdExpandableRow";
import {
  EXPANDABLE_JTBD_OPTIONS,
  EXPANDABLE_PICKER_COPY,
  EXPANDABLE_COUNTRY_JTBDS,
  EXPANDABLE_DEFAULT_COUNTRY,
} from "./lib/jtbdExpandableContent";
import { JTBD_CONTINUE_LABEL_DEFAULT, JTBD_GO_TO_APP_LABEL, type JtbdId } from "./lib/jtbdData";
import { useReducedMotion } from "./versions/lib/useReducedMotion";

interface JtbdExpandableListPanelProps {
  selectedMultiple: JtbdId[];
  onToggleMultiple: (id: JtbdId) => void;
  onContinue: () => void;
  onSkip: () => void;
}

const EASE = [0.25, 0.46, 0.45, 0.94] as const;
const SCROLL_BOTTOM_THRESHOLD = 8;

export default function JtbdExpandableListPanel({
  selectedMultiple,
  onToggleMultiple,
  onContinue,
  onSkip,
}: JtbdExpandableListPanelProps) {
  const reduced = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [atScrollEnd, setAtScrollEnd] = useState(false);
  const [countries, setCountries] = useState<Partial<Record<JtbdId, string>>>(() =>
    Object.fromEntries(EXPANDABLE_COUNTRY_JTBDS.map((id) => [id, EXPANDABLE_DEFAULT_COUNTRY])),
  );

  const hasAnySelection = selectedMultiple.length > 0;

  const updateScrollEnd = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - SCROLL_BOTTOM_THRESHOLD;
    setAtScrollEnd(atEnd);
  }, []);

  const handleCountryChange = useCallback((jtbd: JtbdId, country: string) => {
    setCountries((prev) => ({ ...prev, [jtbd]: country }));
  }, []);

  useEffect(() => {
    updateScrollEnd();
  }, [selectedMultiple.length, updateScrollEnd]);

  return (
    <Tooltip.Provider delayDuration={200}>
      <motion.div
        className="absolute inset-0 z-[60] flex flex-col"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
      <button
        type="button"
        onClick={onSkip}
        aria-label={JTBD_GO_TO_APP_LABEL}
        className="absolute right-[20px] top-[52px] z-30 flex items-center gap-[6px] rounded-[4px] px-[8px] py-[6px] font-['Segoe_UI_Variable',sans-serif] text-[14px] font-semibold leading-[20px] text-[rgba(255,255,255,0.6)] outline-none transition-colors duration-150 hover:bg-[rgba(255,255,255,0.06)] hover:text-white focus-visible:ring-1 focus-visible:ring-white/30"
        style={{ fontVariationSettings: "'opsz' 10.5", fontFeatureSettings: "'fina', 'init'" }}
      >
        {JTBD_GO_TO_APP_LABEL}
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M6 4L10 8L6 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div
        ref={scrollRef}
        onScroll={updateScrollEnd}
        className="min-h-0 flex-1 overflow-y-auto"
      >
        <div className="flex min-h-full flex-col justify-center px-[40px] pb-[120px] pt-[54px]">
          <div className="mx-auto flex w-full max-w-[600px] flex-col gap-[32px]">
            <div className="text-center">
              <h1
                className="font-['Segoe_UI_Variable',sans-serif] text-[28px] font-semibold leading-[36px] text-white"
                style={{ fontVariationSettings: "'opsz' 24" }}
              >
                {EXPANDABLE_PICKER_COPY.title}
              </h1>
              <p
                className="mt-[8px] font-['Segoe_UI_Variable',sans-serif] text-[18px] leading-[24px] text-[rgba(255,255,255,0.7)]"
                style={{ fontFeatureSettings: "'fina' 1, 'init' 1" }}
              >
                {EXPANDABLE_PICKER_COPY.subtitle}
              </p>
            </div>

            <div className="flex flex-col gap-[12px]">
              {EXPANDABLE_JTBD_OPTIONS.map((option) => (
                <JtbdExpandableRow
                  key={option.id}
                  option={option}
                  selected={selectedMultiple.includes(option.id)}
                  onToggle={() => onToggleMultiple(option.id)}
                  country={countries[option.id]}
                  onCountryChange={
                    EXPANDABLE_COUNTRY_JTBDS.includes(option.id)
                      ? (country) => handleCountryChange(option.id, country)
                      : undefined
                  }
                  scrollContainerRef={scrollRef}
                  onExpanded={updateScrollEnd}
                  tooltipCountry={countries[option.id]}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-20 pb-[50px] pt-[20px]">
        <motion.div
          className="pointer-events-none absolute inset-0"
          animate={{ opacity: atScrollEnd ? 0 : 1 }}
          transition={{ duration: reduced ? 0.05 : 0.2 }}
          aria-hidden="true"
        >
          <div className="absolute inset-x-0 bottom-0 top-[35%] bg-[#16141c]" />
          <div className="absolute inset-x-0 bottom-[65%] top-0 bg-gradient-to-t from-[#16141c] to-transparent" />
        </motion.div>
        <div className="relative flex justify-center pointer-events-auto">
          <button
            onClick={onContinue}
            disabled={!hasAnySelection}
            className="flex min-w-[236px] items-center justify-center whitespace-nowrap rounded-[4px] bg-[#6d4aff] px-[24px] pb-[12px] pt-[10px] font-['Segoe_UI_Variable',sans-serif] text-[16px] font-semibold leading-[20px] text-white transition-all duration-150 hover:bg-[#7c5cff] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
            style={{ fontVariationSettings: "'opsz' 12" }}
          >
            {JTBD_CONTINUE_LABEL_DEFAULT}
          </button>
        </div>
      </div>
    </motion.div>
    </Tooltip.Provider>
  );
}
