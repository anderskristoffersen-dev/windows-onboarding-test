import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ISPRegulationsPanel } from "./components/ISPRegulationsPanel";
import { WorldMap } from "./components/WorldMap";
import OnboardingV2, { ONBOARDING_STAGES, STAGE_ORDER, type OnboardingStage, type Stage2Variant } from "./onboarding-v2/OnboardingV2";
import type { JtbdId } from "./onboarding-v2/lib/jtbdData";
import SignInScreen from "./components/SignInScreen";
import { ThemeProvider, useTheme } from "./ThemeContext";
import type { MapLayerOption } from "../imports/RightVpnFeatures";
import { TRANSITION_TIMING } from "./transitionTiming";
import type { SessionPlan, OnboardingExitOptions } from "./lib/sessionPlan";
import windowsWallpaperUrl from "./assets/windows-wallpaper.png";

export type VpnStatus = "unprotected" | "connecting" | "protected";

const PANEL_DEFAULT = 340;
const PANEL_MIN     = 200;
const PANEL_MAX     = 400;

// Match the onboarding v2 protected-Netherlands map exactly.
const NL_LAT = 52.37;
const NL_LNG = 4.9;
const NL_ZOOM = 4;

const WELCOME_BANNER_SHOWN_KEY = "welcomeBannerShown";

const STAGE2_VARIANT_OPTIONS: { value: Stage2Variant; label: string }[] = [
  { value: "multi-select", label: "Multi-select" },
  { value: "single-select", label: "Single select" },
];

