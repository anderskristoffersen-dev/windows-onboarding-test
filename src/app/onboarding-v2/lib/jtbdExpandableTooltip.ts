import type { JtbdId } from "./jtbdData";
import { JTBD_CREATED_PROFILE } from "./jtbdProfileMapping";
import iconNetShield from "../assets/feature-netshield.svg";
import iconVpnAccelerator from "../assets/feature-vpn-accelerator.svg";
import iconSecureCore from "../assets/feature-secure-core.svg";
import iconProtocol from "../assets/tooltip-protocol.svg";
import iconSplitTunneling from "../assets/tooltip-split-tunneling.svg";
import iconNetworkWarning from "../assets/feature-network-warning.svg";
import iconModerateNat from "../assets/feature-moderate-nat.svg";
import iconP2pServers from "../assets/feature-p2p-servers.svg";
import iconServerBreadth from "../assets/feature-server-breadth.svg";

export interface ProfileTooltipSetting {
  icon: string;
  name: string;
  value: string;
  active: boolean;
  description: string;
}

export interface ProfileTooltipContent {
  title: string;
  subtitle: string;
  settings: ProfileTooltipSetting[];
}

/** Streaming tooltip — exact Figma node 22619:59904. */
const STREAMING_TOOLTIP_SETTINGS: ProfileTooltipSetting[] = [
  {
    icon: iconNetShield,
    name: "NetShield",
    value: "On",
    active: true,
    description: "Blocks ads, trackers and malware to keep you secure and speed up your browsing.",
  },
  {
    icon: iconProtocol,
    name: "Protocol",
    value: "Wireguard",
    active: true,
    description: "Prioritizes speed and performance",
  },
  {
    icon: iconSplitTunneling,
    name: "Split tunneling",
    value: "Off",
    active: false,
    description: "Can be configured for specific apps or IPs",
  },
];

const TOOLTIP_SETTINGS: Record<JtbdId, ProfileTooltipSetting[]> = {
  travel: [
    {
      icon: iconVpnAccelerator,
      name: "VPN Accelerator",
      value: "On",
      active: true,
      description: "Boosts connection speed over long distances.",
    },
    {
      icon: iconProtocol,
      name: "Protocol",
      value: "Smart",
      active: true,
      description: "Automatically picks the best protocol for your network.",
    },
    {
      icon: iconSplitTunneling,
      name: "Split tunneling",
      value: "Off",
      active: false,
      description: "Can be configured for specific apps or IPs",
    },
  ],
  privacy: [
    {
      icon: iconSecureCore,
      name: "Secure Core",
      value: "On",
      active: true,
      description: "Routes traffic through hardened servers in privacy-friendly countries.",
    },
    {
      icon: iconNetworkWarning,
      name: "Kill Switch",
      value: "On",
      active: true,
      description: "Instantly blocks internet access if the VPN connection drops.",
    },
    {
      icon: iconSplitTunneling,
      name: "Split tunneling",
      value: "Off",
      active: false,
      description: "Can be configured for specific apps or IPs",
    },
  ],
  streaming: STREAMING_TOOLTIP_SETTINGS,
  bypass: [
    {
      icon: iconProtocol,
      name: "Smart Protocol",
      value: "Auto",
      active: true,
      description: "Automatically selects the connection protocol that works on your network.",
    },
    {
      icon: iconServerBreadth,
      name: "Alternative Routing",
      value: "On",
      active: true,
      description: "Reaches Proton through alternate paths when DNS or normal IPs are blocked.",
    },
    {
      icon: iconSplitTunneling,
      name: "Split tunneling",
      value: "Off",
      active: false,
      description: "Can be configured for specific apps or IPs",
    },
  ],
  downloading: [
    {
      icon: iconP2pServers,
      name: "P2P",
      value: "On",
      active: true,
      description: "Routes torrent traffic through VPN-friendly servers.",
    },
    {
      icon: iconNetworkWarning,
      name: "Kill Switch",
      value: "On",
      active: true,
      description: "Keeps your real IP hidden if the connection drops.",
    },
    {
      icon: iconSplitTunneling,
      name: "Split tunneling",
      value: "Off",
      active: false,
      description: "Can be configured for specific apps or IPs",
    },
  ],
  gaming: [
    {
      icon: iconModerateNat,
      name: "Moderate NAT",
      value: "On",
      active: true,
      description: "Eases NAT restrictions for better matchmaking.",
    },
    {
      icon: iconNetworkWarning,
      name: "Kill Switch",
      value: "On",
      active: true,
      description: "Keeps your real IP hidden mid-match if the VPN drops.",
    },
    {
      icon: iconSplitTunneling,
      name: "Split tunneling",
      value: "Off",
      active: false,
      description: "Can be configured for specific apps or IPs",
    },
  ],
};

function streamingTitle(country: string): string {
  if (country === "United States") return "Streaming US";
  return `Streaming ${country}`;
}

/** Build tooltip header + settings for a JTBD, optionally overriding country subtitle. */
export function getProfileTooltipContent(jtbd: JtbdId, country?: string): ProfileTooltipContent {
  const profile = JTBD_CREATED_PROFILE[jtbd];
  let title = profile.title;
  let subtitle = profile.subtitle;

  if (jtbd === "streaming" && country) {
    title = streamingTitle(country);
    subtitle = country;
  } else if (jtbd === "gaming" && country) {
    title = profile.title;
    subtitle = country;
  }

  return {
    title,
    subtitle,
    settings: TOOLTIP_SETTINGS[jtbd],
  };
}

export function getProfileTooltipIcon(jtbd: JtbdId): string {
  return JTBD_CREATED_PROFILE[jtbd].icon;
}
