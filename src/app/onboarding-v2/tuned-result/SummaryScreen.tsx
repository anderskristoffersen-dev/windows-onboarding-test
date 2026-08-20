import type { ReactNode } from "react";
import { motion } from "motion/react";
import Fastest from "../../../imports/Fastest";
import { useReducedMotion } from "../versions/lib/useReducedMotion";
import type { JTBDKey } from "../lib/jtbdTuningResult";
import { TUNED_RESULT_COPY } from "./copy";
import { getJtbdSummaryCopy, type SummaryFeature, type SummaryPlan } from "./summaryCopy";
import { SUMMARY_PLACEHOLDERS } from "./summaryPlaceholders";
import vpnSubscriptionBadgeUrl from "../assets/vpn-subscription-badge.svg";

/** Per-item cascade — 80ms stagger, top to bottom. */
const STAGGER_MS = 80;
const ENTER_DURATION = 0.45;
const BASE_DELAY_MS = 60;
const EASE = [0.22, 1, 0.36, 1] as const;

/** Cascade order: title → free row → Plus header → 3 paid rows → buttons. */
const CASCADE = {
  title: 0,
  freeRow: 1,
  plusHeader: 2,
  paidStart: 3,
  buttons: 6,
} as const;

interface SummaryScreenProps {
  jtbdKey: JTBDKey;
  userPlan?: SummaryPlan;
  onGetVpnPlus?: () => void;
  onContinueFree?: () => void;
  /** Plus plan (stage 3) — single primary CTA. */
  onStartUsingVpnPlus?: () => void;
  onBack?: () => void;
}

function cascadeDelay(index: number): number {
  return (BASE_DELAY_MS + index * STAGGER_MS) / 1000;
}

function CascadeItem({
  index,
  reduced,
  className,
  children,
}: {
  index: number;
  reduced: boolean;
  className?: string;
  children: ReactNode;
}) {
  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: ENTER_DURATION,
        delay: cascadeDelay(index),
        ease: EASE,
      }}
    >
      {children}
    </motion.div>
  );
}

function FeatureRow({ feature, trailing }: { feature: SummaryFeature; trailing?: ReactNode }) {
  return (
    <div className="flex w-full items-center gap-[16px]">
      <div className="relative size-[40px] shrink-0">
        <img src={feature.icon} alt="" className="absolute inset-[6.25%] block size-[87.5%] object-contain" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <p
          className="font-['Segoe_UI_Variable',sans-serif] text-[14px] leading-[20px] text-white"
          style={{ fontFeatureSettings: '"rclt" 0' }}
        >
          {feature.name}
        </p>
        <p className="font-['Segoe_UI_Variable',sans-serif] text-[12px] leading-[16px] text-[rgba(255,255,255,0.7)]">
          {feature.description}
        </p>
      </div>
      {trailing}
    </div>
  );
}

function FastestFreeServerBadge() {
  return (
    <div className="flex shrink-0 flex-col self-stretch pt-[4px]">
      <div className="rounded-[4px] bg-[rgba(255,255,255,0.05)] px-[8px] py-[6px]">
        <div className="flex items-center gap-[8px]">
          <div className="relative h-[16px] w-[24px] shrink-0">
            <Fastest variant="free-server" />
          </div>
          <span
            className="whitespace-nowrap font-['Segoe_UI_Variable',sans-serif] text-[14px] leading-[20px] text-white"
            style={{ fontFeatureSettings: '"rclt" 0' }}
          >
            Fastest free server
          </span>
        </div>
      </div>
    </div>
  );
}

function VpnPlusBadge() {
  return (
    <img src={vpnSubscriptionBadgeUrl} alt="Proton VPN Plus" className="h-[16px] w-auto shrink-0" />
  );
}

function IncludedLabel({ label }: { label: string }) {
  return (
    <span
      className="shrink-0 whitespace-nowrap font-['Segoe_UI_Variable',sans-serif] text-[14px] leading-[20px] text-[rgba(255,255,255,0.7)]"
      style={{ fontFeatureSettings: '"rclt" 0' }}
    >
      {label}
    </span>
  );
}

/** Figma summary layout (node 22737:28205) — one free tune row, Plus upsell
 * section, and dual CTAs. Seven groups cascade in with a short stagger. */
