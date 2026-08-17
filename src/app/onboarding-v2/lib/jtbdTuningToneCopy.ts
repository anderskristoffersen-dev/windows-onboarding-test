import type { JtbdId } from "./jtbdData";
import type { ToneOfVoice } from "./toneOfVoice";
import { JTBD_TUNING_RESULT, PROFILES_UNLOCK_PAID } from "./jtbdTuningResult";

const profilesPaid = PROFILES_UNLOCK_PAID.outcome;

/** Per-JTBD, tone-voiced outcome sentences + tip — a sibling of the base
 * `JTBD_TUNING_RESULT` (`lib/jtbdTuningResult.ts`), which stays completely
 * unmodified: `settingsName`/`value`/`featureName`/`asset` (product
 * nomenclature and facts) are NEVER re-voiced and are read straight from the
 * base data everywhere; only the plain-language `outcome` sentences and the
 * `tip` change wording per tone here. Same tuple shape/order as the base
 * data's `enabled`/`paid` arrays, so callers can index them identically. */
export interface JtbdToneOutcomes {
  enabled: [string, string];
  paid: [string, string, string];
  tip: string | null;
}

function straightforwardOutcomes(jtbd: JtbdId): JtbdToneOutcomes {
  const result = JTBD_TUNING_RESULT[jtbd];
  return {
    enabled: [result.enabled[0].outcome, result.enabled[1].outcome],
    paid: [result.paid[0].outcome, result.paid[1].outcome, result.paid[2].outcome],
    tip: result.tip,
  };
}

/** All tuning-stage per-JTBD outcome/tip copy, keyed by tone then JTBD.
 * `straightforward` reproduces `JTBD_TUNING_RESULT`'s existing `outcome`/
 * `tip` strings verbatim (same precedent as `CONNECTION_COPY.straightforward`
 * and `TUNING_COPY.straightforward`) — built from that data rather than
 * hand-copied, so the two can never drift out of sync. The other three tones
 * re-voice the same facts (same settings, same free/paid split, same real
 * numbers) in each tone's register; nothing is invented. */
