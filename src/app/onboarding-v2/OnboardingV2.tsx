import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import OnboardingMapV2 from "./OnboardingMapV2";
import WindowChrome from "./components/WindowChrome";
import JtbdGridPanel from "./JtbdGridPanel";
import JtbdSingleSelectPanel from "./JtbdSingleSelectPanel";
import TunedResult from "./tuned-result/TunedResult";
import SimulatedWebCheckout from "./components/checkout/SimulatedWebCheckout";
import LoaderScreen from "./components/LoaderScreen";
import PlusWelcomeState from "./components/PlusWelcomeState";
import SkipConnectionLaterButton from "./components/SkipConnectionLaterButton";
import Chips from "./versions/chips/Chips";
import { useIpDetection } from "./lib/useIpDetection";
import { VPN_SERVER } from "./lib/server";
import type { JtbdId } from "./lib/jtbdData";
import { MULTI_SELECT_PRIORITY_COPY, singleSelectOptionsFor } from "./lib/jtbdData";
import type { PinStatus } from "./lib/mapKit";
import windowsWallpaperUrl from "../assets/windows-wallpaper.png";

// No separate "tuning" (loader) phase — the consolidated result step
// (`TunedResult`) opens with its own centered intro and IS the
// perceived-progress surface; the picker advances straight to `tuned`.
type Phase =
  | "unprotected"
  | "connecting"
  | "protected"
  | "jtbd"
  | "jtbd-priority"
  | "tuned"
  | "web-checkout"
  | "checkout"
  | "plus-welcome";

/** The onboarding flow is sliced into four named stages (see docs/features/onboarding-v2.md).
 * The first three live inside this component's phase machine; "personalization" is the
 * separate "Make Proton VPN yours" modal shown once in the main app after `onExit`. */
export type OnboardingStage = "connection" | "tuning" | "upgrade" | "personalization";

export const ONBOARDING_STAGES: Record<OnboardingStage, { name: string; phases: Phase[] }> = {
  connection: { name: "Establishing VPN connection", phases: ["unprotected", "connecting", "protected"] },
  tuning: { name: "Personalized JTBD tuning", phases: ["jtbd", "jtbd-priority", "tuned"] },
  upgrade: { name: "Upgrade to Plus", phases: ["web-checkout", "checkout", "plus-welcome"] },
  personalization: { name: "Final personalization", phases: [] }, // main-app entrance after onboarding exit
};

const PHASE_STAGE: Record<Phase, Exclude<OnboardingStage, "personalization">> = {
  unprotected: "connection",
  connecting: "connection",
  protected: "connection",
  jtbd: "tuning",
  "jtbd-priority": "tuning",
  tuned: "tuning",
  "web-checkout": "upgrade",
  checkout: "upgrade",
  "plus-welcome": "upgrade",
};

/** Display order for stage numbering (FlowOverview). */
export const STAGE_ORDER: OnboardingStage[] = ["connection", "tuning", "upgrade", "personalization"];

const CONNECT_MS = 3200; // simulated VPN connect (>= 2.5s minimum)

/** Stage 2 JTBD picker + tuned-result flow. */
export type Stage2Variant = "multi-select" | "single-select";

/** Tuned-result layout — only "Richer list" is kept in the product flow. */
export type ResultLayout = "compact-list";

interface OnboardingV2Props {
  /** Fired once onboarding completes normally (Continue free / Start using
   * VPN Plus) — receives the ordered list of JTBDs the user actually ended
   * up with (Single mode: the one pick, as a 1-item array; Multiple mode:
   * the full ordered selection), so the main app can default to the
   * Profiles tab and generate profile items for them. Empty/omitted when
   * onboarding is abandoned via Skip (no real intent was ever committed).
   * The second argument is the session plan: `"free"` for Continue free and
   * all Skip exits; `"plus"` only after in-session checkout → Plus Welcome.
   * The third argument can set `vpnConnected: false` (e.g. JTBD **Go to app
   * directly**) to land in the main app without an active VPN session. */
  onExit?: (
    selectedJtbds?: JtbdId[],
    plan?: import("../lib/sessionPlan").SessionPlan,
    options?: import("../lib/sessionPlan").OnboardingExitOptions,
  ) => void;
  /** Fired by the window chrome's "X" close control — returns to the Sign In screen. */
  onClose?: () => void;
  /** Stage 2 flow — multi-select (expandable picker) or single-select (Figma list). */
  stage2Variant?: Stage2Variant;
  /** Fired whenever the active stage changes. */
  onStageChange?: (stage: OnboardingStage) => void;
}

