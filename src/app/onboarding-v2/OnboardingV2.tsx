import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import OnboardingMapV2 from "./OnboardingMapV2";
import WindowChrome from "./components/WindowChrome";
import JtbdSingleSelectPanel from "./JtbdSingleSelectPanel";
import SummaryScreen from "./tuned-result/SummaryScreen";
import SimulatedWebCheckout from "./components/checkout/SimulatedWebCheckout";
import LoaderScreen from "./components/LoaderScreen";
import Chips from "./versions/chips/Chips";
import { useIpDetection } from "./lib/useIpDetection";
import { VPN_SERVER } from "./lib/server";
import type { JtbdId } from "./lib/jtbdData";
import type { PinStatus } from "./lib/mapKit";
import { TUNED_RESULT_COPY } from "./tuned-result/copy";
import windowsWallpaperUrl from "../assets/windows-wallpaper.png";

type Phase =
  | "unprotected"
  | "connecting"
  | "protected"
  | "jtbd"
  | "jtbd-loading"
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
  tuning: { name: "Personalized JTBD tuning", phases: ["jtbd", "jtbd-loading", "tuned"] },
  upgrade: { name: "Upgrade to Plus", phases: ["web-checkout", "checkout", "plus-welcome"] },
  personalization: { name: "Final personalization", phases: [] },
};

const PHASE_STAGE: Record<Phase, Exclude<OnboardingStage, "personalization">> = {
  unprotected: "connection",
  connecting: "connection",
  protected: "connection",
  jtbd: "tuning",
  "jtbd-loading": "tuning",
  tuned: "tuning",
  "web-checkout": "upgrade",
  checkout: "upgrade",
  "plus-welcome": "upgrade",
};

/** Display label for the prototype stage bar (`App.tsx`). Stage 2 is split
 * into substates so reviewers can tell picker vs summary/loading apart. */
export function prototypeStageLabel(phase: Phase): string {
  if (phase === "jtbd") return "2a · Choose JTBD";
  if (phase === "jtbd-loading" || phase === "tuned") return "2b · JTBD Summary";
  if (phase === "plus-welcome") return "3 · JTBD Summary";
  const stage = PHASE_STAGE[phase];
  const num = STAGE_ORDER.indexOf(stage) + 1;
  return `${num} · ${ONBOARDING_STAGES[stage].name}`;
}

/** Display order for stage numbering (FlowOverview). */
export const STAGE_ORDER: OnboardingStage[] = ["connection", "tuning", "upgrade", "personalization"];

const CONNECT_MS = 3200;
const JTBD_LOADING_MS = 3000;

/** Tuned-result layout — only "Richer list" is kept in the product flow. */
export type ResultLayout = "compact-list";

interface OnboardingV2Props {
  onExit?: (
    selectedJtbds?: JtbdId[],
    plan?: import("../lib/sessionPlan").SessionPlan,
    options?: import("../lib/sessionPlan").OnboardingExitOptions,
  ) => void;
  onClose?: () => void;
  onStageChange?: (stage: OnboardingStage) => void;
  /** Fired whenever the prototype stage bar label should update. */
  onPrototypeStageLabel?: (label: string) => void;
}

export default function OnboardingV2({ onExit, onClose, onStageChange, onPrototypeStageLabel }: OnboardingV2Props) {
  const { geo, isLive } = useIpDetection();
  const [phase, setPhase] = useState<Phase>("unprotected");
  const [scrambleActive, setScrambleActive] = useState(false);
  const [selectedJtbd, setSelectedJtbd] = useState<JtbdId | null>(null);
  /** Bumps each time the summary screen is entered so cascade replays. */
  const [summaryGeneration, setSummaryGeneration] = useState(0);
  const [skippedConnection, setSkippedConnection] = useState(false);
  const [connectionPinOffsetY, setConnectionPinOffsetY] = useState(0);
  const [checkoutBrowserOpen, setCheckoutBrowserOpen] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    onStageChange?.(PHASE_STAGE[phase]);
    onPrototypeStageLabel?.(prototypeStageLabel(phase));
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

  const handleSkipConnection = useCallback(() => {
    setSkippedConnection(true);
    setPhase("jtbd");
  }, []);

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

  const handleJtbdSelect = useCallback((id: JtbdId) => {
    setSelectedJtbd(id);
    setPhase("jtbd-loading");
  }, []);

  const handleLoadingComplete = useCallback(() => {
    setSummaryGeneration((n) => n + 1);
    setPhase("tuned");
  }, []);

  const handleTunedBack = useCallback(() => setPhase("jtbd"), []);

  const stage = PHASE_STAGE[phase];
  const isProtectedSide = !skippedConnection && (phase === "protected" || stage === "tuning" || stage === "upgrade");
  const mapStatus: PinStatus = skippedConnection ? "unprotected" : phase === "unprotected" ? "unprotected" : phase === "connecting" ? "connecting" : "protected";
  const mapLat = isProtectedSide ? VPN_SERVER.lat : geo.lat;
  const mapLng = isProtectedSide ? VPN_SERVER.lng : geo.lng;
  const mapZoom = phase === "connecting" ? 3 : phase === "jtbd" || phase === "jtbd-loading" ? 4 : 5;

  const showOverlayContent = phase === "unprotected" || phase === "connecting" || phase === "protected";
  const effectiveSelectedJtbds = selectedJtbd ? [selectedJtbd] : [];

  return (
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
                onSkip={handleSkipConnection}
                tone="straightforward"
                onPinOffsetChange={setConnectionPinOffsetY}
              />
            </motion.div>
          )}
        </AnimatePresence>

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
              <JtbdSingleSelectPanel
                onSelect={handleJtbdSelect}
                onSkip={() => handleExit([], "free", { vpnConnected: false })}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase === "jtbd-loading" && (
            <motion.div
              key="jtbd-loading"
              className="absolute inset-0 z-[1000]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <LoaderScreen
                title={TUNED_RESULT_COPY.settingUpTitle}
                durationMs={JTBD_LOADING_MS}
                onComplete={handleLoadingComplete}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {(phase === "tuned" || phase === "web-checkout") && selectedJtbd && (
            <div key="tuned" className="absolute inset-0 z-[1000]">
              <SummaryScreen
                key={`${selectedJtbd}-${summaryGeneration}`}
                jtbdKey={selectedJtbd}
                userPlan="free"
                onGetVpnPlus={() => {
                  setPhase("web-checkout");
                  setCheckoutBrowserOpen(true);
                }}
                onContinueFree={() => handleExit(effectiveSelectedJtbds, "free")}
                onBack={handleTunedBack}
              />
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase === "web-checkout" && selectedJtbd && (
            <motion.div
              key="web-checkout"
              className={`absolute inset-0 z-[1010] ${checkoutBrowserOpen ? "" : "pointer-events-none"}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <SimulatedWebCheckout
                jtbdKey={selectedJtbd}
                billingCountry={geo.country}
                open={checkoutBrowserOpen}
                onReturnToApp={() => setPhase("checkout")}
                onDismiss={() => setCheckoutBrowserOpen(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase === "checkout" && selectedJtbd && (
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
                onComplete={() => {
                  setSummaryGeneration((n) => n + 1);
                  setPhase("plus-welcome");
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase === "plus-welcome" && selectedJtbd && (
            <motion.div
              key="plus-welcome"
              className="absolute inset-0 z-[1000]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <SummaryScreen
                key={`${selectedJtbd}-plus-${summaryGeneration}`}
                jtbdKey={selectedJtbd}
                userPlan="plus"
                onStartUsingVpnPlus={() => handleExit(effectiveSelectedJtbds, "plus")}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
