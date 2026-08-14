import { ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import {
  SINGLE_SELECT_JTBD_OPTIONS,
  SINGLE_SELECT_PICKER_COPY,
  JTBD_GO_TO_APP_LABEL,
  type JtbdId,
  type JtbdOption,
} from "./lib/jtbdData";
import { JTBD_ICONS } from "./versions/lib/jtbdIcons";

interface JtbdSingleSelectPanelProps {
  options?: JtbdOption[];
  title?: string;
  subtitle?: string;
  onSelect: (id: JtbdId) => void;
  onSkip?: () => void;
  /** When set, shows a top-left Back control (e.g. priority-pick → multi-select). */
  onBack?: () => void;
  /** When false, hides the top-right skip control (e.g. priority-pick step). */
  showSkip?: boolean;
}

const EASE = [0.25, 0.46, 0.45, 0.94] as const;

/** Single-select JTBD list — Figma node 22643:10217. Two-column list of
 * horizontal cards (icon + label + chevron); tapping a card selects that JTBD
 * and advances immediately (no separate Continue step). */
export default function JtbdSingleSelectPanel({
  options = SINGLE_SELECT_JTBD_OPTIONS,
  title = SINGLE_SELECT_PICKER_COPY.title,
  subtitle = SINGLE_SELECT_PICKER_COPY.subtitle,
  onSelect,
  onSkip,
  onBack,
  showSkip = true,
}: JtbdSingleSelectPanelProps) {
  return (
    <motion.div
      className="absolute inset-0 z-[60] flex flex-col items-center justify-center gap-[32px] px-[40px] py-[54px]"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to job selection"
          className="absolute left-[24px] top-[48px] z-30 flex items-center gap-[6px] rounded-[4px] px-[8px] py-[6px] font-['Segoe_UI_Variable',sans-serif] text-[14px] font-semibold leading-[20px] text-[rgba(255,255,255,0.6)] outline-none transition-colors duration-150 hover:bg-[rgba(255,255,255,0.06)] hover:text-white focus-visible:ring-1 focus-visible:ring-white/30"
          style={{ fontVariationSettings: "'opsz' 10.5", fontFeatureSettings: "'fina', 'init'" }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back
        </button>
      )}

      {showSkip && onSkip && (
        <button
          type="button"
          onClick={onSkip}
          aria-label={JTBD_GO_TO_APP_LABEL}
          className="absolute right-[24px] top-[48px] z-30 flex items-center gap-[8px] rounded-[4px] p-[8px] font-['Segoe_UI_Variable',sans-serif] text-[16px] font-semibold leading-[20px] text-[rgba(255,255,255,0.7)] outline-none transition-colors duration-150 hover:bg-[rgba(255,255,255,0.06)] hover:text-white focus-visible:ring-1 focus-visible:ring-white/30"
          style={{ fontFeatureSettings: "'fina' 1, 'init' 1" }}
        >
          Skip
          <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
        </button>
      )}

      <div className="w-full max-w-[600px] text-center">
        <h1
          className="font-['Segoe_UI_Variable',sans-serif] text-[28px] font-semibold leading-[36px] text-white"
          style={{ fontVariationSettings: "'opsz' 24" }}
        >
          {title}
        </h1>
        <p
          className="mt-[8px] font-['Segoe_UI_Variable',sans-serif] text-[18px] leading-[24px] text-[rgba(255,255,255,0.7)]"
          style={{ fontFeatureSettings: "'fina' 1, 'init' 1" }}
        >
          {subtitle}
        </p>
      </div>

      <div className="grid w-full max-w-[531px] grid-cols-2 gap-[8px]">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSelect(opt.id)}
            className="group flex items-center gap-[16px] rounded-[16px] bg-[rgba(255,255,255,0.05)] px-[24px] py-[16px] text-left outline-none transition-colors duration-150 hover:bg-[rgba(255,255,255,0.09)] focus-visible:ring-1 focus-visible:ring-white/30"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-[24px]">
              <img
                src={JTBD_ICONS[opt.id]}
                alt=""
                className="h-[24px] w-[36px] object-contain mix-blend-luminosity grayscale transition-[filter] duration-150 group-hover:grayscale-0"
              />
              <span
                className="font-['Segoe_UI_Variable',sans-serif] text-[16px] font-semibold leading-[20px] text-white"
                style={{ fontFeatureSettings: "'fina' 1, 'init' 1" }}
              >
                {opt.label}
              </span>
            </div>
            <ChevronRight
              size={20}
              strokeWidth={1.5}
              className="shrink-0 text-white"
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
    </motion.div>
  );
}
