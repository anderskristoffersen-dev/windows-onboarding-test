import type { JtbdId } from "./jtbdData";

export type ExpandableLineType = "profile" | "feature" | "country" | "tip";

export interface ExpandableProfileLine {
  type: "profile";
  text: string;
  showInfo?: boolean;
}

export interface ExpandableFeatureLine {
  type: "feature";
  text: string;
}

export interface ExpandableCountryLine {
  type: "country";
  prefix: string;
}

export interface ExpandableTipLine {
  type: "tip";
  text: string;
}

export type ExpandableLine =
  | ExpandableProfileLine
  | ExpandableFeatureLine
  | ExpandableCountryLine
  | ExpandableTipLine;

export interface ExpandableJtbdOption {
  id: JtbdId;
  label: string;
  lines: ExpandableLine[];
}

/** Picker copy for the expandable-list layout — Figma node 22619:7619. */
export const EXPANDABLE_PICKER_COPY = {
  title: "What brings you here?",
  subtitle: "Choose what you want to use VPN for, and we'll get you set up.",
} as const;

/** Six JTBD rows with Figma labels and expanded preview lines (node 22619:8550). */
export const EXPANDABLE_JTBD_OPTIONS: ExpandableJtbdOption[] = [
  {
    id: "travel",
    label: "General browsing",
    lines: [
      { type: "profile", text: "Creating profile ‘Browsing’", showInfo: true },
      { type: "feature", text: "VPN accellerator enabled" },
      { type: "tip", text: "Set up auto-connect to ensure you’re always protected" },
    ],
  },
  {
    id: "privacy",
    label: "Extra secure browsing",
    lines: [
      { type: "profile", text: "Creating profile ‘Max security’", showInfo: true },
      {
        type: "feature",
        text: "Secure Core adds another layer of protection but is slower than a normal connection",
      },
      { type: "tip", text: "Enabling kill switch protects you if your connection ever drops" },
    ],
  },
  {
    id: "streaming",
    label: "Streaming",
    lines: [
      { type: "profile", text: "Creating profile ‘Streaming’", showInfo: true },
      { type: "country", prefix: "Stream from" },
      {
        type: "tip",
        text: "Split Tunnelling let’s you include just one app or browser, meaning you can route some of your traffic through a different country.",
      },
      {
        type: "tip",
        text: "Connect and Go can automatically open a URL when you connect to this profile.",
      },
    ],
  },
  {
    id: "bypass",
    label: "Bypass restrictions",
    lines: [
      { type: "profile", text: "Creating profile ‘Anti-censorship’", showInfo: true },
      {
        type: "feature",
        text: "Connects to the fastest available country excluding your current location",
      },
      { type: "tip", text: "Enabling kill switch protects you if your connection ever drops" },
    ],
  },
  {
    id: "downloading",
    label: "Downloading",
    lines: [
      { type: "profile", text: "Creating the profile ‘P2P’", showInfo: true },
      {
        type: "tip",
        text: "Try using Split Tunnelling to route only your torrent client through the VPN",
      },
      {
        type: "tip",
        text: "Torrent-friendly countries include the US, Netherlands, Japan, and Canada",
      },
    ],
  },
  {
    id: "gaming",
    label: "Gaming",
    lines: [
      { type: "profile", text: "Creating the profile ‘Gaming’", showInfo: true },
      { type: "country", prefix: "Connects to" },
      {
        type: "tip",
        text: "NAT type 2 is better for online gaming, but not as secure as Type 3",
      },
      {
        type: "tip",
        text: "Consider using Split Tunnelling to only include your gaming app(s)",
      },
    ],
  },
];

export const EXPANDABLE_COUNTRY_JTBDS: JtbdId[] = ["streaming", "gaming"];

export const EXPANDABLE_DEFAULT_COUNTRY = "United States";
