import type { LucideIcon } from "lucide-react";
import { Clock, Download, Globe, KeyRound, MapPin, Search } from "lucide-react";

export interface ExposureChipDef {
  id: string;
  label: string;
  tooltip: string;
  /** Shown on hover in the protected state — how this data point changes with VPN. */
  protectedTooltip: string;
  icon: LucideIcon;
  /** Clockwise degrees from 12 o'clock. */
  angleDeg: number;
  /** Distance from the map pin (px). */
  radiusPx: number;
}

/** Default ring radius for chips on the sides. */
export const CHIP_RING_RADIUS_PX = 140;

/** Tighter radius for the top (12 o'clock) and bottom (6 o'clock) chips. */
export const CHIP_RING_RADIUS_POLE_PX = 120;

/** Six exposure chips around the map pin. Side pairs sit closer than even 60° spacing
 *  so each flank reads as one group within the top/bottom semicircles. */
export const EXPOSURE_CHIPS: ExposureChipDef[] = [
  {
    id: "online",
    label: "When you're online",
    tooltip:
      "Your online activity patterns can reveal when you're home, at work, or away — information that can be used to track your routines.",
    protectedTooltip:
      "Your activity patterns now appear to come from the VPN server, not your real schedule — making it harder to infer when you're home or away.",
    icon: Clock,
    angleDeg: 0,
    radiusPx: CHIP_RING_RADIUS_POLE_PX,
  },
  {
    id: "location",
    label: "Your location",
    tooltip:
      "Your location data can be used to restrict access to content, enforce regional rules, or determine what you're allowed to see online.",
    protectedTooltip:
      "Websites and services now see the VPN server's location instead of where you actually are.",
    icon: MapPin,
    angleDeg: 68,
    radiusPx: CHIP_RING_RADIUS_PX,
  },
  {
    id: "ip",
    label: "Your IP address",
    tooltip:
      "Your IP address identifies your device and approximate location, linking all your online activity back to you.",
    protectedTooltip:
      "Your real IP address is hidden — trackers and sites see the VPN server's address, not yours.",
    icon: KeyRound,
    angleDeg: 112,
    radiusPx: CHIP_RING_RADIUS_PX,
  },
  {
    id: "searches",
    label: "Your online searches",
    tooltip:
      "Search queries are often stored and can reveal personal interests, health concerns, and private questions.",
    protectedTooltip:
      "Your search traffic is encrypted through the VPN, so your provider can't see what you're looking up.",
    icon: Search,
    angleDeg: 180,
    radiusPx: CHIP_RING_RADIUS_POLE_PX,
  },
  {
    id: "sites",
    label: "The sites you visit",
    tooltip:
      "Every website you visit can be logged by your provider, creating a detailed record of your browsing history.",
    protectedTooltip:
      "Your ISP only sees an encrypted connection to the VPN — not the individual websites you visit.",
    icon: Globe,
    angleDeg: 248,
    radiusPx: CHIP_RING_RADIUS_PX,
  },
  {
    id: "downloads",
    label: "Your downloads",
    tooltip:
      "Download history can expose your interests, habits, and the files you access — data your provider may log or share.",
    protectedTooltip:
      "Your downloads travel through an encrypted tunnel, so your provider can't log what you're fetching.",
    icon: Download,
    angleDeg: 292,
    radiusPx: CHIP_RING_RADIUS_PX,
  },
];

/** Position on the ring — clockwise from 12 o'clock, chips stay upright. */
export function chipRingPosition(chip: ExposureChipDef): { x: number; y: number } {
  const a = (chip.angleDeg * Math.PI) / 180;
  return {
    x: Math.sin(a) * chip.radiusPx,
    y: -Math.cos(a) * chip.radiusPx,
  };
}

/** Largest extent from centre — sizes the positioning container. */
export function chipRingContainerSize(): number {
  const maxRadius = Math.max(...EXPOSURE_CHIPS.map((c) => c.radiusPx));
  return maxRadius * 2 + 200;
}
