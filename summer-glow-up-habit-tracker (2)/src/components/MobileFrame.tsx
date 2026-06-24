/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  Smartphone, 
  Wifi, 
  Battery, 
  Radio, 
  Flame, 
  Sparkles, 
  Calendar, 
  Activity, 
  Trophy, 
  Shield 
} from "lucide-react";

interface MobileFrameProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  showTabs: boolean;
  userLevel: number;
  userXP: number;
  nextLevelXP: number;
  glowUpScore: number;
  onSimulateNextDay?: () => void;
}

export default function MobileFrame({
  children,
  activeTab,
  onTabChange,
  showTabs,
  userLevel,
  userXP,
  nextLevelXP,
  glowUpScore,
  onSimulateNextDay
}: MobileFrameProps) {
  // Current simulated local time
  const currentTime = "07:40";

  return (
    <div id="app-container" className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-0 md:p-6 text-white overflow-hidden font-sans relative">
      
      {/* Background Decorative Ambient Mesh Gradients (Orange/Zinc) */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-brand-orange/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-amber-600/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Main Container - Desktop gets a beautiful phone frame, mobile gets full screen */}
      <div className="w-full max-w-md h-screen md:h-[840px] md:rounded-[3rem] md:border-[8px] md:border-zinc-800 bg-zinc-900 shadow-2xl relative flex flex-col overflow-hidden">
        
        {/* Smartphone Camera Notch */}
        <div className="hidden md:block absolute top-0 left-1/2 transform -translate-x-1/2 w-40 h-7 bg-zinc-950 rounded-b-2xl z-50">
          <div className="absolute left-[30%] top-2 w-3 h-3 rounded-full bg-zinc-900 border border-zinc-850" />
          <div className="absolute right-[30%] top-2.5 w-10 h-1.5 rounded-full bg-zinc-900" />
        </div>

        {/* Mobile Status Bar */}
        <div className="bg-black/60 text-zinc-500 text-xs px-6 pt-3 pb-2 flex justify-between items-center z-40 select-none border-b border-zinc-900">
          <div className="font-semibold text-white/90">{currentTime}</div>
          <div className="flex items-center gap-1.5">
            <Radio size={12} className="text-brand-orange animate-pulse" />
            <span className="text-[9px] bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-400 font-mono tracking-tighter border border-zinc-850">GLOW-UP v1.1</span>
            <Wifi size={12} />
            <Battery size={14} className="text-brand-orange" />
          </div>
        </div>

        {/* Dynamic Top Stat Bar - visible only after onboarding */}
        {showTabs && (
          <div className="bg-black/40 border-b border-zinc-850 px-4 py-2.5 flex justify-between items-center z-40 backdrop-blur-xl">
            {/* Level & XP Gauge */}
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-brand-orange p-[1.5px] flex items-center justify-center shadow-lg shadow-brand-orange/10">
                <div className="w-full h-full rounded-full bg-zinc-900 flex items-center justify-center">
                  <span className="font-black text-[10px] text-white">Lv {userLevel}</span>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] text-zinc-500 uppercase tracking-widest font-black">XP</span>
                <div className="flex items-center gap-1">
                  <div className="w-20 h-1 bg-zinc-950 rounded-full overflow-hidden border border-zinc-850">
                    <div 
                      className="h-full bg-brand-orange rounded-full transition-all duration-500"
                      style={{ width: `${(userXP / nextLevelXP) * 100}%` }}
                    />
                  </div>
                  <span className="text-[8px] font-mono text-zinc-500 font-bold">{userXP}/{nextLevelXP}</span>
                </div>
              </div>
            </div>

            {/* Simulated Time Forward Trigger (For test drive of streaking, consequences, recovery!) */}
            {onSimulateNextDay && (
              <button 
                onClick={onSimulateNextDay}
                className="bg-brand-orange/10 hover:bg-brand-orange/20 border border-brand-orange/30 text-brand-orange text-[9px] px-2.5 py-1 rounded-full font-black uppercase tracking-wider transition-all flex items-center gap-1 shadow-sm"
                title="Przewiń czas o 1 dzień, aby sprawdzić system konsekwencji i odzyskiwania serii!"
              >
                <span>Jutro ➔</span>
              </button>
            )}

            {/* Glow Up Score Badge */}
            <div className="flex flex-col items-end">
              <span className="text-[8px] text-zinc-500 uppercase tracking-widest font-black">Glow Score</span>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-ping" />
                <span className="font-black text-xs text-brand-orange drop-shadow-[0_0_6px_rgba(255,106,0,0.5)] font-mono">
                  {glowUpScore}%
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto bg-zinc-950 flex flex-col relative pb-20">
          {children}
        </div>

        {/* Bottom Tab Navigation */}
        {showTabs && (
          <div className="absolute bottom-0 left-0 right-0 bg-black/80 border-t border-zinc-850 p-2 pb-4 flex justify-around items-center z-40 backdrop-blur-2xl md:rounded-b-[2.5rem]">
            <TabButton 
              active={activeTab === "today"} 
              label="Dzień" 
              icon={Calendar}
              onClick={() => onTabChange("today")} 
            />
            <TabButton 
              active={activeTab === "habits"} 
              label="Rutyny" 
              icon={Sparkles}
              onClick={() => onTabChange("habits")} 
            />
            <TabButton 
              active={activeTab === "stats"} 
              label="Postęp" 
              icon={Activity}
              onClick={() => onTabChange("stats")} 
            />
            <TabButton 
              active={activeTab === "gamification"} 
              label="Ranga" 
              icon={Trophy}
              onClick={() => onTabChange("gamification")} 
            />
            <TabButton 
              active={activeTab === "consequences"} 
              label="Tarcza" 
              icon={Shield}
              onClick={() => onTabChange("consequences")} 
            />
            <TabButton 
              active={activeTab === "integrations"} 
              label="Sync" 
              icon={Smartphone}
              onClick={() => onTabChange("integrations")} 
            />
          </div>
        )}
      </div>
    </div>
  );
}

interface TabButtonProps {
  active: boolean;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  onClick: () => void;
}

function TabButton({ active, label, icon: Icon, onClick }: TabButtonProps) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center justify-center flex-1 py-1.5 px-1 transition-all rounded-xl ${
        active 
          ? "text-brand-orange font-bold scale-105" 
          : "text-zinc-500 hover:text-white opacity-80 hover:opacity-100"
      }`}
    >
      <Icon size={18} className="mb-1" />
      <span className="text-[7.5px] font-black uppercase tracking-widest text-center">{label}</span>
      {active && (
        <span className="w-1 h-1 rounded-full bg-brand-orange mt-1 shadow-[0_0_6px_#ff6a00]" />
      )}
    </button>
  );
}
