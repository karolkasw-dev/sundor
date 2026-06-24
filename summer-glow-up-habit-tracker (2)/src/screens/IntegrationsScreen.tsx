/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { UserState } from "../types";
import { 
  Heart, 
  Activity, 
  Check, 
  RefreshCw, 
  Smartphone, 
  Copy, 
  Info, 
  AlertCircle, 
  ChevronRight, 
  Zap, 
  Shield, 
  Moon, 
  Terminal 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface IntegrationsScreenProps {
  state: UserState;
  onConnectGoogleFit: (connected: boolean) => void;
  onConnectAppleHealth: (connected: boolean) => void;
  onSyncData: (steps: number, calories: number, sleep: number) => void;
}

export default function IntegrationsScreen({
  state,
  onConnectGoogleFit,
  onConnectAppleHealth,
  onSyncData
}: IntegrationsScreenProps) {
  const [activeTab, setActiveTab] = useState<"sync" | "code" | "spec">("sync");
  const [isSyncing, setIsSyncing] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [activeCodeFile, setActiveCodeFile] = useState<string>("HealthKit.ts");
  const [showAuthModal, setShowAuthModal] = useState<"google" | "apple" | null>(null);
  const [authStep, setAuthStep] = useState(1);
  const [customNotification, setCustomNotification] = useState<string | null>(null);

  const triggerNotification = (text: string) => {
    setCustomNotification(text);
    setTimeout(() => setCustomNotification(null), 4000);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Simulated Apple Health OAuth Connect flow
  const startConnectingApple = () => {
    setAuthStep(1);
    setShowAuthModal("apple");
  };

  const startConnectingGoogle = () => {
    setAuthStep(1);
    setShowAuthModal("google");
  };

  const completeAuth = () => {
    if (showAuthModal === "apple") {
      onConnectAppleHealth(true);
      triggerNotification("✓ Połączono pomyślnie z Apple Health!");
    } else {
      onConnectGoogleFit(true);
      triggerNotification("✓ Połączono pomyślnie z Google Fit!");
    }
    setShowAuthModal(null);
  };

  const handleDisconnect = (type: "apple" | "google") => {
    if (type === "apple") {
      onConnectAppleHealth(false);
      triggerNotification("Odłączono Apple Health.");
    } else {
      onConnectGoogleFit(false);
      triggerNotification("Odłączono Google Fit.");
    }
  };

  const runSyncSimulation = () => {
    if (!state.appleHealthConnected && !state.googleFitConnected) {
      triggerNotification("⚠️ Połącz najpierw Apple Health lub Google Fit!");
      return;
    }

    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      // Let's generate nice high stats to complete Today's Step Goal task!
      const steps = 9482;
      const calories = 480;
      const sleep = 8.0;

      onSyncData(steps, calories, sleep);
      triggerNotification(`✓ Zsynchronizowano pomyślnie! Pobrano ${steps} kroków, ${calories} kcal oraz ${sleep}h snu.`);
    }, 2000);
  };

  const codeFiles: Record<string, { desc: string; path: string; code: string }> = {
    "HealthKit.ts": {
      path: "src/services/appleHealth.ts",
      desc: "Natywny moduł integracyjny iOS z biblioteką react-native-health. Pobiera kroki, sen i kalorie aktywne.",
      code: `import AppleHealthKit, {
  HealthInputOptions,
  HealthKitPermissions
} from 'react-native-health';

const permissions: HealthKitPermissions = {
  permissions: {
    read: [
      AppleHealthKit.Constants.Permissions.Steps,
      AppleHealthKit.Constants.Permissions.ActiveEnergyBurned,
      AppleHealthKit.Constants.Permissions.SleepAnalysis
    ],
    write: []
  }
};

export const initializeAppleHealth = (): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    AppleHealthKit.initHealthKit(permissions, (error) => {
      if (error) {
        console.warn("Błąd autoryzacji Apple HealthKit:", error);
        resolve(false);
      } else {
        resolve(true);
      }
    });
  });
};

export const getStepsToday = (): Promise<number> => {
  return new Promise((resolve) => {
    const options: HealthInputOptions = {
      date: new Date().toISOString(),
    };
    AppleHealthKit.getStepCount(options, (err, results) => {
      if (err) resolve(0);
      resolve(results?.value || 0);
    });
  });
};`
    },
    "GoogleFit.ts": {
      path: "src/services/googleFit.ts",
      desc: "Integracja z systemem Android przy użyciu react-native-google-fit. Obsługuje logowanie z kontem Google i synchronizację z chmurą Google Fit.",
      code: `import GoogleFit, { Scopes } from 'react-native-google-fit';

export const connectGoogleFit = async (): Promise<boolean> => {
  const options = {
    scopes: [
      Scopes.FITNESS_ACTIVITY_READ,
      Scopes.FITNESS_BODY_READ,
      Scopes.FITNESS_NUTRITION_READ,
    ],
  };
  
  try {
    const authResult = await GoogleFit.authorize(options);
    if (authResult.success) {
      console.log("Połączono z Google Fit!");
      return true;
    } else {
      console.warn("Autoryzacja odrzucona przez użytkownika:", authResult.message);
      return false;
    }
  } catch (error) {
    console.error("Błąd krytyczny Google Fit:", error);
    return false;
  }
};

export const getSyncedSteps = async (): Promise<number> => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  
  try {
    const res = await GoogleFit.getDailyStepCountSamples({
      startDate: start.toISOString(),
      endDate: end.toISOString(),
    });
    
    if (res.length > 0) {
      // Sumowanie pobranych próbek kroków
      const todaySteps = res.filter(item => item.source === "com.google.android.gms:estimated_steps");
      return todaySteps[0]?.steps[0]?.value || 0;
    }
    return 0;
  } catch (err) {
    return 0;
  }
};`
    }
  };

  return (
    <div id="integrations-screen" className="flex-1 p-5 space-y-5 select-none text-gray-300 relative bg-zinc-950">
      
      {/* GLOWING NOTIFICATION POPUP */}
      <AnimatePresence>
        {customNotification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-24 left-6 right-6 p-4 rounded-2xl bg-zinc-900 border-2 border-brand-orange text-white text-xs font-bold text-center shadow-xl shadow-brand-orange-dark/20 z-50 flex items-center justify-center gap-2"
          >
            <Zap className="text-brand-orange animate-bounce" size={14} />
            <span>{customNotification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOP GLOW HEADER */}
      <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-[2rem] flex items-start gap-3.5 relative overflow-hidden shadow-lg ring-1 ring-brand-orange/25">
        <div className="absolute top-[-20%] right-[-10%] w-24 h-24 rounded-full bg-brand-orange/10 blur-xl pointer-events-none" />
        <div className="w-12 h-12 rounded-2xl bg-brand-orange/10 border border-brand-orange/30 flex items-center justify-center text-brand-orange">
          <Activity size={22} className="animate-pulse" />
        </div>
        <div className="space-y-0.5">
          <h3 className="text-xs font-black text-brand-orange uppercase tracking-widest">Natywny Most Integracyjny</h3>
          <p className="text-[10px] text-gray-400 leading-normal font-semibold">
            Synchronizuj swoje codzienne kroki, aktywność oraz sen z systemów iOS i Android bezpośrednio do statystyk wyzwania.
          </p>
        </div>
      </div>

      {/* TAB SELECTOR */}
      <div className="flex bg-black p-1 rounded-2xl border border-zinc-800 justify-between gap-1">
        <button
          onClick={() => setActiveTab("sync")}
          className={`flex-1 py-2.5 text-[9px] font-black uppercase rounded-xl transition-all ${
            activeTab === "sync" ? "bg-brand-orange text-black font-black shadow-lg shadow-brand-orange/20" : "text-gray-400 hover:text-white"
          }`}
        >
          Stan Integracji
        </button>
        <button
          onClick={() => setActiveTab("code")}
          className={`flex-1 py-2.5 text-[9px] font-black uppercase rounded-xl transition-all ${
            activeTab === "code" ? "bg-brand-orange text-black font-black shadow-lg shadow-brand-orange/20" : "text-gray-400 hover:text-white"
          }`}
        >
          Kod Mostka Mobile
        </button>
        <button
          onClick={() => setActiveTab("spec")}
          className={`flex-1 py-2.5 text-[9px] font-black uppercase rounded-xl transition-all ${
            activeTab === "spec" ? "bg-brand-orange text-black font-black shadow-lg shadow-brand-orange/20" : "text-gray-400 hover:text-white"
          }`}
        >
          Specyfikacja
        </button>
      </div>

      {/* TAB 1: INTEGRATION DASHBOARD */}
      {activeTab === "sync" && (
        <div className="space-y-4">
          
          {/* SYNC ENGINE TRIGGER CARD */}
          <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-3xl space-y-4 shadow-md text-center">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Centralny silnik synchronizacji</h4>
            
            <div className="flex justify-center items-center gap-8 py-2">
              <div className="text-center space-y-1">
                <span className="text-[10px] text-gray-500 font-bold block uppercase">Kroki dziś</span>
                <span className="text-2xl font-black font-mono text-brand-orange">
                  {state.syncedStepsToday ? state.syncedStepsToday.toLocaleString('pl-PL') : "—"}
                </span>
              </div>
              <div className="w-[1px] h-10 bg-zinc-800" />
              <div className="text-center space-y-1">
                <span className="text-[10px] text-gray-500 font-bold block uppercase">Kalorie Fit</span>
                <span className="text-2xl font-black font-mono text-brand-orange">
                  {state.syncedCaloriesToday ? `${state.syncedCaloriesToday} kcal` : "—"}
                </span>
              </div>
            </div>

            <button
              onClick={runSyncSimulation}
              disabled={isSyncing}
              className={`w-full py-4 px-3 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-2 uppercase tracking-widest ${
                isSyncing 
                  ? "bg-zinc-800 text-zinc-500 cursor-not-allowed" 
                  : "bg-gradient-to-r from-brand-orange to-amber-500 text-black hover:shadow-lg hover:shadow-brand-orange/25 font-black"
              }`}
            >
              <RefreshCw size={14} className={isSyncing ? "animate-spin" : ""} />
              <span>{isSyncing ? "Pobieranie danych..." : "Synchronizuj Dane Teraz"}</span>
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[8px] text-gray-500 font-bold uppercase font-mono">
              <span>Ostatni odczyt:</span>
              <span className="text-gray-400">
                {state.appleHealthLastSync || state.googleFitLastSync || "nigdy"}
              </span>
            </div>
          </div>

          {/* CHANNELS: APPLE & GOOGLE */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Dostępne platformy</h3>
            
            {/* APPLE HEALTH */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-4.5 flex items-center justify-between shadow-sm hover:border-zinc-700 transition-all">
              <div className="flex items-center gap-3.5">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center border transition-all ${
                  state.appleHealthConnected 
                    ? "bg-red-500/10 border-red-500/30 text-red-500" 
                    : "bg-zinc-950 border-zinc-800 text-gray-500"
                }`}>
                  <Heart size={20} fill={state.appleHealthConnected ? "#ef4444" : "transparent"} />
                </div>
                <div>
                  <h4 className="text-xs font-black text-white">Apple Zdrowie (iOS)</h4>
                  <p className="text-[9px] text-gray-400 font-medium">Kroki, Analiza snu, Aktywny metabolizm</p>
                  <p className="text-[8px] mt-0.5 font-bold uppercase font-mono">
                    Status: <span className={state.appleHealthConnected ? "text-emerald-400" : "text-amber-500"}>
                      {state.appleHealthConnected ? "POŁĄCZONO" : "ODŁĄCZONO"}
                    </span>
                  </p>
                </div>
              </div>

              {state.appleHealthConnected ? (
                <button
                  onClick={() => handleDisconnect("apple")}
                  className="py-1.5 px-3 bg-zinc-950 border border-zinc-800 hover:border-red-500/30 text-red-400 text-[8px] font-extrabold uppercase rounded-lg transition-all"
                >
                  Odłącz
                </button>
              ) : (
                <button
                  onClick={startConnectingApple}
                  className="py-1.5 px-3.5 bg-brand-orange hover:bg-brand-orange-hover text-black font-black text-[9px] uppercase rounded-lg shadow-sm transition-all"
                >
                  Połącz
                </button>
              )}
            </div>

            {/* GOOGLE FIT */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-4.5 flex items-center justify-between shadow-sm hover:border-zinc-700 transition-all">
              <div className="flex items-center gap-3.5">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center border transition-all ${
                  state.googleFitConnected 
                    ? "bg-blue-500/10 border-blue-500/30 text-blue-400" 
                    : "bg-zinc-950 border-zinc-800 text-gray-500"
                }`}>
                  <Activity size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-black text-white">Google Fit (Android)</h4>
                  <p className="text-[9px] text-gray-400 font-medium">Aktywność, Licznik kroków, Spalone kalorie</p>
                  <p className="text-[8px] mt-0.5 font-bold uppercase font-mono">
                    Status: <span className={state.googleFitConnected ? "text-emerald-400" : "text-amber-500"}>
                      {state.googleFitConnected ? "POŁĄCZONO" : "ODŁĄCZONO"}
                    </span>
                  </p>
                </div>
              </div>

              {state.googleFitConnected ? (
                <button
                  onClick={() => handleDisconnect("google")}
                  className="py-1.5 px-3 bg-zinc-950 border border-zinc-800 hover:border-red-500/30 text-red-400 text-[8px] font-extrabold uppercase rounded-lg transition-all"
                >
                  Odłącz
                </button>
              ) : (
                <button
                  onClick={startConnectingGoogle}
                  className="py-1.5 px-3.5 bg-brand-orange hover:bg-brand-orange-hover text-black font-black text-[9px] uppercase rounded-lg shadow-sm transition-all"
                >
                  Połącz
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EXPORTABLE REACT NATIVE CODE */}
      {activeTab === "code" && (
        <div className="space-y-4">
          <div className="bg-zinc-900 border border-zinc-800 p-4.5 rounded-3xl space-y-1.5">
            <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
              <Terminal size={14} className="text-brand-orange" />
              <span>Zbuduj natywne mostki</span>
            </h4>
            <p className="text-[10px] text-gray-400 leading-normal font-semibold">
              Wybierz moduł kodu poniżej i skopiuj go bezpośrednio do swojego projektu mobilnego React Native (Expo) w celu synchronizacji sensorów smartfona!
            </p>
          </div>

          {/* Module Selector */}
          <div className="flex gap-2.5">
            {Object.keys(codeFiles).map((fileKey) => (
              <button
                key={fileKey}
                onClick={() => setActiveCodeFile(fileKey)}
                className={`py-2 px-3 rounded-xl text-[10px] font-bold font-mono border transition-all ${
                  activeCodeFile === fileKey
                    ? "bg-brand-orange/10 border-brand-orange text-brand-orange font-bold"
                    : "bg-zinc-950 border-zinc-850 text-gray-400 hover:text-white"
                }`}
              >
                📄 {fileKey}
              </button>
            ))}
          </div>

          {/* Source Code Box */}
          <div className="bg-zinc-950 border border-zinc-850 rounded-2xl overflow-hidden relative">
            <div className="bg-zinc-900 px-4 py-2 flex justify-between items-center border-b border-zinc-850">
              <span className="text-[9px] font-mono text-gray-400 font-bold uppercase">
                {codeFiles[activeCodeFile].path}
              </span>
              <button
                onClick={() => handleCopy(codeFiles[activeCodeFile].code, activeCodeFile)}
                className="bg-brand-orange text-black font-black text-[8px] px-2.5 py-1 rounded flex items-center gap-1 hover:bg-brand-orange-hover transition-all"
              >
                {copiedCode === activeCodeFile ? <Check size={10} /> : <Copy size={10} />}
                <span>{copiedCode === activeCodeFile ? "Skopiowano!" : "Kopiuj kod"}</span>
              </button>
            </div>
            <pre className="p-4 text-[9px] text-brand-orange overflow-x-auto max-h-80 font-mono leading-relaxed bg-black/60 select-all">
              {codeFiles[activeCodeFile].code}
            </pre>
          </div>
        </div>
      )}

      {/* TAB 3: SPECIFICATIONS */}
      {activeTab === "spec" && (
        <div className="space-y-4">
          <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-3xl space-y-4">
            <h4 className="text-xs font-black text-white uppercase tracking-wider">Pakiety i uprawnienia mobilne</h4>
            
            <div className="space-y-3 text-[10px] text-gray-400 font-medium leading-relaxed">
              <p>
                Aby połączyć się z Apple Health na iOS oraz Google Fit na Androidzie w aplikacji mobilnej, musisz zainstalować te zależności i dodać odpowiednie wpisy do konfiguracji systemu:
              </p>

              <div className="space-y-1">
                <span className="text-[9px] text-brand-orange font-mono font-black uppercase">Wymagane pakiety:</span>
                <pre className="bg-zinc-950 p-2.5 rounded-xl text-[9px] text-amber-500 font-mono border border-zinc-850 select-all">
                  npm install react-native-health{"\n"}
                  npm install react-native-google-fit
                </pre>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] text-brand-orange font-mono font-black uppercase">iOS Info.plist (Uprawnienia):</span>
                <pre className="bg-zinc-950 p-2.5 rounded-xl text-[8px] text-amber-500 font-mono border border-zinc-850 overflow-x-auto">
{`<key>NSHealthShareUsageDescription</key>
<string>Chcemy odczytywać Twoje kroki i sen, aby automatycznie aktualizować Twoje postępy w letnim wyzwaniu Glow-Up.</string>
<key>NSHealthUpdateUsageDescription</key>
<string>Zapisywanie logów nawodnienia do Apple Health.</string>`}
                </pre>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] text-brand-orange font-mono font-black uppercase">Android AndroidManifest.xml:</span>
                <pre className="bg-zinc-950 p-2.5 rounded-xl text-[8px] text-amber-500 font-mono border border-zinc-850 overflow-x-auto">
{`<uses-permission android:name="android.permission.ACTIVITY_RECOGNITION" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AUTH CONNECTION MODAL (NO WINDOW.PROMPT!) */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-zinc-900 border-2 border-brand-orange/60 p-6 rounded-[2.5rem] w-full max-w-sm space-y-6 text-center relative shadow-2xl"
            >
              <div className="absolute top-[-25%] left-1/2 transform -translate-x-1/2 w-20 h-20 rounded-full bg-brand-orange/10 border-2 border-brand-orange flex items-center justify-center text-brand-orange">
                {showAuthModal === "apple" ? <Heart size={32} fill="#ff6a00" /> : <Activity size={32} />}
              </div>

              <div className="pt-4 space-y-1.5">
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  {showAuthModal === "apple" ? "Autoryzacja Apple HealthKit" : "Autoryzacja Google Fit API"}
                </h3>
                <p className="text-[10px] text-gray-400">
                  Wyraź zgodę na dostęp aplikacji <strong>Summer Glow-Up 2026</strong> do odczytu następujących parametrów życiowych:
                </p>
              </div>

              <div className="bg-black/60 p-4 rounded-2xl text-left space-y-2.5 text-[11px] font-bold text-gray-300 border border-zinc-800">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400">✓</span>
                  <span>Dzienna liczba wykonanych kroków</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400">✓</span>
                  <span>Aktywny metabolizm (spalone kalorie)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400">✓</span>
                  <span>Długość i głębokość snu (Sleep Analysis)</span>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={() => setShowAuthModal(null)}
                  className="flex-1 py-3 bg-zinc-950 hover:bg-zinc-800 rounded-xl text-xs font-black text-gray-400 transition-all border border-zinc-850 uppercase tracking-wider"
                >
                  Anuluj
                </button>
                <button
                  onClick={completeAuth}
                  className="flex-1 py-3 bg-brand-orange hover:bg-brand-orange-hover text-black font-black text-xs rounded-xl transition-all shadow-lg uppercase tracking-widest"
                >
                  Zezwól
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
