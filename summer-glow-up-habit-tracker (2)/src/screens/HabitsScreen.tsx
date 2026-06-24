/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { UserState, Habit } from "../types";
import { Sparkles, Flame, Plus, Check, CheckSquare, X, AlertCircle, Trophy, Shield } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getTodayDateString } from "../state/userState";

interface HabitsScreenProps {
  state: UserState;
  onLogHabitDay: (habitId: string, status: 'full' | 'partial' | 'failed') => void;
  onAddCustomHabit: (name: string, category: 'fitness' | 'dieta' | 'uroda' | 'mental') => void;
}

export default function HabitsScreen({
  state,
  onLogHabitDay,
  onAddCustomHabit
}: HabitsScreenProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newHabitName, setNewHabitName] = useState("");
  const [newHabitCategory, setNewHabitCategory] = useState<'fitness' | 'dieta' | 'uroda' | 'mental'>("fitness");

  const todayStr = getTodayDateString();

  const handleAddHabit = () => {
    if (!newHabitName.trim()) return;
    onAddCustomHabit(newHabitName, newHabitCategory);
    setNewHabitName("");
    setShowAddModal(false);
  };

  return (
    <div id="habits-screen" className="flex-1 p-5 space-y-5 select-none relative bg-zinc-950 text-white">
      
      {/* EXPLANATORY HEADER CARD FOR SOFT STREAKS IN ORANGE & BLACK */}
      <div className="bg-zinc-900 border border-brand-orange/30 p-5 rounded-[2rem] space-y-2 ring-1 ring-brand-orange/10 shadow-lg relative overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-16 h-16 rounded-full bg-brand-orange/10 blur-xl pointer-events-none" />
        <h3 className="text-xs font-black text-brand-orange uppercase tracking-widest flex items-center gap-1.5">
          <Sparkles size={14} className="animate-spin text-brand-orange" style={{ animationDuration: '4s' }} />
          <span>Zasada Miękkiej Serii (Soft Streak) 🛡️</span>
        </h3>
        <p className="text-[10px] text-gray-300 leading-normal font-semibold">
          Nie musisz być idealny każdego dnia! W naszej aplikacji ukończenie nawyku na poziomie <strong className="text-brand-orange">70% (częściowym)</strong> również chroni Twoją serię (streak) przed wyzerowaniem! Liczy się konsekwencja, a nie chora presja.
        </p>
      </div>

      {/* HABITS HEADER */}
      <div className="flex justify-between items-center">
        <h2 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Twoje Nawykowe Cele</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-brand-orange/10 hover:bg-brand-orange/20 border border-brand-orange/30 text-brand-orange text-[10px] font-black px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 uppercase tracking-wider"
        >
          <Plus size={12} />
          <span>Dodaj Nawyk</span>
        </button>
      </div>

      {/* LIST OF HABITS */}
      <div className="space-y-4">
        {state.habits.map((habit) => {
          const currentStatus = habit.loggedDays[todayStr];
          
          return (
            <div 
              key={habit.id}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 space-y-4 shadow-md hover:border-brand-orange/20 ring-1 ring-brand-orange/5 transition-all"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xs font-black text-white">{habit.name}</h3>
                  <span className={`text-[8px] font-extrabold uppercase px-2 py-0.5 rounded font-mono mt-1.5 inline-block ${
                    habit.category === "fitness" ? "bg-orange-500/10 text-brand-orange border border-brand-orange/20" :
                    habit.category === "dieta" ? "bg-amber-500/10 text-amber-300 border border-amber-500/20" :
                    habit.category === "uroda" ? "bg-cyan-500/10 text-cyan-300 border border-cyan-500/20" :
                    "bg-purple-500/10 text-purple-300 border border-purple-500/20"
                  }`}>
                    {habit.category}
                  </span>
                </div>

                {/* STREAK BADGE */}
                <div className="flex items-center gap-1.5 bg-brand-orange/10 px-3 py-1.5 rounded-2xl border border-brand-orange/30 shadow-md">
                  <Flame size={14} className="text-brand-orange animate-pulse" />
                  <div className="text-right">
                    <p className="text-[10px] font-black font-mono text-brand-orange leading-none">{habit.currentStreak} dni</p>
                    <p className="text-[7px] text-zinc-500 font-bold uppercase mt-0.5">rekord: {habit.maxStreak}</p>
                  </div>
                </div>
              </div>

              {/* LOGGING CONTROLS */}
              <div className="space-y-2.5">
                <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block">Dzisiejszy Status Nawyku:</span>
                
                <div className="grid grid-cols-3 gap-2">
                  {/* FULL SUCCESS */}
                  <button
                    onClick={() => onLogHabitDay(habit.id, 'full')}
                    className={`py-2 px-1.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                      currentStatus === 'full'
                        ? "bg-brand-orange text-black font-extrabold shadow-sm border-brand-orange"
                        : "bg-zinc-950 border-zinc-850 text-gray-400 hover:border-zinc-700"
                    }`}
                  >
                    <Trophy size={16} />
                    <span className="text-[9px] font-black">100% Ok</span>
                  </button>

                  {/* PARTIAL SUCCESS (SOFT STREAK) */}
                  <button
                    onClick={() => onLogHabitDay(habit.id, 'partial')}
                    className={`py-2 px-1.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                      currentStatus === 'partial'
                        ? "bg-amber-500/20 border-brand-orange/80 text-brand-orange font-extrabold shadow-sm"
                        : "bg-zinc-950 border-zinc-850 text-gray-400 hover:border-zinc-700"
                    }`}
                  >
                    <Shield size={16} />
                    <span className="text-[9px] font-black">70% Miękka</span>
                  </button>

                  {/* FAILED */}
                  <button
                    onClick={() => onLogHabitDay(habit.id, 'failed')}
                    className={`py-2 px-1.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                      currentStatus === 'failed'
                        ? "bg-red-500/20 border-red-500 text-red-300 font-extrabold shadow-sm"
                        : "bg-zinc-950 border-zinc-850 text-gray-400 hover:border-zinc-700"
                    }`}
                  >
                    <X size={16} />
                    <span className="text-[9px] font-black">Porażka</span>
                  </button>
                </div>

                {/* VISUAL FEEDBACK BOX FOR SOFT STREAK LOGGING */}
                {currentStatus === 'partial' && (
                  <p className="text-[9px] text-brand-orange text-center font-bold mt-1">
                    🛡️ Seria uratowana na poziomie 70%! Twoja passa płonie bez przeszkód!
                  </p>
                )}
                {currentStatus === 'full' && (
                  <p className="text-[9px] text-emerald-400 text-center font-bold mt-1">
                    🏆 Pełny sukces! Maksymalny bonus punktowy dodany!
                  </p>
                )}
                {currentStatus === 'failed' && (
                  <p className="text-[9px] text-red-400 text-center font-bold mt-1">
                    ⚠️ Zapisałeś porażkę. Twoja seria spadnie. Możesz ją uleczyć w zakładce Tarcza!
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL: ADD CUSTOM HABIT */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-zinc-900 border-2 border-brand-orange/40 p-6 rounded-[2.5rem] w-full max-w-sm space-y-5 shadow-2xl"
            >
              <div className="text-center">
                <h3 className="text-base font-black text-white uppercase tracking-wider">Nowy cel transformacji</h3>
                <p className="text-[10px] text-zinc-400 mt-1 uppercase tracking-widest">Ustal swój własny cel letni.</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block">Nazwa nawyku:</label>
                  <input
                    type="text"
                    value={newHabitName}
                    onChange={(e) => setNewHabitName(e.target.value)}
                    placeholder="Np. Zimny prysznic, Czytanie książki..."
                    className="w-full bg-black/60 border border-zinc-800 px-4 py-3 rounded-xl text-xs text-white focus:border-brand-orange focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block">Kategoria:</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["fitness", "dieta", "uroda", "mental"] as const).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setNewHabitCategory(cat)}
                        className={`py-2 px-2 rounded-lg text-[10px] font-extrabold border uppercase transition-all ${
                          newHabitCategory === cat 
                            ? "bg-brand-orange text-black border-brand-orange font-black shadow-md" 
                            : "bg-black/40 border-zinc-800 text-gray-400 hover:border-zinc-700"
                        }`}
                      >
                        {cat === "fitness" ? "🏋️ fitness" : cat === "dieta" ? "🍎 dieta" : cat === "uroda" ? "✨ uroda" : "🧠 mental"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 bg-zinc-950 hover:bg-zinc-800 rounded-xl text-xs font-black text-gray-400 transition-all border border-zinc-850 uppercase tracking-wider"
                >
                  Anuluj
                </button>
                <button
                  onClick={handleAddHabit}
                  className="flex-1 py-3 bg-brand-orange text-black font-black text-xs rounded-xl transition-all shadow-md uppercase tracking-widest"
                >
                  Stwórz Nawyk
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
