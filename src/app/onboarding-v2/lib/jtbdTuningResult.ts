import type { JtbdId } from "./jtbdData";
// Per-feature decorative icons exported from Figma node 19586 (the upsell row
// illustrations). A few features without a dedicated illustration fall back to
// the existing Proton VPN "profile" glyphs used by the country browser.
import iconNetShield from "../assets/feature-netshield.svg";
import iconSecureCore from "../assets/feature-secure-core.svg";
import iconModerateNat from "../assets/feature-moderate-nat.svg";
import iconVpnAccelerator from "../assets/feature-vpn-accelerator.svg";
import iconPortForwarding from "../assets/feature-port-forwarding.svg";
import iconP2pServers from "../assets/feature-p2p-servers.svg";
import iconServers from "../assets/servers.svg";
import iconWorldwideCoverage from "../assets/worldwide-coverage.svg";
import iconStreaming from "../../../imports/profile-icons/profile-icon-streaming.svg";
import iconBusiness from "../../../imports/profile-icons/profile-icon-business.svg";

// The tuning-result keys are identical to the existing onboarding `JtbdId`
// union, so we alias rather than introduce a second source of truth.
export type JTBDKey = JtbdId;

export interface EnabledFeature {
  /** Plain-language outcome (left side, bold) */
  outcome: string;
  /** Internal settings key — used for merge/dedup and Phase-1 narration, not shown in the UI */
  settingsName: string;
  /** Internal applied value — used for merge conflict resolution, not shown in the UI */
  value: string;
}

export interface PaidFeature {
  /** Plain-language outcome (left side, muted) */
  outcome: string;
  /** Feature name shown on the right */
  featureName: string;
  /** Imported Figma decorative asset URL for this row */
  asset: string;
  /** Tooltip content for the (i) icon — shown on hover */
  tooltip?: string;
}

export interface JTBDTuningResult {
  jtbdKey: JTBDKey;
  /** Goes inside: Tuned for "___" */
  jtbdLabel: string;
  enabled: [EnabledFeature, EnabledFeature];
  paid: [PaidFeature, PaidFeature, PaidFeature];
  tip: string | null;
}

/** Shared Plus upsell row — appended as the third paid feature on every JTBD. */
export const PROFILES_UNLOCK_PAID: PaidFeature = {
  outcome: "Unlock profiles to reconfigure your VPN in a single click",
  featureName: "Profiles",
  asset: iconBusiness,
  tooltip: "Save custom VPN setups as profiles and switch between them with one tap.",
};