export const JTBD_TONE_OUTCOMES: Record<ToneOfVoice, Record<JtbdId, JtbdToneOutcomes>> = {
  straightforward: {
    privacy: straightforwardOutcomes("privacy"),
    gaming: straightforwardOutcomes("gaming"),
    bypass: straightforwardOutcomes("bypass"),
    travel: straightforwardOutcomes("travel"),
    streaming: straightforwardOutcomes("streaming"),
    downloading: straightforwardOutcomes("downloading"),
  },

  reassuring: {
    privacy: {
      enabled: [
        "If your connection drops, you're still protected — Kill Switch has your back.",
        "Other devices on your local network can't reach your device.",
      ],
      paid: [
        "Ads, trackers, and malware are stopped before they ever reach you.",
        "Your traffic is routed through extra-secure servers in privacy-friendly countries.",
        profilesPaid,
      ],
      tip: null,
    },
    gaming: {
      enabled: [
        "Other players can't see your real IP — you're covered against being targeted.",
        "You can play on Wi-Fi that usually blocks games — without a hitch.",
      ],
      paid: [
        "Matchmaking is smoother, with fewer peer-connection problems to deal with.",
        "You can reach games and lobbies in other regions across 148 countries.",
        profilesPaid,
      ],
      tip: "A VPN won't lower your ping below your normal connection — that's just how it works. With more locations on Plus, you can pick a server that keeps the difference small.",
    },
    bypass: {
      enabled: [
        "You're connected through a virtual location — your real whereabouts stay hidden.",
        "Stealth protocol is on, so your VPN traffic gets through censorship.",
      ],
      paid: [
        "You connect through faster, less crowded servers.",
        "You can reach content from all 148 countries.",
        profilesPaid,
      ],
      tip: "If Smart Protocol doesn't catch a block, you can switch to Stealth protocol yourself, any time.",
    },
    travel: {
      enabled: [
        "Your connection is encrypted, so it's harder for anyone to track you.",
        "Other devices on local Wi-Fi can't reach you — public networks feel safer.",
      ],
      paid: [
        "Ads, trackers, and malware are blocked before they reach you.",
        "You get server speeds up to 10 Gbps for faster browsing.",
        profilesPaid,
      ],
      tip: "Proton VPN plays nicely with hotel, airport, and café captive portals — no extra steps needed.",
    },
    streaming: {
      enabled: [
        "You can watch privately from the fastest free country available to you.",
        "You're protected on one device at a time — comfortably, on Free.",
      ],
      paid: [
        "You can unlock all 148 countries for streaming from anywhere.",
        "Connection speeds boost up to 400% for smoother playback.",
        profilesPaid,
      ],
      tip: "Just connect first, then open the app or site you want to watch — that's all it takes.",
    },
    downloading: {
      enabled: [
        "Your downloads stay private with an encrypted connection.",
        "Downloads run faster, with no throttling to slow you down.",
      ],
      paid: [
        "Torrenting and file-sharing run up to 10x faster.",
        "Servers are built and auto-picked for file-sharing, so you don't have to choose.",
        profilesPaid,
      ],
      tip: "For torrenting and file-sharing, just connect to a P2P server first — that's part of Plus.",
    },
  },

  empowering: {
    privacy: {
      enabled: [
        "You're still protected if your connection drops — Kill Switch keeps you covered.",
        "You block other devices on your local network from reaching your device.",
      ],
      paid: [
        "You browse ad-, tracker-, and malware-free, automatically.",
        "You route through high-security servers in safe jurisdictions, on your terms.",
        profilesPaid,
      ],
      tip: null,
    },
    gaming: {
      enabled: [
        "Your real IP stays hidden from other players — nobody can use it against you.",
        "You play through networks that block games — on your terms.",
      ],
      paid: [
        "You get better matchmaking and fewer peer-connection problems.",
        "You reach games and lobbies in other regions across 148 countries.",
        profilesPaid,
      ],
      tip: "A VPN won't lower your ping below your normal connection. With more locations on Plus, you choose a server that keeps the difference small.",
    },
    bypass: {
      enabled: [
        "You're connected through a virtual location — your real location stays hidden.",
        "You bypass censorship with Stealth protocol enabled.",
      ],
      paid: [
        "You connect through faster, less crowded servers.",
        "You unlock all 148 countries to reach blocked content.",
        profilesPaid,
      ],
      tip: "Switch to Stealth protocol yourself if Smart Protocol doesn't catch the block — you're always in control.",
    },
    travel: {
      enabled: [
        "You browse with an encrypted connection that makes tracking harder.",
        "You block local Wi-Fi devices from reaching you — public networks, on your terms.",
      ],
      paid: [
        "You block ads, trackers, and malware before they reach you.",
        "You get server speeds up to 10 Gbps on Plus servers.",
        profilesPaid,
      ],
      tip: "Proton VPN works right through hotel, airport, and café captive portals — no workaround needed.",
    },
    streaming: {
      enabled: [
        "You watch privately from the fastest free country — on your terms.",
        "You protect one device at a time on Free.",
      ],
      paid: [
        "You unlock all 148 countries for streaming from anywhere.",
        "You boost connection speeds up to 400% with VPN Accelerator.",
        profilesPaid,
      ],
      tip: "Connect first, then open the app or site you want to watch — you're in control of the order.",
    },
    downloading: {
      enabled: [
        "You download privately with an encrypted connection, on your terms.",
        "You get faster downloads with no throttling.",
      ],
      paid: [
        "You torrent and file-share up to 10x faster.",
        "You connect to servers built and auto-picked for file-sharing.",
        profilesPaid,
      ],
      tip: "For torrenting and file-sharing, connect to a P2P server first — that's part of Plus, and it's your call.",
    },
  },

  educational: {
    privacy: {
      enabled: [
        "Kill Switch keeps you protected if your VPN connection drops unexpectedly.",
        "Blocking LAN access stops other devices on your local network from reaching your device.",
      ],
      paid: [
        "NetShield filters ads, trackers, and malware at the network level, before they reach your device.",
        "Secure Core routes your traffic through hardened servers in privacy-friendly countries first, adding a layer of protection.",
        profilesPaid,
      ],
      tip: null,
    },
    gaming: {
      enabled: [
        "Hidden IP masks your real address from other players, so it can't be used to target or attack you.",
        "Smart Protocol automatically picks a protocol that gets through networks that block games.",
      ],
      paid: [
        "Moderate NAT eases NAT restrictions, improving matchmaking and reducing peer-connection issues.",
        "148 countries gives you game servers and lobbies across the full server network.",
        profilesPaid,
      ],
      tip: "A VPN can't lower your ping below your normal connection — routing adds distance. With more locations on Plus, you can pick a server that keeps that difference small.",
    },
    bypass: {
      enabled: [
        "A virtual location connection routes your traffic through a server in another country.",
        "Stealth protocol disguises VPN traffic as regular traffic, so it slips past censorship.",
      ],
      paid: [
        "10Gbps servers offer faster speeds with less congestion than free-tier servers.",
        "Plus servers unlock all 148 countries to reach content blocked in your region.",
        profilesPaid,
      ],
      tip: "Smart Protocol usually detects blocks automatically — if it doesn't, switching to Stealth protocol manually disguises your traffic further.",
    },
    travel: {
      enabled: [
        "Encrypting your connection makes it harder for networks and trackers to monitor your activity.",
        "Turning off the LAN setting blocks local Wi-Fi devices from reaching you, for safer public networks.",
      ],
      paid: [
        "NetShield blocks ads, trackers, and malware at the network level before they reach your device.",
        "Plus servers support speeds up to 10 Gbps for faster browsing and downloads.",
        profilesPaid,
      ],
      tip: "Proton VPN is built to work with hotel, airport, and café captive portals, which normally require a login step before granting internet access.",
    },
    streaming: {
      enabled: [
        "The fastest free country gives you the best available server on the Free plan for private streaming.",
        "The Free plan supports one connected device at a time.",
      ],
      paid: [
        "Streaming servers unlock all 148 countries for accessing libraries from other regions.",
        "VPN Accelerator boosts connection speeds up to 400% for smoother streaming.",
        profilesPaid,
      ],
      tip: "Streaming sites check your location when a page loads — connect first, then open the app or site, so it sees the right location from the start.",
    },
    downloading: {
      enabled: [
        "Encrypting your connection keeps your downloads private from your ISP and network.",
        "Removing throttling lets downloads run at full speed without artificial caps.",
      ],
      paid: [
        "Port Forwarding opens ports for faster torrenting and file-sharing — up to 10x.",
        "P2P servers are tuned and auto-selected specifically for file-sharing traffic.",
        profilesPaid,
      ],
      tip: "P2P servers are optimized for torrenting and file-sharing traffic — connect to one first (part of Plus) before you start.",
    },
  },
};

/** Tone-voiced outcome sentence for one enabled/paid feature slot, with
 * graceful fallback to `straightforward` if a tone is somehow missing (e.g.
 * a future tone added here without full JTBD coverage yet). */
export function toneOutcome(tone: ToneOfVoice, jtbdId: JtbdId, kind: "enabled" | "paid", index: number): string {
  const set = JTBD_TONE_OUTCOMES[tone]?.[jtbdId] ?? JTBD_TONE_OUTCOMES.straightforward[jtbdId];
  return kind === "enabled" ? set.enabled[index] : set.paid[index];
}

/** Tone-voiced tip for a JTBD (may be `null` — not every JTBD has one, same
 * as the base data), with the same fallback behavior as `toneOutcome`. */
export function toneTip(tone: ToneOfVoice, jtbdId: JtbdId): string | null {
  const set = JTBD_TONE_OUTCOMES[tone]?.[jtbdId] ?? JTBD_TONE_OUTCOMES.straightforward[jtbdId];
  return set.tip;
}
