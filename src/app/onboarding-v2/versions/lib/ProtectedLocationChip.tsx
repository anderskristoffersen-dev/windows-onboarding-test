import { motion } from "motion/react";
import { VPN_SERVER } from "../../lib/server";

/** Connected-state location chip — Figma node 22518:3926 (rounded card, flag · country · IP). */
export default function ProtectedLocationChip() {
  return (
    <motion.div
      className="flex items-center gap-[8px] rounded-[8px] border border-[rgba(255,255,255,0.1)] bg-[rgba(22,20,28,0.2)] px-[16px] py-[8px] backdrop-blur-[16px]"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <img
        src={`https://flagcdn.com/${VPN_SERVER.countryCode}.svg`}
        alt=""
        className="h-[16px] w-[24px] shrink-0 rounded-[4px] object-cover"
      />
      <span
        className="whitespace-nowrap font-['Segoe_UI_Variable',sans-serif] text-[14px] font-semibold leading-[20px] text-white"
        style={{ fontFeatureSettings: '"fina" 1, "init" 1' }}
      >
        {VPN_SERVER.country}
      </span>
      <span className="size-[3px] shrink-0 rounded-full bg-[rgba(255,255,255,0.3)]" aria-hidden />
      <span
        className="whitespace-nowrap font-['Segoe_UI_Variable',sans-serif] text-[14px] leading-[20px] text-white"
        style={{ fontFeatureSettings: '"rclt" 0' }}
      >
        {VPN_SERVER.vpnIp}
      </span>
    </motion.div>
  );
}
