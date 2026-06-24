/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { UserState } from "../types";
import { Award, Trophy, Star, Shield, HelpCircle, CheckCircle2, Flame } from "lucide-react";

interface GamificationScreenProps {
  state: UserState;
}

export default function GamificationScreen({ state }: GamificationScreenProps) {
  
  // Custom Dynamic Rank Titles based on user level
  const getRankTitle = (lvl: number): { name: string, emoji: string, color: string } => {
    if (lvl <= 2) return { name: "Zaspany Kokon", emoji: "🐛", color: "text-zinc-400" };
    if (lvl <= 4) return { name: "Budzący się Pączek", emoji: "🌱", color: "text-amber-500" };
    if (lvl <= 7) return { name: "Poranna Rosa", emoji: "💧", color: "text-cyan-400" };
    if (lvl <= 10) return { name: "Promienny Letnik", emoji: "☀️", color: "text-brand-orange" };
    return { name: "Cesarz Letniego Glow-Upu", emoji: "👑", color: "text-brand-orange drop-shadow-[0_0_10px_rgba(255,106,0,0.6)]" };
  };

  const rank = getRankTitle(state.level);

  // Challenges structure
  const activeChallenges = [
    {
      id: "c1",
      title: "Wodny Wojownik 💧",
      description: "Nawadniaj organizm przez 5 dni z rzędu na poziomie celu.",
      progress: Math.min(Object.values(state.checkIns).filter(c => c.hydrationLiters >= (state.profile?.dailyWaterTarget || 2)).length, 5),
      target: 5,
      xpReward: 150
    },
    {
      id: "c2",
      title: "Czysta Cera, Jasny Umysł ✨",
      description: "Ukończ nawyk pielęgnacyjny 4 razy w tym tygodniu.",
      progress: Math.min(state.habits.find(h => h.id === "h1")?.currentStreak || 2, 4),
      target: 4,
      xpReward: 100
    },
    {
      id: "c3",
      title: "Mistrz Konsekwencji 🔥",
      description: "Utrzymaj główną serię (streak) przez co najmniej 3 dni.",
      progress: Math.min(state.mainStreak, 3),
      target: 3,
      xpReward: 200
    }
  ];

  return (
    <div id="gamification-screen" className="flex-1 p-5 space-y-5 select-none relative bg-zinc-950 text-white">
      
      {/* TIER RANK AVATAR CARD */}
      <div className="bg-zinc-900 border border-brand-orange/20 p-6 rounded-[2.5rem] text-center space-y-4 shadow-lg relative overflow-hidden ring-1 ring-brand-orange/10">
        <div className="absolute top-[-20%] left-[-10%] w-24 h-24 rounded-full bg-brand-orange/5 blur-2xl pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] w-24 h-24 rounded-full bg-brand-orange/5 blur-2xl pointer-events-none" />

        <div className="w-18 h-18 rounded-full bg-brand-orange/10 border-2 border-brand-orange mx-auto flex items-center justify-center shadow-xl shadow-brand-orange-dark/15">
          <span className="text-3xl select-none">{rank.emoji}</span>
        </div>

        <div className="space-y-1">
          <p className="text-[9px] text-zinc-500 font-extrabold uppercase tracking-widest">Ranga Letnia</p>
          <h2 className={`text-base font-black ${rank.color} tracking-wide`}>{rank.name}</h2>
          <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
            Poziom <span className="text-brand-orange font-mono font-black text-xs">{state.level}</span>
          </p>
        </div>

        {/* XP Progress Bar */}
        <div className="space-y-1.5 max-w-xs mx-auto">
          <div className="flex justify-between text-[8px] text-zinc-500 font-bold uppercase tracking-wider">
            <span>{state.xp} / {state.nextLevelXp} XP</span>
            <span>{state.nextLevelXp - state.xp} XP do poziomu {state.level + 1}</span>
          </div>
          <div className="w-full h-2 bg-black rounded-full overflow-hidden border border-zinc-850">
            <div 
              className="h-full bg-brand-orange transition-all duration-500 rounded-full"
              style={{ width: `${(state.xp / state.nextLevelXp) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* ACTIVE CHALLENGES */}
      <div className="space-y-3.5">
        <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
          <Trophy size={14} className="text-brand-orange" />
          <span>Wyzwania Sezonowe</span>
        </h3>

        <div className="space-y-3">
          {activeChallenges.map((challenge) => {
            const isCompleted = challenge.progress >= challenge.target;
            return (
              <div 
                key={challenge.id}
                className={`p-5 rounded-3xl border transition-all ${
                  isCompleted 
                    ? "bg-emerald-950/20 border-emerald-500/20 shadow-md ring-1 ring-emerald-500/10" 
                    : "bg-zinc-900 border border-zinc-800 hover:border-brand-orange/20 ring-1 ring-brand-orange/5"
                }`}
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <h4 className={`text-xs font-black ${isCompleted ? "text-emerald-400 line-through" : "text-white"}`}>
                      {challenge.title}
                    </h4>
                    <p className="text-[10px] text-zinc-400 leading-normal font-semibold">{challenge.description}</p>
                  </div>

                  {isCompleted ? (
                    <div className="bg-emerald-500/10 text-emerald-400 text-[8px] font-black px-2.5 py-1 rounded-full flex items-center gap-0.5 whitespace-nowrap uppercase tracking-wider border border-emerald-500/20">
                      <CheckCircle2 size={10} />
                      <span>+ {challenge.xpReward} XP</span>
                    </div>
                  ) : (
                    <span className="text-[8px] text-brand-orange font-extrabold font-mono whitespace-nowrap bg-brand-orange/10 px-2.5 py-1 rounded-full border border-brand-orange/20 uppercase tracking-wider">
                      +{challenge.xpReward} XP
                    </span>
                  )}
                </div>

                {/* Progress bar */}
                <div className="mt-3.5 space-y-1.5">
                  <div className="flex justify-between text-[8px] text-zinc-500 font-bold uppercase tracking-wider">
                    <span>Postęp wyzwania</span>
                    <span>{challenge.progress} / {challenge.target}</span>
                  </div>
                  <div className="w-full h-2 bg-black rounded-full overflow-hidden border border-zinc-850">
                    <div 
                      className={`h-full transition-all duration-300 rounded-full ${isCompleted ? "bg-emerald-500" : "bg-brand-orange"}`}
                      style={{ width: `${(challenge.progress / challenge.target) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* REWARDS RULEBOOK QUICK TIPS */}
      <div className="bg-zinc-900 border border-zinc-800 p-4.5 rounded-3xl text-[10px] text-gray-300 space-y-2 leading-relaxed">
        <h4 className="font-black text-brand-orange uppercase tracking-widest text-[9px]">Jak zdobywać XP i Tarcze?</h4>
        <ul className="list-disc list-inside space-y-1.5 font-bold text-zinc-400">
          <li>Ukończenie mikro-zadania: <span className="text-white">10-25 XP</span></li>
          <li>Ukończenie dziennego raportu Check-In: <span className="text-white">30 XP</span></li>
          <li>Perfekcyjny dzień (100% zadań): <span className="text-white">+15 XP bonusa</span></li>
          <li>Nawyk (100%): <span className="text-white">+10 XP</span> / Miękka seria (70%): <span className="text-white">+5 XP</span></li>
          <li>Każdy wyższy poziom dodaje <span className="text-brand-orange">1 Tarczę Odrodzenia 🛡️</span>!</li>
        </ul>
      </div>
    </div>
  );
}
