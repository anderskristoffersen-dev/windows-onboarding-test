import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";
import { getFlagUrl } from "../../components/flagComponents";

export const EXPANDABLE_COUNTRIES = [
  "Switzerland",
  "Netherlands",
  "Sweden",
  "Iceland",
  "Germany",
  "Japan",
  "United States",
  "Singapore",
] as const;

interface ExpandableCountryFieldProps {
  country: string;
  onCountryChange: (country: string) => void;
}

export default function ExpandableCountryField({ country, onCountryChange }: ExpandableCountryFieldProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 0 });
  const flagUrl = getFlagUrl(country);

  const updateMenuPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    setMenuPos({
      top: rect.bottom + 4,
      left: rect.left,
      width: Math.max(rect.width, 200),
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updateMenuPosition();

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };

    const handleReposition = () => updateMenuPosition();

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [open, updateMenuPosition]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-[8px] rounded-[4px] bg-[rgba(255,255,255,0.05)] py-[5px] pl-[12px] pr-[8px] outline-none transition-colors hover:bg-[rgba(255,255,255,0.08)] focus-visible:ring-1 focus-visible:ring-white/30"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {flagUrl ? (
          <img src={flagUrl} alt="" className="h-[16px] w-[24px] shrink-0 rounded-[4px] object-cover" />
        ) : (
          <span className="h-[16px] w-[24px] shrink-0 rounded-[4px] bg-[rgba(255,255,255,0.12)]" />
        )}
        <span
          className="font-['Segoe_UI_Variable',sans-serif] text-[14px] leading-[20px] text-white"
          style={{ fontFeatureSettings: "'rclt' 0" }}
        >
          {country}
        </span>
        <ChevronDown size={16} className="shrink-0 text-white/70" aria-hidden="true" />
      </button>

      {open &&
        createPortal(
          <ul
            ref={menuRef}
            role="listbox"
            style={{ top: menuPos.top, left: menuPos.left, minWidth: menuPos.width }}
            className="fixed z-[9999] max-h-[200px] overflow-y-auto rounded-[6px] border border-[rgba(255,255,255,0.1)] bg-[#1a1822] py-[4px] shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
          >
            {EXPANDABLE_COUNTRIES.map((name) => {
              const itemFlag = getFlagUrl(name);
              const isSelected = name === country;
              return (
                <li key={name} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onCountryChange(name);
                      setOpen(false);
                    }}
                    className="flex w-full items-center gap-[8px] px-[12px] py-[8px] text-left transition-colors hover:bg-[rgba(255,255,255,0.06)]"
                  >
                    {itemFlag ? (
                      <img src={itemFlag} alt="" className="h-[14px] w-[20px] shrink-0 rounded-[3px] object-cover" />
                    ) : (
                      <span className="h-[14px] w-[20px] shrink-0 rounded-[3px] bg-[rgba(255,255,255,0.12)]" />
                    )}
                    <span
                      className={`font-['Segoe_UI_Variable',sans-serif] text-[14px] leading-[20px] ${isSelected ? "font-semibold text-white" : "text-[rgba(255,255,255,0.85)]"}`}
                    >
                      {name}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>,
          document.body,
        )}
    </>
  );
}
