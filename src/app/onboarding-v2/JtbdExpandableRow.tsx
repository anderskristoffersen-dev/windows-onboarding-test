import { useEffect, useRef } from "react";
import { Check, Lightbulb } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import checkmarkUrl from "./assets/checkmark-circle-filled.svg";
import ExpandableCountryField from "./components/ExpandableCountryField";
import ExpandableProfileTooltip from "./components/ExpandableProfileTooltip";
import type { ExpandableJtbdOption } from "./lib/jtbdExpandableContent";
import { getProfileTooltipContent, getProfileTooltipIcon } from "./lib/jtbdExpandableTooltip";
import { useReducedMotion } from "./versions/lib/useReducedMotion";

interface JtbdExpandableRowProps {
  option: ExpandableJtbdOption;
  selected: boolean;
  onToggle: () => void;
  country?: string;
  onCountryChange?: (country: string) => void;
  scrollContainerRef: React.RefObject<HTMLElement | null>;
  onExpanded?: () => void;
  tooltipCountry?: string;
}

function CheckboxIndicator({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-[20px] shrink-0 items-center justify-center rounded-[4px] border-2 transition-colors duration-150"
      style={{
        borderColor: checked ? "#6d4aff" : "rgba(255,255,255,0.35)",
        backgroundColor: checked ? "#6d4aff" : "transparent",
      }}
    >
      {checked && <Check size={13} strokeWidth={3} className="text-white" />}
    </span>
  );
}

export default function JtbdExpandableRow({
  option,
  selected,
  onToggle,
  country,
  onCountryChange,
  scrollContainerRef,
  onExpanded,
  tooltipCountry,
}: JtbdExpandableRowProps) {
  const reduced = useReducedMotion();
  const rowRef = useRef<HTMLDivElement>(null);
  const wasSelectedRef = useRef(selected);

  useEffect(() => {
    if (!selected || wasSelectedRef.current) {
      wasSelectedRef.current = selected;
      return;
    }

    wasSelectedRef.current = selected;

    const scrollIntoViewIfNeeded = () => {
      const row = rowRef.current;
      const container = scrollContainerRef.current;
      if (!row || !container) return;

      const rowRect = row.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      const overflowBottom = rowRect.bottom - containerRect.bottom;
      const overflowTop = containerRect.top - rowRect.top;

      if (overflowBottom > 0 || overflowTop > 0) {
        row.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
      }
      onExpanded?.();
    };

    requestAnimationFrame(() => {
      requestAnimationFrame(scrollIntoViewIfNeeded);
    });
  }, [selected, scrollContainerRef, reduced, onExpanded]);

  const lineDelay = reduced ? 0 : 0.05;

  return (
    <div
      ref={rowRef}
      className="w-full rounded-[16px] border border-[rgba(255,255,255,0.1)] transition-colors duration-200"
      style={{
        background: selected ? "rgba(255,255,255,0.05)" : "transparent",
      }}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={selected}
        className="flex w-full items-center gap-[11px] px-[24px] py-[16px] text-left outline-none focus-visible:ring-1 focus-visible:ring-white/30"
      >
        <CheckboxIndicator checked={selected} />
        <span
          className="font-['Segoe_UI_Variable',sans-serif] text-[16px] font-semibold leading-[20px] text-white"
          style={{ fontFeatureSettings: "'fina' 1, 'init' 1" }}
        >
          {option.label}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {selected && (
          <motion.div
            key="content"
            initial={reduced ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? { height: 0, opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0.1 : 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-[8px] px-[24px] pb-[16px]">
              {option.lines.map((line, index) => (
                <motion.div
                  key={`${option.id}-${index}`}
                  initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  transition={{ duration: reduced ? 0.05 : 0.2, delay: index * lineDelay }}
                  className="flex gap-[8px]"
                >
                  {line.type === "tip" ? (
                    <>
                      <span className="flex shrink-0 items-start py-[4px]">
                        <Lightbulb size={16} className="text-[#f5c842]" aria-hidden="true" />
                      </span>
                      <p
                        className="flex-1 font-['Segoe_UI_Variable',sans-serif] text-[14px] leading-[20px] text-white"
                        style={{ fontFeatureSettings: "'rclt' 0" }}
                      >
                        {line.text}
                      </p>
                    </>
                  ) : line.type === "country" ? (
                    <>
                      <img src={checkmarkUrl} alt="" className="size-[16px] shrink-0" />
                      <div className="flex flex-wrap items-center gap-[8px]">
                        <span
                          className="font-['Segoe_UI_Variable',sans-serif] text-[14px] leading-[20px] text-white"
                          style={{ fontFeatureSettings: "'rclt' 0" }}
                        >
                          {line.prefix}
                        </span>
                        {country && onCountryChange && (
                          <ExpandableCountryField country={country} onCountryChange={onCountryChange} />
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <img src={checkmarkUrl} alt="" className="size-[16px] shrink-0" />
                      <div className="flex flex-1 flex-wrap items-center gap-[8px]">
                        <span
                          className="font-['Segoe_UI_Variable',sans-serif] text-[14px] leading-[20px] text-white"
                          style={{ fontFeatureSettings: "'rclt' 0" }}
                        >
                          {line.text}
                        </span>
                        {line.type === "profile" && line.showInfo && (
                          <ExpandableProfileTooltip
                            content={getProfileTooltipContent(option.id, tooltipCountry)}
                            profileIcon={getProfileTooltipIcon(option.id)}
                          />
                        )}
                      </div>
                    </>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
