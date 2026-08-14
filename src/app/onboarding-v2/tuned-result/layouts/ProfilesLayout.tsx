import tipIllustrationUrl from "../../assets/tip-illustration.svg";
import { PROFILES_RESULT_TIP } from "../../lib/jtbdProfileMapping";
import ProfileCreatedRow from "../ProfileCreatedRow";
import type { CreatedProfile } from "../../lib/jtbdProfileMapping";

interface ProfilesLayoutProps {
  profiles: CreatedProfile[];
}

/** Profiles created result — single column (<4) or two-column grid (4+). */
export default function ProfilesLayout({ profiles }: ProfilesLayoutProps) {
  const twoColumn = profiles.length >= 4;

  return (
    <div className="flex w-full flex-col items-center">
      <div
        className={
          twoColumn
            ? "grid grid-cols-2 gap-x-[10px] gap-y-[10px]"
            : "flex w-full max-w-[304px] flex-col gap-[10px]"
        }
      >
        {profiles.map((profile) => (
          <ProfileCreatedRow key={profile.jtbd} profile={profile} />
        ))}
      </div>

      <div className="mt-[24px] mb-[20px] flex items-center gap-[8px]">
        <img src={tipIllustrationUrl} alt="" className="size-[16px] shrink-0" />
        <p className="font-['Segoe_UI_Variable',sans-serif] text-[14px] leading-[20px] text-white">{PROFILES_RESULT_TIP}</p>
      </div>
    </div>
  );
}
