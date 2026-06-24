/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { UserState } from "../types";
import { Shield, Flame, Activity, Check, Heart, HelpCircle, HeartHandshake, AlertTriangle, Coffee } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ConsequencesScreenProps {
  state: UserState;
  onUseShield: () => void;
  onDoEmergencyWorkout: () => void;
}

export default function ConsequencesScreen({
  state,
  onUseShield,
  onDoEmergencyWorkout
}: ConsequencesScreenProps) {
  const [activeExercise, setActiveExercise] = useState<string | null>(null);
  const [mindfulText, setMindfulText] = useState("");
  const [exerciseCompleted, setExerciseCompleted] = useState(false);
  const [isMeditating, setIsMeditating] = useState(false);

  const startRescueExercise = (type: string) => {
    setActiveExercise(type);
    setMindfulText("");
    setExerciseCompleted(false);
    if (type === "meditation") {
      setIsMeditating(true);
      setTimeout(() => {
        setIsMeditating(false);
        setExerciseCompleted(true);
      }, 5000); // 5 seconds simulated fast meditation for prototype
    }
  };

  const handleRescueSubmit = () => {
    onDoEmergencyWorkout();
    setActiveExercise(null);
  };

  return (
    <div id="consequences-screen" className="flex-1 p-5 space-y-5 select-none relative bg-zinc-950 text-white">
      
      {/* SHIELD DISPLAY BANNER */}
      <div className="bg-zinc-900 border border-brand-orange/20 p-6 rounded-[2.5rem] text-center space-y-4 shadow-lg relative overflow-hidden ring-1 ring-brand-orange/10">
        <div className="absolute top-[-30%] left-[-10%] w-24 h-24 rounded-full bg-brand-orange/5 blur-xl pointer-events-none" />
        
        <div className="w-14 h-14 rounded-2xl bg-brand-orange/10 border-2 border-brand-orange flex items-center justify-center mx-auto shadow-md">
          <Shield className="text-brand-orange animate-pulse" size={24} />
        </div>

        <div className="space-y-1">
          <h2 className="text-base font-black text-white uppercase tracking-wider">Tarcze Odrodzenia Serii</h2>
          <p className="text-[10px] text-zinc-400 leading-normal font-semibold">
            Tarcze chronią i automatycznie odbudowują Twoją passę dni (streak) w razie jednodniowego pominięcia!
          </p>
        </div>

        {/* Shields counter */}
        <div className="flex justify-center items-center gap-2 pt-1.5">
          {Array.from({ length: Math.max(state.recoveryShields, 3) }).map((_, idx) => {
            const hasShield = idx < state.recoveryShields;
            return (
              <div 
                key={idx}
                className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all ${
                  hasShield 
                    ? "bg-brand-orange/10 border-brand-orange text-brand-orange scale-110 shadow-lg shadow-brand-orange-dark/15" 
                    : "bg-zinc-950 border-zinc-850 text-zinc-700"
                }`}
              >
                <Heart size={14} fill={hasShield ? "#ff6a00" : "transparent"} stroke={hasShield ? "#ff6a00" : "currentColor"} />
              </div>
            );
          })}
        </div>
        <p className="text-[8px] text-zinc-500 font-extrabold uppercase mt-1">
          Zyskasz kolejną tarczę za każdy awans poziomu! (Lvl +1)
        </p>
      </div>

      {/* RECOVERY MECHANICS ZONE */}
      <div className="space-y-3.5">
        <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
          <HeartHandshake size={14} className="text-brand-orange" />
          <span>Sposoby na uratowanie serii</span>
        </h3>

        <div className="grid grid-cols-1 gap-4">
          {/* ACTION CARD 1: USE RECOVERY SHIELD */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 flex flex-col justify-between space-y-4 shadow-lg">
            <div className="space-y-1">
              <h4 className="text-xs font-black text-white">Użyj tarczy regeneracyjnej 🛡️</h4>
              <p className="text-[10px] text-zinc-400 leading-normal font-semibold">
                Jeżeli Twoja passa wynosi 0 dni z powodu pominięcia logowania, możesz od razu przywrócić ostatnią serię!
              </p>
            </div>
            <button
              onClick={onUseShield}
              disabled={state.recoveryShields <= 0 || state.mainStreak > 0}
              className={`w-full py-3.5 px-3 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-1.5 uppercase tracking-widest ${
                state.mainStreak > 0 
                  ? "bg-zinc-950 border border-zinc-850 text-zinc-600 cursor-not-allowed"
                  : state.recoveryShields > 0
                  ? "bg-brand-orange text-black hover:shadow-lg hover:shadow-brand-orange/20"
                  : "bg-zinc-950 border border-zinc-850 text-zinc-650 cursor-not-allowed"
              }`}
            >
              <Shield size={14} />
              <span>Odzyskaj Serię (1 tarcza)</span>
            </button>
            {state.mainStreak > 0 && (
              <p className="text-[8px] text-brand-orange text-center font-bold">
                Twoja seria jest aktywna ({state.mainStreak} dni) - nie potrzebujesz tarczy!
              </p>
            )}
          </div>

          {/* ACTION CARD 2: QUICK MEDITATION JOURNAL FOR RECOVERY */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 flex flex-col justify-between space-y-4 shadow-lg">
            <div className="space-y-1">
              <h4 className="text-xs font-black text-white">Trening Oddechowo-Refleksyjny 🧘</h4>
              <p className="text-[10px] text-zinc-400 leading-normal font-semibold">
                Uratuj swój dzień, wykonując szybki trening uważności i pisząc krótką refleksję. To przywróci brakującą motywację!
              </p>
            </div>
            
            <button
              onClick={() => startRescueExercise("journal")}
              className="w-full py-3.5 px-3 bg-brand-orange text-black font-black text-xs rounded-2xl transition-all flex items-center justify-center gap-1.5 uppercase tracking-widest shadow-md hover:bg-brand-orange-hover"
            >
              <Activity size={14} />
              <span>Rozpocznij Trening Ratunkowy ➔</span>
            </button>
          </div>
        </div>
      </div>

      {/* CONSEQUENCE HISTORIC LOG */}
      <div className="space-y-2.5">
        <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
          <AlertTriangle size={14} className="text-brand-orange" />
          <span>Dziennik konsekwencji i zdarzeń</span>
        </h3>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-4 max-h-44 overflow-y-auto space-y-2">
          {state.consequences.length > 0 ? (
            state.consequences.map((log) => (
              <div key={log.id} className="p-3 bg-zinc-950 rounded-2xl border border-zinc-850 flex justify-between items-center text-[10px]">
                <div className="space-y-0.5">
                  <p className="text-white font-bold">{log.description}</p>
                  <p className="text-[8px] text-zinc-500 font-mono font-bold">{log.date}</p>
                </div>
                <div className="text-right font-mono">
                  {log.streakLost > 0 && <span className="text-brand-orange font-black">-{log.streakLost} dni serii</span>}
                  {log.scoreLost > 0 && <span className="text-amber-500 font-black">-{log.scoreLost} pkt score</span>}
                  {log.type === 'recovery' && <span className="text-emerald-400 font-bold">✓ Odzyskano</span>}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-6 text-zinc-500 text-[10px] space-y-1.5">
              <Coffee className="mx-auto text-brand-orange" size={16} />
              <p className="font-bold uppercase tracking-wider text-[9px] text-zinc-400">Czysto i zdrowo!</p>
              <p className="text-zinc-500">Brak odnotowanych kar lub pominięć serii.</p>
            </div>
          )}
        </div>
      </div>

      {/* INTERACTIVE POPUP EXERCISE DRAWER */}
      <AnimatePresence>
        {activeExercise && (
          <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-zinc-900 border-2 border-brand-orange/40 p-6 rounded-[2.5rem] w-full max-w-sm space-y-5 shadow-2xl"
            >
              <div className="text-center">
                <h3 className="text-base font-black text-white uppercase tracking-wider">Sesja Ratunkowa Serii 🧘</h3>
                <p className="text-[10px] text-zinc-400 mt-1 uppercase tracking-widest">Zwolnij na moment i odzyskaj skupienie.</p>
              </div>

              {/* Journal Reflection Step */}
              <div className="space-y-3.5">
                <p className="text-[10px] text-zinc-300 leading-normal text-center font-semibold">
                  <strong>Wyzwanie:</strong> Napisz jedno zdanie o tym, co motywuje Cię do letniej transformacji i dlaczego chcesz o siebie zadbać:
                </p>

                <textarea
                  value={mindfulText}
                  onChange={(e) => setMindfulText(e.target.value)}
                  placeholder="Moja motywacja na to lato..."
                  className="w-full h-24 bg-black/60 border border-zinc-800 p-3.5 rounded-2xl text-xs text-white focus:outline-none focus:border-brand-orange"
                />

                <div className="bg-black/60 border border-zinc-800 p-3.5 rounded-2xl text-[9px] text-zinc-400 leading-normal flex items-start gap-2">
                  <span>💡</span>
                  <span className="font-semibold text-zinc-400">Wpisanie szczerej intencji buduje nawyk w korze przedczołowej mózgu, ułatwiając pokonywanie lenistwa.</span>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={() => setActiveExercise(null)}
                  className="flex-1 py-3 bg-zinc-950 hover:bg-zinc-800 rounded-xl text-xs font-black text-gray-400 transition-all border border-zinc-850 uppercase tracking-wider"
                >
                  Anuluj
                </button>
                <button
                  onClick={handleRescueSubmit}
                  disabled={mindfulText.trim().length < 8}
                  className={`flex-1 py-3 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1 uppercase tracking-widest ${
                    mindfulText.trim().length >= 8
                      ? "bg-brand-orange text-black cursor-pointer"
                      : "bg-zinc-950 text-zinc-650 cursor-not-allowed border border-zinc-850"
                  }`}
                >
                  <Check size={14} />
                  <span>Ratuj serię!</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
