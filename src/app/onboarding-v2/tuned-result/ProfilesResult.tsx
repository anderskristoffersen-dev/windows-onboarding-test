import { motion } from "motion/react";
import { TUNED_RESULT_COPY } from "./copy";
import ProfilesLayout from "./layouts/ProfilesLayout";
import { buildCreatedProfiles, profilesCreatedTitle } from "../lib/jtbdProfileMapping";
import type { JtbdId } from "../lib/jtbdData";

interface ProfilesResultProps {
  selectedJtbds: JtbdId[];
  onContinue: () => void;
  onBack: () => void;
}

/** Profiles layout result — no loading intro; shows created profile rows immediately. */
export default function ProfilesResult({ selectedJtbds, onContinue, onBack }: ProfilesResultProps) {
  const profiles = buildCreatedProfiles(selectedJtbds);
  const count = profiles.length;

  return (
    <div className="absolute inset-0 @container">
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        onClick={onBack}
        aria-label="Back to job selection"
        className="absolute left-[20px] top-[52px] z-20 flex items-center gap-[6px] rounded-[4px] px-[8px] py-[6px] font-['Segoe_UI_Variable',sans-serif] text-[14px] font-semibold leading-[20px] text-[rgba(255,255,255,0.6)] outline-none transition-colors duration-150 hover:bg-[rgba(255,255,255,0.06)] hover:text-white focus-visible:ring-1 focus-visible:ring-white/30"
        style={{ fontVariationSettings: "'opsz' 11" }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back
      </motion.button>

      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center overflow-y-auto px-[40px] py-[54px]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="flex w-full flex-col items-center gap-[30px]"
        >
          <h1
            className="text-center font-['Segoe_UI_Variable',sans-serif] text-[28px] font-semibold leading-[36px] text-white"
            style={{ fontVariationSettings: "'opsz' 24" }}
          >
            {profilesCreatedTitle(count)}
          </h1>

          <ProfilesLayout profiles={profiles} />

          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.15 }}
            onClick={onContinue}
            className="flex w-[240px] shrink-0 items-center justify-center whitespace-nowrap rounded-[4px] bg-[#6d4aff] px-[24px] pb-[12px] pt-[10px] font-['Segoe_UI_Variable',sans-serif] text-[16px] font-semibold leading-[20px] text-white transition-all duration-150 hover:bg-[#7c5cff] active:scale-[0.97]"
            style={{ fontVariationSettings: "'opsz' 12" }}
          >
            {TUNED_RESULT_COPY.continue}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
