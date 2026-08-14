import * as Tooltip from "@radix-ui/react-tooltip";
import type { ProfileTooltipContent } from "../lib/jtbdExpandableTooltip";
import infoCircleUrl from "../assets/info-circle.svg";

interface ExpandableProfileTooltipProps {
  content: ProfileTooltipContent;
  profileIcon: string;
}

function TooltipDivider() {
  return <div className="h-px w-full bg-[rgba(255,255,255,0.1)]" />;
}

function ProfileTooltipCard({ content, profileIcon }: ExpandableProfileTooltipProps) {
  return (
    <div className="flex w-[280px] flex-col gap-[12px] rounded-[12px] border border-[rgba(255,255,255,0.2)] bg-[#292733] p-[16px] shadow-[0_4px_8px_rgba(0,0,0,0.26)]">
      <div className="flex gap-[12px]">
        <img src={profileIcon} alt="" className="size-[30px] shrink-0 object-contain" />
        <div className="min-w-0 flex-1">
          <p
            className="truncate font-['Segoe_UI_Variable',sans-serif] text-[16px] leading-[20px] text-white"
            style={{ fontFeatureSettings: "'rclt' 0" }}
          >
            {content.title}
          </p>
          <p
            className="truncate font-['Segoe_UI_Variable',sans-serif] text-[14px] leading-[20px] text-[rgba(255,255,255,0.7)]"
            style={{ fontFeatureSettings: "'rclt' 0" }}
          >
            {content.subtitle}
          </p>
        </div>
      </div>

      {content.settings.map((setting, index) => (
        <div key={setting.name} className="flex flex-col gap-[12px]">
          <div className="flex flex-col gap-[4px]">
            <div className="flex items-center gap-[6px]">
              <img src={setting.icon} alt="" className="size-[20px] shrink-0" />
              <span
                className="font-['Segoe_UI_Variable',sans-serif] text-[14px] font-semibold leading-[20px] text-white"
                style={{ fontFeatureSettings: "'fina' 1, 'init' 1" }}
              >
                {setting.name}
              </span>
              <span className="size-[4px] shrink-0 rounded-full bg-[rgba(255,255,255,0.4)]" aria-hidden="true" />
              <span
                className={`truncate font-['Segoe_UI_Variable',sans-serif] text-[14px] font-semibold leading-[20px] ${setting.active ? "text-[#2cffcc]" : "text-[rgba(255,255,255,0.7)]"}`}
                style={{ fontFeatureSettings: "'fina' 1, 'init' 1" }}
              >
                {setting.value}
              </span>
            </div>
            <p className="font-['Segoe_UI_Variable',sans-serif] text-[12px] leading-[16px] text-[rgba(255,255,255,0.7)]">
              {setting.description}
            </p>
          </div>
          {index < content.settings.length - 1 && <TooltipDivider />}
        </div>
      ))}
    </div>
  );
}

export default function ExpandableProfileTooltip({ content, profileIcon }: ExpandableProfileTooltipProps) {
  return (
    <Tooltip.Root delayDuration={200}>
      <Tooltip.Trigger asChild>
        <button
          type="button"
          aria-label="Profile details"
          className="flex size-[16px] shrink-0 items-center justify-center opacity-70 outline-none transition-opacity hover:opacity-100 focus-visible:opacity-100"
        >
          <img src={infoCircleUrl} alt="" className="size-[16px]" />
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="right"
          align="start"
          sideOffset={8}
          className="z-[9999] border-0 bg-transparent p-0 shadow-none outline-none"
        >
          <ProfileTooltipCard content={content} profileIcon={profileIcon} />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