export default function OnboardingV2({
  onExit,
  onClose,
  stage2Variant = "multi-select",
  onStageChange,
}: OnboardingV2Props) {
  const { geo, isLive } = useIpDetection();
  const [phase, setPhase] = useState<Phase>("unprotected");
  const [scrambleActive, setScrambleActive] = useState(false);
  const [selectedJtbd, setSelectedJtbd] = useState<JtbdId | null>(null);
  // Multiple mode only — ordered selection (first-selected first). Single
  // mode never reads or writes this; toggling a JTBD in/out preserves every
  // other pick's relative order, which is what drives the merge engine's
  // "first-selected wins" rules.
  const [selectedJtbds, setSelectedJtbds] = useState<JtbdId[]>([]);
  /** Multi-select only — the JTBD the user chose to tune for right now
   * (set on the priority step when 2+ were picked, or immediately when only 1). */
  const [primaryJtbd, setPrimaryJtbd] = useState<JtbdId | null>(null);
  const toggleSelectedJtbd = useCallback((id: JtbdId) => {
    setSelectedJtbds((prev) => (prev.includes(id) ? prev.filter((j) => j !== id) : [...prev, id]));
  }, []);

  const isMultiSelect = stage2Variant === "multi-select";
  const effectiveJtbdKey: JtbdId | null = isMultiSelect ? primaryJtbd : selectedJtbd;
  const effectiveSelectedJtbds: JtbdId[] = isMultiSelect
    ? selectedJtbds
    : selectedJtbd
      ? [selectedJtbd]
      : [];
  // True once "Skip to job selection" is used: the user never actually
  // connects, so the persistent map must keep reading as unprotected (red,
  // real location) instead of the usual protected/teal it shows once the
  // tuning stage is reached the normal way.
  const [skippedConnection, setSkippedConnection] = useState(false);
  // Hybrid measures the gap between its subtext and its location chip and
  // reports the offset needed to keep the map pin centered in it (see
  // Hybrid.tsx). Unused by every other variant (stays 0).
  const [connectionPinOffsetY, setConnectionPinOffsetY] = useState(0);
  /** Browser overlay visibility during web-checkout — checkout stays mounted
   * while hidden so reopening does not reload the page. */
  const [checkoutBrowserOpen, setCheckoutBrowserOpen] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    onStageChange?.(PHASE_STAGE[phase]);
    // Only re-fire when the phase (and therefore stage) actually changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const handleProtect = useCallback(() => {
    setPhase("connecting");
    timers.current.push(setTimeout(() => setScrambleActive(true), 400));
    timers.current.push(
      setTimeout(() => {
        setScrambleActive(false);
        setPhase("protected");
      }, CONNECT_MS),
    );
  }, []);

  const handleContinue = useCallback(() => setPhase("jtbd"), []);

  // Prototype utility: bypass stage 1 entirely and land on JTBD selection.
  // Since no VPN connection was actually made, the map stays unprotected.
  const handleSkipConnection = useCallback(() => {
    setSkippedConnection(true);
    setPhase("jtbd");
  }, []);

  /** Main-app handoff — when stage 1 was skipped, never mark VPN connected. */
  const handleExit = useCallback((
    selectedJtbds: JtbdId[] = [],
    plan: import("../lib/sessionPlan").SessionPlan = "free",
    options: import("../lib/sessionPlan").OnboardingExitOptions = {},
  ) => {
    onExit?.(selectedJtbds, plan, {
      ...options,
      vpnConnected: skippedConnection ? false : options.vpnConnected,
    });
  }, [onExit, skippedConnection]);

  // ── Map focus per phase ─────────────────────────────────────────────────────
  const stage = PHASE_STAGE[phase];
  // `skippedConnection` overrides the usual "protected once you reach tuning/
  // upgrade" assumption — there was no connect, so the map keeps showing the
  // user's real (unprotected) location and pin color for the rest of the flow.
  const isProtectedSide = !skippedConnection && (phase === "protected" || stage === "tuning" || stage === "upgrade");
  const mapStatus: PinStatus = skippedConnection ? "unprotected" : phase === "unprotected" ? "unprotected" : phase === "connecting" ? "connecting" : "protected";
  const mapLat = isProtectedSide ? VPN_SERVER.lat : geo.lat;
  const mapLng = isProtectedSide ? VPN_SERVER.lng : geo.lng;
  const mapZoom = phase === "connecting" ? 3 : phase === "jtbd" || phase === "jtbd-priority" ? 4 : 5;

  const handleMultiSelectContinue = useCallback(() => {
    if (selectedJtbds.length === 0) return;
    if (selectedJtbds.length > 1) {
      setPhase("jtbd-priority");
      return;
    }
    setPrimaryJtbd(selectedJtbds[0]!);
    setPhase("tuned");
  }, [selectedJtbds]);

  const handlePrioritySelect = useCallback((id: JtbdId) => {
    setPrimaryJtbd(id);
    setSelectedJtbds((prev) => [id, ...prev.filter((j) => j !== id)]);
    setPhase("tuned");
  }, []);

  const handleTunedBack = useCallback(() => {
    if (isMultiSelect && selectedJtbds.length > 1) {
      setPhase("jtbd-priority");
      return;
    }
    setPhase("jtbd");
  }, [isMultiSelect, selectedJtbds.length]);

  const showOverlayContent = phase === "unprotected" || phase === "connecting" || phase === "protected";

  return (
    // The "desktop" behind the onboarding window — same native Windows
    // wallpaper as the main app's outer backdrop (`App.tsx`'s `vpn-app-outer`),
    // instead of a flat dark color.
    <div className="flex h-screen w-screen items-center justify-center bg-cover bg-center p-[24px]" style={{ backgroundImage: `url(${windowsWallpaperUrl})` }}>
      <div
        className="relative overflow-hidden rounded-[8px] border border-[#4a4658] shadow-[0px_32px_64px_0px_rgba(0,0,0,0.37),0px_2px_32px_0px_rgba(0,0,0,0.37)]"
        style={{ width: 1024, height: 768 }}
      >
        <style>{`
          @keyframes btnGlow {
            0%, 100% { box-shadow: 0 0 20px rgba(109, 74, 255, 0.3); }
            50% { box-shadow: 0 0 30px rgba(109, 74, 255, 0.5); }
          }
          .ob2-cta-glow { animation: btnGlow 3s ease-in-out infinite; }
        `}</style>

        {/* Single persistent map across all phases */}
        <OnboardingMapV2
          lat={mapLat}
          lng={mapLng}
          zoom={mapZoom}
          status={mapStatus}
          showPin
          showBrackets={false}
          showShieldAura={false}
          dim={stage === "tuning" || stage === "upgrade"}
          focusOffsetY={connectionPinOffsetY}
        />

        <WindowChrome onClose={onClose} />

        {/* Stage 1 skip — top-right, unprotected only (all connection variants). */}
        {phase === "unprotected" && (
          <SkipConnectionLaterButton
            onClick={handleSkipConnection}
            className="absolute right-[20px] top-[52px] z-[1010]"
          />
        )}

        {/* ══════════════════ Stage 1: Establishing VPN connection ══════════════════ */}
        {/* ── Centered overlay: header + info card + CTA (states 1–3) ── */}
        <AnimatePresence>
          {showOverlayContent && (
            <motion.div
              key="overlay"
              className="absolute inset-0 z-[1000]"
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.4 } }}
            >
              <Chips
                phase={phase as "unprotected" | "connecting" | "protected"}
                geo={geo}
                isLive={isLive}
                onProtect={handleProtect}
                onContinue={handleContinue}
                tone="straightforward"
                onPinOffsetChange={setConnectionPinOffsetY}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ══════════════════ Stage 2: Personalized JTBD tuning ══════════════════ */}
        {/* ── JTBD two-column workspace (state 4) ── */}
        <AnimatePresence>
          {phase === "jtbd" && (
            <motion.div
              key="jtbd"
              className="absolute inset-0 z-[1000]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {isMultiSelect ? (
                <JtbdGridPanel
                  selected={selectedJtbd}
                  onSelect={setSelectedJtbd}
                  onContinue={handleMultiSelectContinue}
                  onSkip={() => handleExit([], "free", { vpnConnected: false })}
                  tone="straightforward"
                  selectionMode="multiple"
                  selectedMultiple={selectedJtbds}
                  onToggleMultiple={toggleSelectedJtbd}
                  resultLayout="compact-list"
                />
              ) : (
                <JtbdSingleSelectPanel
                  onSelect={(id) => {
                    setSelectedJtbd(id);
                    setPrimaryJtbd(id);
                    setPhase("tuned");
                  }}
                  onSkip={() => handleExit([], "free", { vpnConnected: false })}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Multi-select priority pick (2+ selections) ── */}
        <AnimatePresence>
          {phase === "jtbd-priority" && selectedJtbds.length > 1 && (
            <motion.div
              key="jtbd-priority"
              className="absolute inset-0 z-[1000]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <JtbdSingleSelectPanel
                options={singleSelectOptionsFor(selectedJtbds)}
                title={MULTI_SELECT_PRIORITY_COPY.title}
                subtitle={MULTI_SELECT_PRIORITY_COPY.subtitle}
                showSkip={false}
                onBack={() => setPhase("jtbd")}
                onSelect={handlePrioritySelect}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Tuned result (states 5–6 collapsed into one) ── */}
        {/* No separate loader — `TunedResult` opens with its own centered
            intro and IS the perceived-progress surface (see
            "Header intro/move/counter" in docs/features/onboarding-v2.md).
            Keyed by `resultLayout` so switching the prototype's Layout
            selector remounts it, replaying the full intro + materialization
            in the newly chosen arrangement (confirmed prototype behavior). */}
        <AnimatePresence>
          {(phase === "tuned" || phase === "web-checkout") && effectiveJtbdKey && (
            <motion.div
              key="tuned"
              className="absolute inset-0 z-[1000]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <TunedResult
                key="compact-list"
                jtbdKey={effectiveJtbdKey}
                selectionMode="single"
                selectedJtbds={selectedJtbds}
                userPlan="free"
                layout="compact-list"
                tone="straightforward"
                onGetVpnPlus={() => {
                  setPhase("web-checkout");
                  setCheckoutBrowserOpen(true);
                }}
                onContinueFree={() => handleExit(effectiveSelectedJtbds, "free")}
                onBack={handleTunedBack}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ══════════════════ Stage 3: Upgrade to Plus ══════════════════ */}
        {/* ── Simulated web checkout (browser window over dimmed upsell art) ── */}
        <AnimatePresence>
          {phase === "web-checkout" && effectiveJtbdKey && (
            <motion.div
              key="web-checkout"
              className={`absolute inset-0 z-[1010] ${checkoutBrowserOpen ? "" : "pointer-events-none"}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <SimulatedWebCheckout
                jtbdKey={effectiveJtbdKey}
                billingCountry={geo.country}
                open={checkoutBrowserOpen}
                onReturnToApp={() => setPhase("checkout")}
                onDismiss={() => setCheckoutBrowserOpen(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Checkout loader (state 8) ── */}
        <AnimatePresence>
          {phase === "checkout" && effectiveJtbdKey && (
            <motion.div
              key="checkout"
              className="absolute inset-0 z-[1000]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <LoaderScreen
                title="Completing checkout..."
                subtitleLine1="Confirming your payment. This takes a few seconds."
                durationMs={3000}
                onComplete={() => setPhase("plus-welcome")}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── VPN Plus welcome / transformation (state 9) ── */}
        <AnimatePresence>
          {phase === "plus-welcome" && effectiveJtbdKey && (
            <motion.div
              key="plus-welcome"
              className="absolute inset-0 z-[1000]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <PlusWelcomeState
                key="compact-list"
                jtbdKey={effectiveJtbdKey}
                selectionMode={isMultiSelect ? "multiple" : "single"}
                selectedJtbds={selectedJtbds}
                layout="compact-list"
                tone="straightforward"
                onEnterApp={() => handleExit(effectiveSelectedJtbds, "plus")}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
