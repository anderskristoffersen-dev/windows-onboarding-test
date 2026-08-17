import { motion, type Variants } from "motion/react";
import type { EnabledFeature } from "../lib/jtbdTuningResult";
import checkmarkUrl from "../assets/checkmark-circle-filled.svg";

const rowVariants: Variants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

// Green checkmark scale-pop (0 → overshoot → 1) once the row has settled,
// reinforcing "this setting was just applied".
const checkVariants: Variants = {
  hidden: { scale: 0 },
  show: { scale: 1, transition: { delay: 0.2, type: "spring", stiffness: 500, damping: 14 } },
};

export type FeatureRowLayout = "row" | "stacked" | "card";

interface EnabledFeatureRowProps {
  feature: EnabledFeature;
  /** Container arrangement, backward-compatible: `"row"` (default) is the
   * original full-width horizontal row. `"stacked"` is a narrower column
   * adaptation used by "Split by Status". `"card"` is a vertical card face
   * used by "Card Grid". Existing call sites omit this prop and are untouched. */
  layout?: FeatureRowLayout;
}

export default function EnabledFeatureRow({ feature, layout = "row" }: EnabledFeatureRowProps) {
  const textSizeClass =
    layout === "row"
      ? "text-[14px] leading-[20px]"
      : "text-[13px] leading-[18px]";
  const iconSizeClass = layout === "row" ? "size-[20px]" : "size-[18px]";

  if (layout === "card") {
    return (
      <div className="relative flex h-full flex-col rounded-[12px] bg-[rgba(255,255,255,0.05)] p-[14px]">
        <motion.img variants={checkVariants} src={checkmarkUrl} alt="" className="size-[20px] shrink-0" />
        <p
          className={`mt-[10px] line-clamp-4 flex-1 font-['Segoe_UI_Variable',sans-serif] ${textSizeClass} font-semibold text-white`}
          style={{ fontFeatureSettings: '"fina" 1, "init" 1' }}
        >
          {feature.outcome}
        </p>
      </div>
    );
  }

  return (
    <motion.div
      variants={layout === "row" ? rowVariants : undefined}
      className={`flex w-full items-center gap-[8px] rounded-[8px] bg-[rgba(255,255,255,0.05)] ${
        layout === "row" ? "max-w-[800px] px-[16px] py-[12px]" : "px-[14px] py-[10px]"
      }`}
    >
      <motion.img variants={checkVariants} src={checkmarkUrl} alt="" className={`${iconSizeClass} shrink-0`} />
      <span
        className={`min-w-0 flex-1 font-['Segoe_UI_Variable',sans-serif] ${textSizeClass} font-semibold text-white`}
        style={{ fontFeatureSettings: '"fina" 1, "init" 1' }}
      >
        {feature.outcome}
      </span>
    </motion.div>
  );
}