export const JTBD_TUNING_RESULT: Record<JTBDKey, JTBDTuningResult> = {
  privacy: {
    jtbdKey: "privacy",
    jtbdLabel: "Extra secure browsing",
    enabled: [
      {
        outcome: "If your connection drops you're still protected by kill switch",
        settingsName: "Kill Switch",
        value: "On",
      },
      {
        outcome: "Blocked other devices on your local network from reaching your device",
        settingsName: "LAN setting",
        value: "Blocked",
      },
    ],
    paid: [
      {
        outcome: "Block ads, trackers, and malware before they reach you",
        featureName: "NetShield",
        asset: iconNetShield,
        tooltip: "Blocks ads, trackers, and malware at the network level.",
      },
      {
        outcome: "Route through high-security servers in safe jurisdictions",
        featureName: "Secure Core",
        asset: iconSecureCore,
        tooltip: "Routes your traffic through hardened servers in privacy-friendly countries first.",
      },
      PROFILES_UNLOCK_PAID,
    ],
    tip: null,
  },

  gaming: {
    jtbdKey: "gaming",
    jtbdLabel: "Gaming",
    enabled: [
      {
        outcome: "Hide your real IP from other players",
        settingsName: "Hidden IP",
        value: "On",
      },
      {
        outcome: "Play on WiFi that blocks games",
        settingsName: "Smart Protocol",
        value: "Auto",
      },
    ],
    paid: [
      {
        outcome: "Better matchmaking and fewer peer-connection problems",
        featureName: "Moderate NAT",
        asset: iconModerateNat,
        tooltip: "Eases NAT restrictions for better matchmaking and fewer connection issues.",
      },
      {
        outcome: "Reach games and lobbies in other regions",
        featureName: "148 countries",
        asset: iconWorldwideCoverage,
        tooltip: "Connect to game servers and lobbies across 148 countries.",
      },
      PROFILES_UNLOCK_PAID,
    ],
    tip: "A VPN will not lower your ping below your normal connection. With more locations on Plus, you can pick a server that keeps the difference small.",
  },

  bypass: {
    jtbdKey: "bypass",
    jtbdLabel: "Bypassing restrictions",
    enabled: [
      {
        outcome: "Connected to virtual location",
        settingsName: "Virtual location",
        value: "Connected",
      },
      {
        outcome: "Enabled Stealth protocol to bypass censorship",
        settingsName: "Stealth protocol",
        value: "On",
      },
    ],
    paid: [
      {
        outcome: "Faster, less crowded servers",
        featureName: "10Gbps",
        asset: iconServers,
        tooltip: "Connect through high-speed servers with less congestion.",
      },
      {
        outcome: "Unlock all 148 countries",
        featureName: "Plus servers",
        asset: iconWorldwideCoverage,
        tooltip: "Connect through servers across 148 countries to reach blocked content.",
      },
      PROFILES_UNLOCK_PAID,
    ],
    tip: "Switch to Stealth protocol manually if Smart Protocol does not detect the block.",
  },

  travel: {
    jtbdKey: "travel",
    jtbdLabel: "Private browsing",
    enabled: [
      {
        outcome: "An encrypted connection makes it harder to track you",
        settingsName: "Encrypted connection",
        value: "On",
      },
      {
        outcome: "Block local WiFi devices for safer public networks",
        settingsName: "LAN setting",
        value: "Off",
      },
    ],
    paid: [
      {
        outcome: "Block ads, trackers, and malware",
        featureName: "NetShield",
        asset: iconNetShield,
        tooltip: "Blocks ads, trackers, and malware at the network level.",
      },
      {
        outcome: "Server speeds up to 10 Gbps",
        featureName: "Plus servers",
        asset: iconVpnAccelerator,
        tooltip: "Connect through high-speed Plus servers for faster browsing.",
      },
      PROFILES_UNLOCK_PAID,
    ],
    tip: "Proton VPN is compatible with hotels, airports, and café captive portals.",
  },

  streaming: {
    jtbdKey: "streaming",
    jtbdLabel: "Streaming",
    enabled: [
      {
        outcome: "Watch privately from the fastest free country",
        settingsName: "Default country",
        value: "Fastest free",
      },
      {
        outcome: "Protect one device at a time",
        settingsName: "Device support",
        value: "1 device",
      },
    ],
    paid: [
      {
        outcome: "Unlock all 148 countries",
        featureName: "Streaming servers",
        asset: iconStreaming,
        tooltip: "Servers optimized for accessing streaming libraries in other countries.",
      },
      {
        outcome: "Boost connection speeds up to 400%",
        featureName: "VPN Accelerator",
        asset: iconVpnAccelerator,
        tooltip: "Boosts connection speeds for smoother streaming and live video.",
      },
      PROFILES_UNLOCK_PAID,
    ],
    tip: "Connect first, then open the app or site you want to watch.",
  },

  downloading: {
    jtbdKey: "downloading",
    jtbdLabel: "Downloading",
    enabled: [
      {
        outcome: "Download privately with an encrypted connection",
        settingsName: "Encrypted connection",
        value: "On",
      },
      {
        outcome: "Faster downloads with no throttling",
        settingsName: "No throttling",
        value: "On",
      },
    ],
    paid: [
      {
        outcome: "Torrenting and file-sharing, up to 10x faster",
        featureName: "Port Forwarding",
        asset: iconPortForwarding,
        tooltip: "Opens ports for faster torrenting and file-sharing.",
      },
      {
        outcome: "Servers built and auto-picked for file-sharing",
        featureName: "P2P servers",
        asset: iconP2pServers,
        tooltip: "Servers tuned and auto-selected for file-sharing traffic.",
      },
      PROFILES_UNLOCK_PAID,
    ],
    tip: "For torrenting and file-sharing, connect to a P2P server first - that is part of Plus.",
  },
};

/** Editorial priority for Multiple-mode's capped/ranked FREE settings list
 * (lower number = higher priority) — confirmed at checkpoint. Protection-
 * critical settings (Kill Switch, Smart Protocol, Stealth protocol,
 * Alternative Routing) rank highest; the core encryption/security settings
 * next; niceties (WireGuard Kernel, the informational "Device support" row)
 * rank lowest. Covers every unique `settingsName` across all 6 JTBDs (10
 * total). See `lib/jtbdMerge.ts` → `rankFreeSettings`, and
 * `tuned-result/timing.ts` → `freeRowCap` for the display cap this feeds. */
export const SETTINGS_RANK: Record<string, number> = {
  "Kill Switch": 1,
  "Smart Protocol": 2,
  "Stealth protocol": 3,
  "Alternative Routing": 4,
  "Encrypted connection": 5,
  "Virtual location": 6,
  "NAT type": 7,
  "Hidden IP": 8,
  "LAN setting": 9,
  "Default country": 10,
  "No throttling": 11,
  "WireGuard Kernel": 12,
  "Device support": 13,
};

/** Editorial priority for Multiple-mode's capped/ranked PAID (VPN Plus)
 * features list (lower number = higher pitch value) — confirmed at
 * checkpoint. Covers every unique `featureName` across all 6 JTBDs (12
 * total). See `lib/jtbdMerge.ts` → `rankPaidFeatures`, and
 * `tuned-result/timing.ts` → `paidFeatureCap` for the display cap this
 * feeds. */
export const FEATURES_RANK: Record<string, number> = {
  NetShield: 1,
  "Secure Core": 2,
  "Streaming servers": 3,
  "VPN Accelerator": 4,
  "Plus servers": 5,
  "P2P servers": 6,
  "Port Forwarding": 7,
  "Moderate NAT": 8,
  "10Gbps": 9,
  "148 countries": 10,
  Profiles: 11,
};
