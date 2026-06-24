/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { UserProfile } from "../types";
import { Flame, Sparkles, Smile, Dumbbell, ShieldAlert, Waves, Scale } from "lucide-react";
import { motion } from "motion/react";

interface OnboardingScreenProps {
  onComplete: (profile: UserProfile) => void;
  isGeneratingPlan: boolean;
}

export default function OnboardingScreen({ onComplete, isGeneratingPlan }: OnboardingScreenProps) {
  const [step, setStep] = useState(1);
  const [age, setAge] = useState<number>(22);
  const [gender, setGender] = useState<string>("Kobieta");
  const [goals, setGoals] = useState<string[]>(["Sylwetka marzeń", "Promienna cera"]);
  const [fitnessLevel, setFitnessLevel] = useState<string>("Początkujący");
  const [sleepHours, setSleepHours] = useState<number>(7);
  const [dietType, setDietType] = useState<string>("Zbilansowana");
  const [badHabits, setBadHabits] = useState<string[]>(["Telefon przed snem", "Zbyt mało wody"]);
  const [dailyWaterTarget, setDailyWaterTarget] = useState<number>(2.0);
  const [startingWeight, setStartingWeight] = useState<number>(72);
  const [targetWeight, setTargetWeight] = useState<number>(65);

  const availableGoals = [
    { name: "Sylwetka marzeń", emoji: "💪", desc: "Zrzucenie tkanki tłuszczowej i ujędrnienie" },
    { name: "Promienna cera", emoji: "✨", desc: "Nawilżenie skóry, redukcja trądziku" },
    { name: "Lepszy sen", emoji: "😴", desc: "Głęboki sen, regeneracja i energia" },
    { name: "Zdrowe odżywianie", emoji: "🥗", desc: "Koniec z podjadaniem, czystsza dieta" },
    { name: "Więcej energii", emoji: "⚡", desc: "Pozbycie się ciągłego zmęczenia" }
  ];

  const availableBadHabits = [
    { name: "Telefon przed snem", emoji: "📱", desc: "Promieniowanie niebieskiego światła" },
    { name: "Podjadanie w nocy", emoji: "🍕", desc: "Zaburzanie metabolizmu podczas snu" },
    { name: "Zbyt mało wody", emoji: "☕", desc: "Odwodniona cera i spadek energii" },
    { name: "Słodycze i fastfoody", emoji: "🍩", desc: "Gwałtowne skoki insuliny, wypryski" },
    { name: "Brak ruchu", emoji: "🛋️", desc: "Słabsza kondycja i gorsze krążenie" }
  ];

  const toggleGoal = (name: string) => {
    if (goals.includes(name)) {
      setGoals(goals.filter(g => g !== name));
    } else {
      setGoals([...goals, name]);
    }
  };

  const toggleBadHabit = (name: string) => {
    if (badHabits.includes(name)) {
      setBadHabits(badHabits.filter(h => h !== name));
    } else {
      setBadHabits([...badHabits, name]);
    }
  };

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      onComplete({
        age,
        gender,
        goals,
        fitnessLevel,
        sleepHours,
        dietType,
        badHabits,
        dailyWaterTarget,
        startingWeight,
        targetWeight
      });
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  return (
    <div id="onboarding-screen" className="flex-1 flex flex-col p-6 justify-between select-none relative bg-zinc-950 text-white min-h-[90vh]">
      
      {/* Upper Logo / Slogan Header */}
      <div className="text-center pt-2 pb-5">
        <div className="flex items-center justify-center gap-1.5">
          <Sparkles className="animate-pulse text-brand-orange" size={20} />
          <span className="font-extrabold tracking-widest text-sm text-brand-orange drop-shadow-[0_0_8px_rgba(255,106,0,0.4)]">
            SUMMER GLOW-UP 2026
          </span>
        </div>
        <p className="text-[10px] text-zinc-500 uppercase tracking-widest mt-1 font-bold">Kreator Letniej Metamorfozy</p>
      </div>

      {/* Onboarding Progress Indicators */}
      <div className="flex justify-center gap-2 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <div 
            key={i}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              step === i 
                ? "w-8 bg-brand-orange" 
                : step > i 
                ? "w-3 bg-brand-orange/40" 
                : "w-2 bg-zinc-800"
            }`}
          />
        ))}
      </div>

      {/* Onboarding Content Switcher */}
      <div className="flex-1 flex flex-col justify-center">
        {step === 1 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="text-center">
              <h1 className="text-xl font-black text-white tracking-tight uppercase">Powiedz nam o sobie!</h1>
              <p className="text-xs text-zinc-400 mt-1">Stworzymy plan transformacji ściśle dopasowany do Twojego wieku.</p>
            </div>

            {/* Age Choice */}
            <div className="space-y-2 bg-zinc-900 border border-brand-orange/20 p-5 rounded-3xl shadow-lg ring-1 ring-brand-orange/5">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-zinc-300">Twój wiek:</span>
                <span className="text-lg font-black text-brand-orange font-mono">{age} lat</span>
              </div>
              <input 
                type="range" 
                min="13" 
                max="60" 
                value={age} 
                onChange={(e) => setAge(parseInt(e.target.value))}
                className="w-full accent-brand-orange" 
              />
              <div className="flex justify-between text-[10px] text-zinc-500 font-bold font-mono">
                <span>13 lat</span>
                <span>30 lat</span>
                <span>60 lat</span>
              </div>
            </div>

            {/* Gender Choice */}
            <div className="space-y-2">
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-wider">Twoja płeć:</span>
              <div className="grid grid-cols-3 gap-3">
                {["Kobieta", "Mężczyzna", "Inna"].map((g) => (
                  <button
                    key={g}
                    onClick={() => setGender(g)}
                    className={`py-3.5 px-2 rounded-2xl text-xs font-bold border transition-all ${
                      gender === g 
                        ? "bg-brand-orange text-black border-brand-orange shadow-md" 
                        : "bg-zinc-900 border-zinc-850 text-zinc-400 hover:border-zinc-800"
                    }`}
                  >
                    {g === "Kobieta" ? "👩 Kobieta" : g === "Mężczyzna" ? "👨 Mężczyzna" : "⚧️ Inna"}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="text-center mb-2">
              <h1 className="text-xl font-black text-white tracking-tight uppercase">Letnie Cele</h1>
              <p className="text-xs text-zinc-400 mt-1">Wybierz cele swojej metamorfozy (Zaznacz przynajmniej jeden)</p>
            </div>

            <div className="space-y-2.5 overflow-y-auto max-h-[340px] pr-1">
              {availableGoals.map((g) => {
                const isSelected = goals.includes(g.name);
                return (
                  <div
                    key={g.name}
                    onClick={() => toggleGoal(g.name)}
                    className={`p-4 rounded-3xl border cursor-pointer flex items-center gap-4 transition-all ${
                      isSelected 
                        ? "bg-zinc-900 border-brand-orange ring-1 ring-brand-orange/20 shadow-md" 
                        : "bg-zinc-900/50 border-zinc-850 hover:border-zinc-800"
                    }`}
                  >
                    <span className="text-2xl">{g.emoji}</span>
                    <div className="flex-1">
                      <p className={`text-xs font-black ${isSelected ? "text-brand-orange" : "text-white"}`}>{g.name}</p>
                      <p className="text-[10px] text-zinc-400 mt-0.5 font-semibold">{g.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="text-center mb-1">
              <h1 className="text-xl font-black text-white tracking-tight uppercase">Twój Styl i Waga</h1>
              <p className="text-xs text-zinc-400 mt-1">Ustawienia wyjściowe dla Twojego profilu i licznika wagi.</p>
            </div>

            {/* Fitness Level */}
            <div className="space-y-2">
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-wider">Poziom sprawności fizycznej:</span>
              <div className="grid grid-cols-3 gap-2">
                {["Początkujący", "Średni", "Zaawansowany"].map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setFitnessLevel(lvl)}
                    className={`py-2.5 px-1.5 rounded-xl text-[11px] font-extrabold border transition-all ${
                      fitnessLevel === lvl 
                        ? "bg-brand-orange text-black border-brand-orange font-black shadow-md" 
                        : "bg-zinc-900 border-zinc-850 text-zinc-400 hover:border-zinc-800"
                    }`}
                  >
                    {lvl === "Początkujący" ? "🛋️ Początkujący" : lvl === "Średni" ? "🏃 Średni" : "🏋️ Zaawansowany"}
                  </button>
                ))}
              </div>
            </div>

            {/* Weight inputs */}
            <div className="grid grid-cols-2 gap-3.5 bg-zinc-900 border border-zinc-850 p-4 rounded-3xl">
              <div className="space-y-1">
                <span className="text-[9px] font-black text-zinc-400 uppercase block">Waga startowa (kg)</span>
                <div className="flex items-center gap-1.5 justify-center">
                  <Scale size={14} className="text-brand-orange" />
                  <span className="text-xs font-mono font-black text-brand-orange">{startingWeight} kg</span>
                </div>
                <input 
                  type="range" 
                  min="40" 
                  max="150" 
                  value={startingWeight} 
                  onChange={(e) => setStartingWeight(parseInt(e.target.value))}
                  className="w-full accent-brand-orange" 
                />
              </div>

              <div className="space-y-1">
                <span className="text-[9px] font-black text-zinc-400 uppercase block">Docelowa waga letnia</span>
                <div className="flex items-center gap-1.5 justify-center">
                  <Flame size={14} className="text-brand-orange" />
                  <span className="text-xs font-mono font-black text-brand-orange">{targetWeight} kg</span>
                </div>
                <input 
                  type="range" 
                  min="40" 
                  max="150" 
                  value={targetWeight} 
                  onChange={(e) => setTargetWeight(parseInt(e.target.value))}
                  className="w-full accent-brand-orange" 
                />
              </div>
            </div>

            {/* Diet Type */}
            <div className="space-y-2">
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-wider">Preferowana Dieta:</span>
              <div className="grid grid-cols-2 gap-2">
                {["Zbilansowana", "Wegetariańska", "Keto", "Bez cukru"].map((diet) => (
                  <button
                    key={diet}
                    onClick={() => setDietType(diet)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all ${
                      dietType === diet 
                        ? "bg-brand-orange text-black border-brand-orange font-black shadow-md" 
                        : "bg-zinc-900 border-zinc-850 text-zinc-400 hover:border-zinc-800"
                    }`}
                  >
                    {diet}
                  </button>
                ))}
              </div>
            </div>

            {/* Water Target & Sleep */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="bg-zinc-900 border border-zinc-850 p-4 rounded-3xl text-center">
                <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Cel Nawodnienia:</span>
                <div className="flex items-center justify-center gap-1.5">
                  <Waves className="text-brand-orange animate-pulse" size={14} />
                  <span className="text-sm font-black font-mono text-brand-orange">{dailyWaterTarget}L</span>
                </div>
                <div className="flex gap-2 mt-2">
                  <button 
                    onClick={() => setDailyWaterTarget(Math.max(1.5, dailyWaterTarget - 0.25))}
                    className="flex-1 py-1 text-xs bg-black/40 hover:bg-zinc-800 rounded-lg font-bold border border-zinc-850 text-white"
                  >-</button>
                  <button 
                    onClick={() => setDailyWaterTarget(Math.min(4.0, dailyWaterTarget + 0.25))}
                    className="flex-1 py-1 text-xs bg-black/40 hover:bg-zinc-800 rounded-lg font-bold border border-zinc-850 text-white"
                  >+</button>
                </div>
              </div>

              <div className="bg-zinc-900 border border-zinc-850 p-4 rounded-3xl text-center">
                <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Długość Snu:</span>
                <span className="text-sm font-black text-brand-orange font-mono block">{sleepHours}h / dobę</span>
                <input 
                  type="range" 
                  min="5" 
                  max="10" 
                  value={sleepHours} 
                  onChange={(e) => setSleepHours(parseInt(e.target.value))}
                  className="w-full accent-brand-orange mt-2.5" 
                />
              </div>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="text-center mb-1">
              <h1 className="text-xl font-black text-white tracking-tight uppercase">Złe Nawyki do eliminacji</h1>
              <p className="text-xs text-zinc-400 mt-1">Wybierz przyzwyczajenia, które chcesz wykorzenić w te wakacje.</p>
            </div>

            <div className="space-y-2.5 overflow-y-auto max-h-[300px] pr-1">
              {availableBadHabits.map((h) => {
                const isSelected = badHabits.includes(h.name);
                return (
                  <div
                    key={h.name}
                    onClick={() => toggleBadHabit(h.name)}
                    className={`p-3.5 rounded-3xl border cursor-pointer flex items-center gap-3.5 transition-all ${
                      isSelected 
                        ? "bg-zinc-900 border-brand-orange ring-1 ring-brand-orange/20 shadow-md" 
                        : "bg-zinc-900/50 border-zinc-850 hover:border-zinc-800"
                    }`}
                  >
                    <span className="text-xl">{h.emoji}</span>
                    <div className="flex-1">
                      <p className={`text-xs font-black ${isSelected ? "text-brand-orange" : "text-white"}`}>{h.name}</p>
                      <p className="text-[9px] text-zinc-400 mt-0.5 font-semibold">{h.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>

      {/* Control Buttons */}
      <div className="pt-5 space-y-2">
        <button
          onClick={handleNext}
          disabled={isGeneratingPlan || (step === 2 && goals.length === 0)}
          className={`w-full py-4 rounded-2xl font-black text-xs tracking-widest transition-all duration-300 shadow-lg ${
            isGeneratingPlan
              ? "bg-zinc-900 text-zinc-500 cursor-not-allowed border border-zinc-850"
              : "bg-brand-orange text-black hover:shadow-brand-orange/20 uppercase"
          } flex items-center justify-center gap-1.5`}
        >
          {isGeneratingPlan ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-zinc-800 border-t-brand-orange animate-spin" />
              <span>Generowanie Twojego Planu AI...</span>
            </>
          ) : step === 4 ? (
            <>
              <Sparkles size={16} />
              <span>Stwórz profil i zacznij wyzwanie ➔</span>
            </>
          ) : (
            <span>Dalej ➔</span>
          )}
        </button>

        {step > 1 && (
          <button
            onClick={handleBack}
            disabled={isGeneratingPlan}
            className="w-full py-2 rounded-xl text-xs font-bold text-zinc-500 hover:text-white transition-all text-center uppercase tracking-wider"
          >
            ➔ Wróć do tyłu
          </button>
        )}
      </div>
    </div>
  );
}
