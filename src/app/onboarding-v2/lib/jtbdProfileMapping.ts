import type { JtbdId } from "./jtbdData";
import profileIconStreaming from "../../../imports/profile-icons/profile-icon-streaming.svg";
import profileIconGaming from "../../../imports/profile-icons/profile-icon-gaming.svg";
import profileIconP2p from "../../../imports/profile-icons/profile-icon-p2p.svg";
import profileIconAnticensorship from "../../../imports/profile-icons/profile-icon-anticensorship.svg";
import profileIconSecurity from "../../../imports/profile-icons/profile-icon-security.svg";
import profileIconBrowsing from "../../../imports/profile-icons/profile-icon-browsing.svg";

/** One created profile row — title, subtitle, icon, optional P2P tag. */
export interface CreatedProfile {
  jtbd: JtbdId;
  title: string;
  subtitle: string;
  icon: string;
  p2p?: boolean;
}

/** JTBD → created profile mapping for the Profiles layout variant. */
export const JTBD_CREATED_PROFILE: Record<JtbdId, Omit<CreatedProfile, "jtbd">> = {
  streaming: { title: "Streaming US", subtitle: "United States", icon: profileIconStreaming },
  gaming: { title: "Gaming", subtitle: "Fastest country", icon: profileIconGaming },
  downloading: { title: "P2P", subtitle: "Fastest country", icon: profileIconP2p, p2p: true },
  bypass: { title: "Anti-censorship", subtitle: "Fastest (excluding my country)", icon: profileIconAnticensorship },
  privacy: { title: "Maximum security", subtitle: "Fastest - Secure Core", icon: profileIconSecurity },
  travel: { title: "General browsing", subtitle: "Fastest country", icon: profileIconBrowsing },
};

/** Picker copy used only when the Profiles layout is active. */
export const PROFILES_PICKER_COPY = {
  title: "Create powerful profiles",
  subtitle: "Tune Proton VPN for different tasks in a single click.",
} as const;

/** Result header after profiles are created. */
export function profilesCreatedTitle(count: number): string {
  return count === 1 ? "1 profile created" : `${count} profiles created`;
}

export const PROFILES_RESULT_TIP = "Duplicate or edit profiles to change the country selection";

/** Build profile rows from the user's ordered JTBD selection. */
export function buildCreatedProfiles(selectedJtbds: JtbdId[]): CreatedProfile[] {
  return selectedJtbds.map((jtbd) => ({ jtbd, ...JTBD_CREATED_PROFILE[jtbd] }));
}
