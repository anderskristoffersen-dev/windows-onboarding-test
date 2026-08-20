import summaryPlaceholderIconUrl from "../assets/summary-placeholder-icon.svg";
import vpnSubscriptionBadgeUrl from "../assets/vpn-subscription-badge.svg";

/** Placeholder copy/assets for the JTBD summary screen (Figma node 22737:28205).
 * Real per-JTBD content will replace this in a dedicated file later. */
export const SUMMARY_PLACEHOLDERS = {
  featureTitle: "<Feature>",
  featureBenefit: "<Benefit goes here>",
  icon: summaryPlaceholderIconUrl,
  plusBadge: vpnSubscriptionBadgeUrl,
  /** One free row + three Plus rows. */
  rowCount: 4,
} as const;