/** Prototype controls for Stage 2 — variant picker shown during onboarding. */
function Stage2PrototypeControls({
  stage,
  stage2Variant,
  onStage2VariantChange,
}: {
  stage: OnboardingStage;
  stage2Variant: Stage2Variant;
  onStage2VariantChange: (v: Stage2Variant) => void;
}) {
  const stageNumber = STAGE_ORDER.indexOf(stage) + 1;
  const stageName = ONBOARDING_STAGES[stage].name;
  const textClass = "font-mono text-[12px] leading-[16px]";
  const selectClass = `rounded-[4px] border border-[rgba(255,255,255,0.2)] bg-[rgba(255,255,255,0.06)] px-[6px] py-[2px] text-white ${textClass}`;
  const optionClass = `bg-[#16141c] text-white ${textClass}`;

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-[3000] flex w-full items-center justify-center gap-[16px] border-t border-[rgba(255,255,255,0.15)] bg-[rgba(20,18,26,0.92)] px-[16px] py-[8px] text-[rgba(255,255,255,0.75)] shadow-[0px_-8px_24px_rgba(0,0,0,0.35)] backdrop-blur ${textClass}`}
      style={{ pointerEvents: "auto" }}
    >
      <span className={textClass}>
        Stage: <strong className={`text-white ${textClass}`}>{`${stageNumber} · ${stageName}`}</strong>
      </span>
      <span className="h-[16px] w-px bg-[rgba(255,255,255,0.15)]" />
      <label className={`flex items-center gap-[6px] ${textClass}`}>
        Variant:
        <select
          value={stage2Variant}
          onChange={(e) => onStage2VariantChange(e.target.value as Stage2Variant)}
          className={selectClass}
        >
          {STAGE2_VARIANT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value} className={optionClass}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

type AppState = "signin" | "onboarding" | "transitioning" | "app";

function AppInner() {
  const { effectiveTheme } = useTheme();

  const [appState, setAppState] = useState<AppState>("signin");
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [selectedMapLayer, setSelectedMapLayer] = useState<MapLayerOption>("none");
  const [vpnStatus, setVpnStatus] = useState<VpnStatus>("protected");
  const [connectedCountry, setConnectedCountry] = useState<string | null>("Netherlands");
  const [physicalCountry, setPhysicalCountry] = useState("United Kingdom");
  const connectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const welcomeBannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressWelcomeBannerRef = useRef(false);

  const [panelWidth, setPanelWidth] = useState(PANEL_DEFAULT);
  const [handleHovered, setHandleHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showEntrance, setShowEntrance] = useState(false);
  const [onboardingJtbds, setOnboardingJtbds] = useState<JtbdId[]>([]);
  const [sessionPlan, setSessionPlan] = useState<SessionPlan>("plus");
  const [countriesTabFocusKey, setCountriesTabFocusKey] = useState(0);
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(false);
  const [stage2Variant, setStage2Variant] = useState<Stage2Variant>("multi-select");
  const [currentStage, setCurrentStage] = useState<OnboardingStage>("connection");
  const [netShieldEnabled] = useState(true);

  useEffect(() => () => {
    if (connectTimerRef.current) clearTimeout(connectTimerRef.current);
    if (welcomeBannerTimerRef.current) clearTimeout(welcomeBannerTimerRef.current);
  }, []);

  const handleResizeStart = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const onMove = (ev: PointerEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setPanelWidth(Math.max(PANEL_MIN, Math.min(PANEL_MAX, ev.clientX - rect.left - 8)));
    };
    const onUp = () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
  }, []);

  const handleMapSelect    = useCallback((name: string) => setSelectedCountry(name), []);
  const handlePanelChange  = useCallback((name: string | null) => setSelectedCountry(name), []);
  const handleSelectLayer  = useCallback((layer: MapLayerOption) => setSelectedMapLayer(layer), []);
  const handleClearLayer   = useCallback(() => setSelectedMapLayer("none"), []);

  const handleConnect = useCallback((country: string) => {
    if (connectTimerRef.current) clearTimeout(connectTimerRef.current);
    setConnectedCountry(country);
    setVpnStatus("connecting");
    connectTimerRef.current = setTimeout(() => setVpnStatus("protected"), 3000);
  }, []);

  const handleDisconnect = useCallback(() => {
    if (connectTimerRef.current) clearTimeout(connectTimerRef.current);
    setVpnStatus("unprotected");
    setConnectedCountry(null);
  }, []);

  const handleCloseOnboarding = useCallback(() => {
    setAppState("signin");
  }, []);

  const handleEnterApp = useCallback((
    selectedJtbds: JtbdId[] = [],
    plan: SessionPlan = "free",
    options: OnboardingExitOptions = {},
  ) => {
    const vpnConnected = options.vpnConnected !== false;
    suppressWelcomeBannerRef.current = !vpnConnected;

    setSessionPlan(plan);
    if (vpnConnected) {
      setVpnStatus("protected");
      setConnectedCountry("Netherlands");
    } else {
      setVpnStatus("unprotected");
      setConnectedCountry(null);
      setSelectedCountry(null);
    }
    setShowEntrance(true);
    setAppState("transitioning");
    setCurrentStage("personalization");
    setOnboardingJtbds(selectedJtbds);

    const panelsDoneAt =
      TRANSITION_TIMING.panelsEntrance.start + TRANSITION_TIMING.panelsEntrance.duration;
    welcomeBannerTimerRef.current = setTimeout(() => {
      if (vpnConnected && !suppressWelcomeBannerRef.current && !localStorage.getItem(WELCOME_BANNER_SHOWN_KEY)) {
        localStorage.setItem(WELCOME_BANNER_SHOWN_KEY, "true");
        setShowWelcomeBanner(true);
      }
      suppressWelcomeBannerRef.current = false;
    }, panelsDoneAt);
  }, []);

  const handleChangeServer = useCallback(() => {
    setCountriesTabFocusKey((k) => k + 1);
  }, []);

  const mainApp = (
    <div
      className="vpn-app-outer h-screen w-screen flex items-center justify-center p-6 bg-cover bg-center"
      style={{ backgroundImage: `url(${windowsWallpaperUrl})` }}
    >
      <div
        ref={containerRef}
        className={`vpn-app-container relative h-[830px] w-[1170px] rounded-[8px] overflow-hidden ${effectiveTheme === "light" ? "border border-[rgba(0,0,0,0.12)]" : "border border-[rgba(255,255,255,0.1)]"}`}
      >
        <div className="absolute inset-0">
          <WorldMap
            selectedCountry={selectedCountry}
            onSelectCountry={handleMapSelect}
            selectedMapLayer={selectedMapLayer}
            onSelectMapLayer={handleSelectLayer}
            vpnStatus={vpnStatus}
            connectedCountry={connectedCountry}
            onConnect={handleConnect}
            onDisconnect={handleDisconnect}
            physicalCountry={physicalCountry}
            onPhysicalCountryChange={setPhysicalCountry}
            panelWidth={panelWidth}
            skipOnboarding={true}
            initialCenter={[NL_LAT, NL_LNG]}
            initialZoom={NL_ZOOM}
            showEntrance={showEntrance}
            netShieldEnabled={netShieldEnabled}
            showWelcomeBanner={showWelcomeBanner}
            sessionPlan={sessionPlan}
            onChangeServer={handleChangeServer}
          />
        </div>

        <motion.div
          className="vpn-left-panel absolute top-[8px] left-[8px] bottom-[8px] z-[1000]"
          style={{ width: panelWidth }}
          initial={showEntrance ? { opacity: 0, x: -40 } : false}
          animate={showEntrance ? { opacity: 1, x: 0 } : undefined}
          transition={showEntrance ? {
            duration: TRANSITION_TIMING.leftPanel.duration / 1000,
            delay: TRANSITION_TIMING.leftPanel.start / 1000,
            ease: [0.22, 1, 0.36, 1],
          } : undefined}
        >
          <ISPRegulationsPanel
            externalSelectedCountry={selectedCountry}
            onCountryChange={handlePanelChange}
            activeLayer={selectedMapLayer}
            onClearLayer={handleClearLayer}
            onVpnConnect={handleConnect}
            onVpnDisconnect={handleDisconnect}
            vpnConnectedCountry={connectedCountry}
            vpnStatus={vpnStatus}
            physicalCountry={physicalCountry}
            onboardingJtbds={onboardingJtbds}
            sessionPlan={sessionPlan}
            countriesTabFocusKey={countriesTabFocusKey}
          />
          <div
            className="absolute top-0 bottom-0 right-0 w-[8px] z-[10] cursor-col-resize flex items-stretch justify-center"
            onPointerDown={handleResizeStart}
            onMouseEnter={() => setHandleHovered(true)}
            onMouseLeave={() => setHandleHovered(false)}
          >
            <div
              className="w-[2px] rounded-full transition-opacity duration-150"
              style={{ background: "rgba(255,255,255,0.25)", opacity: handleHovered ? 1 : 0 }}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );

  if (appState === "signin") {
    const startOnboarding = () => {
      localStorage.removeItem(WELCOME_BANNER_SHOWN_KEY);
      setShowWelcomeBanner(false);
      setCurrentStage("connection");
      setAppState("onboarding");
    };
    return <SignInScreen onSignIn={startOnboarding} onClose={handleCloseOnboarding} />;
  }

  return (
    <div
      className="relative w-screen h-screen"
      data-theme={effectiveTheme}
    >
      {(appState === "onboarding" || appState === "transitioning") && currentStage === "tuning" && (
        <Stage2PrototypeControls
          stage={currentStage}
          stage2Variant={stage2Variant}
          onStage2VariantChange={setStage2Variant}
        />
      )}

      {appState !== "onboarding" && (
        <div className={`absolute inset-0 ${appState === "transitioning" ? "z-20" : "z-0"}`}>
          {mainApp}
        </div>
      )}

      <AnimatePresence onExitComplete={() => setAppState("app")}>
        {appState === "onboarding" && (
          <motion.div
            key="onboarding"
            className="absolute inset-0 z-10"
            exit={{ opacity: 0 }}
            transition={{ duration: TRANSITION_TIMING.mapCrossfade.duration / 1000, ease: "easeInOut" }}
          >
            <OnboardingV2
              onExit={handleEnterApp}
              onClose={handleCloseOnboarding}
              stage2Variant={stage2Variant}
              onStageChange={setCurrentStage}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
  );
}
