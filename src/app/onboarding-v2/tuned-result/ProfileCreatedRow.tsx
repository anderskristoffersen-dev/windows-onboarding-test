import icArrowRightLeft from "../../../imports/profile-icons/ic-arrow-right-arrow-left.svg";
import type { CreatedProfile } from "../../lib/jtbdProfileMapping";

function ThreeDotsIcon() {
  return (
    <svg width="4" height="16" viewBox="0 0 4 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="2" cy="2" r="1.5" fill="white" fillOpacity="0.7" />
      <circle cx="2" cy="8" r="1.5" fill="white" fillOpacity="0.7" />
      <circle cx="2" cy="14" r="1.5" fill="white" fillOpacity="0.7" />
    </svg>
  );
}

/** One profile row — matches Figma "Recent row" / CountryBrowser `ProfileRow`. */
export default function ProfileCreatedRow({ profile }: { profile: CreatedProfile }) {
  return (
    <div className="flex w-[304px] max-w-full items-center rounded-[8px]">
      <div className="flex min-w-0 flex-1 items-center gap-[12px] p-[12px]">
        <img src={profile.icon} alt="" width={30} height={30} className="size-[30px] shrink-0" />
        <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <span className="truncate font-['Segoe_UI_Variable',sans-serif] text-[16px] leading-[20px] text-white">{profile.title}</span>
          <div className="flex min-w-0 items-center gap-[4px]">
            <span className="truncate font-['Segoe_UI_Variable',sans-serif] text-[14px] leading-[20px] text-[rgba(255,255,255,0.7)]">
              {profile.subtitle}
            </span>
            {profile.p2p && (
              <div className="flex shrink-0 items-center gap-[2px] rounded-[4px] bg-[rgba(255,255,255,0.05)] px-[6px] py-[2px]">
                <img src={icArrowRightLeft} alt="" width={14} height={14} className="size-[14px]" />
                <span
                  className="whitespace-nowrap font-['Segoe_UI_Variable',sans-serif] text-[12px] font-semibold leading-[16px] text-[rgba(255,255,255,0.7)]"
                  style={{ fontVariationSettings: "'opsz' 8" }}
                >
                  P2P
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="flex w-[44px] shrink-0 items-center justify-center self-stretch p-[12px]">
        <ThreeDotsIcon />
      </div>
    </div>
  );
}
