import type { JtbdId } from "../lib/jtbdData";
import iconStreamingDesktop from "../assets/feature-streaming-desktop.svg";
import iconWorldwideCoverage from "../assets/feature-worldwide-coverage.svg";
import iconNetShield from "../assets/feature-netshield.svg";
import iconVpnAccelerator from "../assets/feature-vpn-accelerator.svg";

export type SummaryPlan = "free" | "plus";

/** One summary row — icon, feature name, benefit/description. */
export interface SummaryFeature {
  icon: string;
  name: string;
  description: string;
}

/** Per-JTBD summary screen copy for stage 2b (`SummaryScreen`).
 * Keyed by JTBD (from stage 2a selection) and session plan. */
export interface JtbdSummaryContent {
  title: string;
  freeFeature: SummaryFeature;
  plusSectionTitle: string;
  plusFeatures: readonly [SummaryFeature, SummaryFeature, SummaryFeature];
  /** Right-side labels on Plus rows when `plan === "plus"` (one per `plusFeatures` entry). */
  plusIncludedLabels?: readonly [string, string, string];
}

/** Edit copy here — one block per JTBD × plan. */
export const JTBD_SUMMARY_COPY: Partial<Record<JtbdId, Partial<Record<SummaryPlan, JtbdSummaryContent>>>> = {
  streaming: {
    free: {
      title: "Set up for streaming",
      freeFeature: {
        icon: iconStreamingDesktop,
        name: "Encrypted your connection",
        description: "You can browse and watch privately",
      },
      plusSectionTitle: "Get more with VPN Plus",
      plusFeatures: [
        {
          icon: iconWorldwideCoverage,
          name: "Stream from any country",
          description: "Choose freely from our 148 countries to access your favorite content",
        },
        {
          icon: iconNetShield,
          name: "NetShield ad-blocker",
          description: "Blocks ads, trackers, and malware to protect you online",
        },
        {
          icon: iconVpnAccelerator,
          name: "Faster, less crowded servers",
          description:
            "Get servers speeds up to 10 Gbps and unlock VPN Accelerator for up to 400% speed.",
        },
      ],
    },
    plus: {
      title: "Set up for streaming",
      freeFeature: {
        icon: iconStreamingDesktop,
        name: "Connected to streaming profile",
        description: "With VPN settings optimized for streaming.",
      },
      plusSectionTitle: "Included with VPN Plus",
      plusFeatures: [
        {
          icon: iconWorldwideCoverage,
          name: "Stream from any country",
          description: "Access your favorite content from anywhere",
        },
        {
          icon: iconNetShield,
          name: "NetShield ad-blocker",
          description: "Blocks ads, trackers, and malware to protect you online",
        },
        {
          icon: iconVpnAccelerator,
          name: "Stream in 4k without throttling",
          description:
            "Enjoy faster, less crowded servers with speeds up to 10 Gbps.",
        },
      ],
      plusIncludedLabels: ["148 countries", "On", "Plus servers"],
    },
  },
};

export function getJtbdSummaryCopy(jtbd: JtbdId, plan: SummaryPlan): JtbdSummaryContent | undefined {
  return JTBD_SUMMARY_COPY[jtbd]?.[plan] ?? JTBD_SUMMARY_COPY[jtbd]?.free;
}