export default function SummaryScreen({
  jtbdKey,
  userPlan = "free",
  onGetVpnPlus,
  onContinueFree,
  onStartUsingVpnPlus,
  onBack,
}: SummaryScreenProps) {
  const reduced = useReducedMotion();
  const copy = getJtbdSummaryCopy(jtbdKey, userPlan);
  const isPlus = userPlan === "plus";
  const rowClass = "w-full max-w-[600px]";

  const title = copy?.title ?? `Set up for ${jtbdKey}`;
  const freeFeature: SummaryFeature = copy?.freeFeature ?? {
    icon: SUMMARY_PLACEHOLDERS.icon,
    name: SUMMARY_PLACEHOLDERS.featureTitle,
    description: SUMMARY_PLACEHOLDERS.featureBenefit,
  };
  const plusSectionTitle = copy?.plusSectionTitle ?? TUNED_RESULT_COPY.plusHeader;
  const plusFeatures = copy?.plusFeatures ?? [
    { icon: SUMMARY_PLACEHOLDERS.icon, name: SUMMARY_PLACEHOLDERS.featureTitle, description: SUMMARY_PLACEHOLDERS.featureBenefit },
    { icon: SUMMARY_PLACEHOLDERS.icon, name: SUMMARY_PLACEHOLDERS.featureTitle, description: SUMMARY_PLACEHOLDERS.featureBenefit },
    { icon: SUMMARY_PLACEHOLDERS.icon, name: SUMMARY_PLACEHOLDERS.featureTitle, description: SUMMARY_PLACEHOLDERS.featureBenefit },
  ];
  const plusIncludedLabels = copy?.plusIncludedLabels;
  const defaultPlusLabel = "Included with your plan";

  const plusRowTrailing = (index: number) =>
    isPlus ? (
      <IncludedLabel label={plusIncludedLabels?.[index] ?? defaultPlusLabel} />
    ) : (
      <VpnPlusBadge />
    );

  return (
    <div className="absolute inset-0 @container">
      {!isPlus && onBack && (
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
      )}

      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-[40px]">
        <CascadeItem index={CASCADE.title} reduced={reduced} className={`${rowClass} mb-[48px] text-center`}>
          <h1
            className="font-['Segoe_UI_Variable',sans-serif] text-[28px] font-semibold leading-[36px] text-white"
            style={{ fontVariationSettings: "'opsz' 24" }}
          >
            {title}
          </h1>
        </CascadeItem>

        <CascadeItem index={CASCADE.freeRow} reduced={reduced} className={rowClass}>
          <FeatureRow
            feature={freeFeature}
            trailing={!isPlus ? <FastestFreeServerBadge /> : undefined}
          />
        </CascadeItem>

        <CascadeItem index={CASCADE.plusHeader} reduced={reduced} className={`${rowClass} mt-[16px] pt-[16px]`}>
          <p
            className="font-['Segoe_UI_Variable',sans-serif] text-[16px] font-semibold leading-[20px] text-white"
            style={{ fontFeatureSettings: "'fina' 1, 'init' 1" }}
          >
            {plusSectionTitle}
          </p>
        </CascadeItem>

        {plusFeatures.map((feature, i) => (
          <CascadeItem key={feature.name} index={CASCADE.paidStart + i} reduced={reduced} className={`${rowClass} mt-[16px]`}>
            <FeatureRow feature={feature} trailing={plusRowTrailing(i)} />
          </CascadeItem>
        ))}

        <CascadeItem index={CASCADE.buttons} reduced={reduced} className="mt-[48px] flex items-start gap-[16px]">
          {isPlus ? (
            <button
              type="button"
              onClick={onStartUsingVpnPlus}
              className="flex w-[250px] items-center justify-center rounded-[4px] bg-[#6d4aff] px-[24px] pb-[12px] pt-[10px] font-['Segoe_UI_Variable',sans-serif] text-[16px] font-semibold leading-[20px] text-white transition-all duration-150 hover:bg-[#7c5cff] active:scale-[0.97]"
              style={{ fontFeatureSettings: "'fina' 1, 'init' 1" }}
            >
              {TUNED_RESULT_COPY.startUsingVpnPlus}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onContinueFree}
                className="flex w-[250px] items-center justify-center rounded-[4px] border border-[rgba(255,255,255,0.1)] bg-[#4a4658] px-[24px] pb-[12px] pt-[10px] font-['Segoe_UI_Variable',sans-serif] text-[16px] font-semibold leading-[20px] text-white transition-colors duration-150 hover:bg-[#565260] active:scale-[0.98]"
                style={{ fontFeatureSettings: "'fina' 1, 'init' 1" }}
              >
                {TUNED_RESULT_COPY.continueWithFree}
              </button>
              <button
                type="button"
                onClick={onGetVpnPlus}
                className="flex w-[250px] items-center justify-center rounded-[4px] bg-[#6d4aff] px-[24px] pb-[12px] pt-[10px] font-['Segoe_UI_Variable',sans-serif] text-[16px] font-semibold leading-[20px] text-white transition-all duration-150 hover:bg-[#7c5cff] active:scale-[0.97]"
                style={{ fontFeatureSettings: "'fina' 1, 'init' 1" }}
              >
                {TUNED_RESULT_COPY.getVpnPlus}
              </button>
            </>
          )}
        </CascadeItem>
      </div>
    </div>
  );
}
