/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { UserState, DailyTask, CheckIn } from "../types";
import { 
  Check, 
  CheckCircle2, 
  Droplets, 
  Heart, 
  Sparkles, 
  Smile, 
  Moon, 
  Zap, 
  Utensils, 
  MessageSquare, 
  Plus, 
  Trash2, 
  Play, 
  Pause, 
  RotateCcw, 
  Coffee, 
  Info, 
  AlertTriangle,
  Smartphone,
  Flame
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface TodayScreenProps {
  state: UserState;
  onToggleTask: (taskId: string) => void;
  onLogHydration: (liters: number) => void;
  onSubmitCheckIn: (checkIn: Omit<CheckIn, "date">) => void;
  onRegeneratePlan: () => void;
  onAddDietLog: (name: string, calories: number, mealType: string) => void;
  onRemoveDietLog: (id: string) => void;
  onAddXpAndPoints: (xp: number, points: number, alertTitle: string) => void;
}

export default function TodayScreen({
  state,
  onToggleTask,
  onLogHydration,
  onSubmitCheckIn,
  onRegeneratePlan,
  onAddDietLog,
  onRemoveDietLog,
  onAddXpAndPoints
}: TodayScreenProps) {
  // Navigation tabs or collapsible sections
  const [activeSection, setActiveSection] = useState<"tasks" | "hydration" | "diet" | "focus">("tasks");
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  
  // Daily check-in state
  const [sleepQuality, setSleepQuality] = useState(4);
  const [energyLevel, setEnergyLevel] = useState(3);
  const [dietAdherence, setDietAdherence] = useState(4);
  const [hydrationLiters, setHydrationLiters] = useState(1.5);
  const [notes, setNotes] = useState("");

  // Food logger form state
  const [mealName, setMealName] = useState("");
  const [mealCalories, setMealCalories] = useState<number>(350);
  const [mealType, setMealType] = useState<string>("Obiad");

  // Custom Alerts state (No native window alerts!)
  const [alertConfig, setAlertConfig] = useState<{ type: "success" | "warning" | "info"; title: string; desc: string } | null>(null);

  // Focus Timer state
  const [timerRunning, setTimerRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(1500); // 25 mins
  const [timerMax, setTimerMax] = useState(1500);
  const [focusCategory, setFocusCategory] = useState("🧘 Medytacja uważności");
  const [timerCompleted, setTimerCompleted] = useState(false);
  const [isTestMode, setIsTestMode] = useState(false);

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayPlan = state.dailyPlans[todayStr];
  const todayCheckIn = state.checkIns[todayStr];

  // Calculate daily progress
  const tasks = todayPlan?.tasks || [];
  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  let streakStatus: "full" | "partial" | "failed" = "failed";
  if (progressPercent === 100) {
    streakStatus = "full";
  } else if (progressPercent >= 70) {
    streakStatus = "partial";
  }

  // Custom alert launcher helper
  const triggerCustomAlert = (type: "success" | "warning" | "info", title: string, desc: string) => {
    setAlertConfig({ type, title, desc });
  };

  // Focus Timer Logic
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerRunning) {
      setTimerRunning(false);
      setTimerCompleted(true);
      onAddXpAndPoints(15, 10, "Sesja Skupienia Ukończona! ⏱️");
      triggerCustomAlert(
        "success",
        "Brawo! Sesja Ukończona! 🏆",
        `Pomyślnie ukończyłeś sesję "${focusCategory}". Otrzymujesz bonusowe +15 XP oraz +10 Pkt!`
      );
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRunning, timeLeft]);

  // Handle Focus Preset Selection
  const selectFocusPreset = (category: string, minutes: number) => {
    setTimerRunning(false);
    setTimerCompleted(false);
    setFocusCategory(category);
    setIsTestMode(minutes === 0.1);
    const secs = Math.round(minutes * 60);
    setTimeLeft(secs);
    setTimerMax(secs);
  };

  const handleCheckInSubmit = () => {
    onSubmitCheckIn({
      sleepQuality,
      energyLevel,
      dietAdherence,
      hydrationLiters,
      notes
    });
    setShowCheckInModal(false);
  };

  // Detailed Water Logger Items
  const hydrationItems = [
    { name: "Mała szklanka", amount: 0.25, icon: Droplets, label: "250 ml" },
    { name: "Butelka wody", amount: 0.50, icon: Droplets, label: "500 ml" },
    { name: "Duży bidon", amount: 1.00, icon: Droplets, label: "1.0 L" },
    { name: "Napar ziołowy", amount: 0.20, icon: Coffee, label: "200 ml" },
    { name: "Czarna Kawa", amount: -0.15, icon: Coffee, label: "-150 ml (Odwodnienie)", isDehydrating: true }
  ];

  // Diet Calculations
  const todayDietLogs = (state.dietLogs || []).filter(log => log.date === todayStr);
  const totalCaloriesToday = todayDietLogs.reduce((acc, curr) => acc + curr.calories, 0);
  const dailyCalorieGoal = state.profile?.gender === "Kobieta" ? 2000 : 2400;

  const handleAddMealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealName.trim()) return;
    onAddDietLog(mealName, mealCalories, mealType);
    setMealName("");
    triggerCustomAlert("success", "Posiłek Dodany! 🥗", `Dodano "${mealName}" (${mealCalories} kcal) do dzisiejszego jadłospisu.`);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Sync health data handler for instant completion
  const handleShortcutSync = () => {
    if (!state.appleHealthConnected && !state.googleFitConnected) {
      triggerCustomAlert("warning", "Brak połączenia 📱", "Przejdź do zakładki 'Sync' i połącz Apple Health lub Google Fit, aby automatycznie importować kroki!");
      return;
    }
    // Simulate steps download
    triggerCustomAlert("success", "Synchronizacja zdrowotna 🔄", "Pobrano 9,480 kroków z Twojego zegarka. Zadanie z krokiem zostało automatycznie zaliczone!");
    
    // Complete step tasks if they are found
    const stepTask = tasks.find(t => t.text.toLowerCase().includes("krok") || t.text.toLowerCase().includes("ruch"));
    if (stepTask && !stepTask.completed) {
      onToggleTask(stepTask.id);
    }
  };

  return (
    <div id="today-screen" className="flex-1 p-5 space-y-5 select-none relative bg-zinc-950 text-white">
      
      {/* MOTIVATIONAL BLACK & ORANGE GLOW CARD */}
      <div className="bg-zinc-900 border border-brand-orange/20 p-5 rounded-[2rem] relative overflow-hidden shadow-lg shadow-brand-orange-dark/5 ring-1 ring-brand-orange/15">
        <div className="absolute top-[-30%] right-[-10%] w-28 h-28 rounded-full bg-brand-orange/15 blur-2xl pointer-events-none" />
        <span className="text-[9px] font-black text-brand-orange tracking-widest uppercase bg-brand-orange/10 px-2.5 py-0.5 rounded-full border border-brand-orange/20">
          STREFA WYPERSFALIZOWANA 🔥
        </span>
        <h3 className="text-base font-black text-white mt-2.5 leading-tight">
          {state.profile ? `Witaj na letniej ścieżce, ${state.profile.gender === "Kobieta" ? "piękna" : "byku"}!` : "Zacznijmy!"}
        </h3>
        
        <div className="flex items-center gap-4 mt-4 pt-3 border-t border-zinc-800">
          <div className="flex items-center gap-1.5 bg-brand-orange/10 border border-brand-orange/30 px-3 py-1 rounded-2xl">
            <Flame className="text-brand-orange animate-pulse" size={14} />
            <span className="text-xs font-black text-brand-orange font-mono">{state.mainStreak} dni serii</span>
          </div>
          <p className="text-[10px] text-gray-400 leading-normal font-semibold">
            Twój rekord: <strong className="text-white font-mono">{state.maxMainStreak} dni</strong>. Cel: pełna forma!
          </p>
        </div>
      </div>

      {/* HEALTH TRACKER DIRECT SHORTCUT BAR */}
      <div className="bg-zinc-900 border border-zinc-800 p-3.5 rounded-2xl flex items-center justify-between text-[11px] font-bold">
        <div className="flex items-center gap-2 text-zinc-400">
          <Smartphone size={14} className="text-brand-orange" />
          <span>Połączenie z telefonem:</span>
          {state.appleHealthConnected || state.googleFitConnected ? (
            <span className="text-emerald-400 uppercase font-bold text-[9px] bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">AKTYWNE</span>
          ) : (
            <span className="text-amber-500 uppercase font-bold text-[9px] bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">BRAK</span>
          )}
        </div>
        <button
          onClick={handleShortcutSync}
          className="bg-brand-orange/10 hover:bg-brand-orange/20 border border-brand-orange/30 text-brand-orange text-[9px] px-2.5 py-1 rounded-lg uppercase tracking-wider font-extrabold transition-all"
        >
          Odczytaj Kroki ➔
        </button>
      </div>

      {/* MINI APP SUB-TABS */}
      <div className="grid grid-cols-4 gap-1.5 bg-black p-1 rounded-2xl border border-zinc-850">
        <button
          onClick={() => setActiveSection("tasks")}
          className={`py-2 text-[9px] font-black uppercase rounded-xl transition-all ${
            activeSection === "tasks" ? "bg-brand-orange text-black font-black" : "text-gray-400"
          }`}
        >
          Mikro-Zadania
        </button>
        <button
          onClick={() => setActiveSection("hydration")}
          className={`py-2 text-[9px] font-black uppercase rounded-xl transition-all ${
            activeSection === "hydration" ? "bg-brand-orange text-black font-black" : "text-gray-400"
          }`}
        >
          Woda
        </button>
        <button
          onClick={() => setActiveSection("diet")}
          className={`py-2 text-[9px] font-black uppercase rounded-xl transition-all ${
            activeSection === "diet" ? "bg-brand-orange text-black font-black" : "text-gray-400"
          }`}
        >
          Dieta/Kcal
        </button>
        <button
          onClick={() => setActiveSection("focus")}
          className={`py-2 text-[9px] font-black uppercase rounded-xl transition-all ${
            activeSection === "focus" ? "bg-brand-orange text-black font-black" : "text-gray-400"
          }`}
        >
          Skupienie
        </button>
      </div>

      {/* SECTION 1: MICRO TASKS */}
      {activeSection === "tasks" && (
        <div className="space-y-3">
          <div className="flex justify-between items-center text-[10px] text-zinc-400 font-extrabold uppercase tracking-wider">
            <span>Dzienny zestaw wyzwań</span>
            <span className="text-brand-orange font-mono bg-zinc-900 border border-zinc-800 px-2.5 py-0.5 rounded-full">
              Ukończono: {completedTasks}/{totalTasks}
            </span>
          </div>

          {todayPlan?.isAdapted && (
            <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-2xl text-[10px] text-amber-300 flex items-center gap-2">
              <span>🛡️</span>
              <span className="font-semibold"><strong>Plan zaadoptowany:</strong> Zredukowaliśmy cele z uwagi na Twoje zmęczenie.</span>
            </div>
          )}

          <div className="space-y-2.5">
            {tasks.length > 0 ? (
              tasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => onToggleTask(task.id)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${
                    task.completed 
                      ? "bg-zinc-950 border-emerald-500/15 text-zinc-500 opacity-60" 
                      : "bg-zinc-900 border-zinc-800 hover:border-brand-orange/40 hover:bg-zinc-900/80 ring-1 ring-brand-orange/5"
                  }`}
                >
                  {task.completed ? (
                    <div className="w-5 h-5 rounded-full bg-brand-orange flex items-center justify-center shadow-md">
                      <Check size={11} className="text-black stroke-[4px]" />
                    </div>
                  ) : (
                    <div className="w-5 h-5 rounded-full border border-zinc-700 flex items-center justify-center bg-zinc-950" />
                  )}
                  
                  <div className="flex-1">
                    <p className={`text-xs font-black ${task.completed ? "line-through text-zinc-500" : "text-white"}`}>
                      {task.text}
                    </p>
                    <div className="flex gap-2 mt-1.5">
                      <span className={`text-[8px] font-black uppercase px-1.5 py-0.2 rounded font-mono ${
                        task.category === "fitness" ? "bg-orange-500/10 text-brand-orange border border-brand-orange/20" :
                        task.category === "dieta" ? "bg-amber-500/10 text-amber-300 border border-amber-500/25" :
                        task.category === "uroda" ? "bg-cyan-500/10 text-cyan-300 border border-cyan-500/25" :
                        "bg-purple-500/10 text-purple-300 border border-purple-500/25"
                      }`}>
                        {task.category}
                      </span>
                      <span className="text-[8px] text-zinc-500 font-bold font-mono">
                        +{task.xpReward} XP / +{task.points} Pkt
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 bg-zinc-900/50 border border-dashed border-zinc-800 rounded-3xl">
                <p className="text-xs text-zinc-500">Brak aktywnego planu na dzisiaj.</p>
                <button 
                  onClick={onRegeneratePlan}
                  className="mt-3 px-4 py-2 bg-brand-orange text-black text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-brand-orange-hover transition-all"
                >
                  Generuj plan AI ➔
                </button>
              </div>
            )}
          </div>

          {/* SOFT STREAK PROGRESS GAUGE */}
          {totalTasks > 0 && (
            <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-3xl space-y-3">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-zinc-400 font-bold uppercase tracking-wider">Poziom Aktywności Dnia:</span>
                <span className={`font-mono font-black ${progressPercent >= 70 ? "text-brand-orange" : "text-amber-500"}`}>
                  {progressPercent}%
                </span>
              </div>
              
              <div className="w-full h-2 bg-black rounded-full overflow-hidden relative border border-zinc-850">
                <div className="absolute top-0 bottom-0 left-[70%] w-0.5 bg-brand-orange/30 z-10" title="Miękka seria (70%)" />
                <div 
                  className="h-full transition-all duration-500 rounded-full bg-brand-orange shadow-[0_0_8px_#ff6a00]"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="flex justify-between items-center text-[8px] text-zinc-500 font-extrabold font-mono uppercase tracking-wider">
                <span>0%</span>
                <span className="text-brand-orange">⚡ Progi 70% (Seria bezpieczna)</span>
                <span>100%</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: INTERACTIVE HYDRATION JOURNAL */}
      {activeSection === "hydration" && (
        <div className="space-y-4">
          <div className="bg-zinc-900 border border-zinc-850 p-4.5 rounded-3xl flex justify-between items-center">
            <div className="space-y-0.5">
              <h4 className="text-xs font-black text-white">Twój Dziennik Nawodnienia</h4>
              <p className="text-[10px] text-zinc-400 font-semibold">Wybierz pojemnik poniżej i kliknij, aby dodać wodę.</p>
            </div>
            <div className="text-right">
              <span className="text-lg font-mono font-black text-brand-orange block">
                {state.checkIns[todayStr]?.hydrationLiters || 0} / {state.profile?.dailyWaterTarget || 2}L
              </span>
              <span className="text-[8px] text-zinc-500 font-bold uppercase">Ukończono cel</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {hydrationItems.map((item, idx) => {
              const Icon = item.icon;
              const isFullWidth = idx === hydrationItems.length - 1;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    onLogHydration(item.amount);
                    if (item.isDehydrating) {
                      triggerCustomAlert("warning", "Uwaga: Kofeina ☕", "Kawa działa odwadniająco na Twoją skórę i ciało. Pamiętaj, aby po każdej filiżance wypić dodatkową szklankę wody!");
                    } else {
                      triggerCustomAlert("success", "Dodano płyn! 💧", `Pomyślnie dodano: ${item.name} (+${item.amount}L)`);
                    }
                  }}
                  className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    isFullWidth ? "col-span-2" : ""
                  } ${
                    item.isDehydrating 
                      ? "bg-zinc-900/40 border-red-950 text-red-300 hover:bg-red-950/20" 
                      : "bg-zinc-900 border-zinc-800 hover:border-brand-orange/40"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`p-1.5 rounded-lg ${item.isDehydrating ? "bg-red-500/10" : "bg-brand-orange/10"}`}>
                      <Icon size={14} className={item.isDehydrating ? "text-red-400" : "text-brand-orange"} />
                    </div>
                    <div>
                      <h5 className="text-[11px] font-black text-white leading-tight">{item.name}</h5>
                      <p className="text-[8px] text-zinc-400 font-bold uppercase">{item.label}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-mono font-black ${item.isDehydrating ? "text-red-400" : "text-brand-orange"}`}>
                    {item.amount > 0 ? `+${item.amount}L` : `${item.amount}L`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 3: CALORIE LOGGER */}
      {activeSection === "diet" && (
        <div className="space-y-4">
          <div className="bg-zinc-900 border border-zinc-800 p-4.5 rounded-3xl space-y-3.5">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-xs font-black text-white uppercase tracking-wider">Kalkulator Kaloryczny</h4>
                <p className="text-[9px] text-zinc-400 mt-0.5">Śledź posiłki letniego menu.</p>
              </div>
              <div className="text-right">
                <span className="text-sm font-mono font-black text-brand-orange block">
                  {totalCaloriesToday} / {dailyCalorieGoal} kcal
                </span>
                <span className="text-[8px] text-zinc-500 font-bold uppercase">Dzienny Limit</span>
              </div>
            </div>

            {/* Calories Progress gauge */}
            <div className="w-full h-2 bg-black rounded-full overflow-hidden border border-zinc-850">
              <div 
                className="h-full bg-brand-orange rounded-full"
                style={{ width: `${Math.min((totalCaloriesToday / dailyCalorieGoal) * 100, 100)}%` }}
              />
            </div>
          </div>

          {/* Add meal Form */}
          <form onSubmit={handleAddMealSubmit} className="bg-zinc-900 border border-zinc-800 p-4 rounded-3xl space-y-3">
            <span className="text-[9px] font-black text-brand-orange uppercase tracking-wider block">Dodaj Nowy Posiłek</span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={mealName}
                onChange={(e) => setMealName(e.target.value)}
                placeholder="Np. Omlet z warzywami, Shake..."
                className="col-span-2 bg-black/60 border border-zinc-850 p-2.5 rounded-xl text-xs text-white focus:outline-none focus:border-brand-orange font-bold"
              />
              <div className="space-y-1">
                <span className="text-[8px] font-bold text-zinc-500 uppercase">Kategoria:</span>
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value)}
                  className="w-full bg-black/60 border border-zinc-850 p-2 rounded-xl text-[10px] text-white focus:outline-none focus:border-brand-orange font-bold"
                >
                  <option value="Śniadanie">🍳 Śniadanie</option>
                  <option value="Obiad">🍲 Obiad</option>
                  <option value="Kolacja">🥪 Kolacja</option>
                  <option value="Przekąska">🍎 Przekąska</option>
                </select>
              </div>
              <div className="space-y-1">
                <span className="text-[8px] font-bold text-zinc-500 uppercase">Kalorie (kcal):</span>
                <input
                  type="number"
                  value={mealCalories}
                  onChange={(e) => setMealCalories(parseInt(e.target.value) || 0)}
                  className="w-full bg-black/60 border border-zinc-850 p-2 rounded-xl text-[10px] text-white focus:outline-none focus:border-brand-orange font-mono font-bold"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-brand-orange text-black font-black text-xs uppercase tracking-widest rounded-xl hover:bg-brand-orange-hover transition-all"
            >
              Dodaj do jadłospisu
            </button>
          </form>

          {/* List of eaten meals */}
          <div className="space-y-2">
            <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest block">Zjedzone dzisiaj:</span>
            
            {todayDietLogs.length > 0 ? (
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {todayDietLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-zinc-900 border border-zinc-850 rounded-2xl flex justify-between items-center">
                    <div>
                      <h5 className="text-xs font-black text-white">{log.name}</h5>
                      <div className="flex gap-1.5 mt-0.5">
                        <span className="text-[8px] font-bold text-brand-orange uppercase">{log.mealType}</span>
                        <span className="text-[8px] text-zinc-500 font-mono">zapisano o {new Date().toLocaleTimeString('pl-PL', {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-mono font-black text-brand-orange">{log.calories} kcal</span>
                      <button
                        onClick={() => {
                          onRemoveDietLog(log.id);
                          triggerCustomAlert("info", "Posiłek Usunięty", "Usunięto pozycję z jadłospisu.");
                        }}
                        className="text-zinc-600 hover:text-red-400 p-1 transition-all"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 bg-zinc-900/30 border border-dashed border-zinc-850 rounded-2xl">
                <Utensils className="mx-auto text-zinc-600 mb-1" size={16} />
                <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Menu jest czyste!</p>
                <p className="text-[9px] text-zinc-600 mt-0.5">Nie zapisano jeszcze żadnego posiłku.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 4: POMODORO FOCUS TIMER */}
      {activeSection === "focus" && (
        <div className="space-y-4">
          <div className="bg-zinc-900 border border-zinc-850 p-5 rounded-3xl space-y-4 text-center relative overflow-hidden">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Czasomierz uważności</h4>
            
            {/* Visual Circular Timer representation */}
            <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle 
                  cx="72" cy="72" r="64" 
                  className="stroke-zinc-800 fill-none" 
                  strokeWidth="6" 
                />
                <circle 
                  cx="72" cy="72" r="64" 
                  className="stroke-brand-orange fill-none transition-all duration-300" 
                  strokeWidth="6"
                  strokeDasharray={402}
                  strokeDashoffset={402 - (402 * (timeLeft / timerMax))}
                  strokeLinecap="round"
                />
              </svg>
              
              <div className="absolute inset-0 flex flex-col items-center justify-center space-y-0.5">
                <span className="text-2xl font-black font-mono text-white tracking-tight drop-shadow-[0_0_8px_rgba(255,106,0,0.5)]">
                  {formatTime(timeLeft)}
                </span>
                <span className="text-[8px] text-brand-orange font-bold uppercase tracking-wider">
                  {focusCategory.split(" ")[1] || "Sesja"}
                </span>
              </div>
            </div>

            {/* Timer controls */}
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setTimerRunning(!timerRunning)}
                className="w-10 h-10 rounded-full bg-brand-orange hover:bg-brand-orange-hover text-black flex items-center justify-center transition-all shadow-md"
              >
                {timerRunning ? <Pause size={16} fill="black" /> : <Play size={16} fill="black" className="ml-0.5" />}
              </button>
              <button
                onClick={() => {
                  setTimerRunning(false);
                  setTimerCompleted(false);
                  setTimeLeft(timerMax);
                }}
                className="w-10 h-10 rounded-full bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-gray-400 flex items-center justify-center transition-all"
              >
                <RotateCcw size={15} />
              </button>
            </div>

            {/* Preset selectors */}
            <div className="space-y-2">
              <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest block">Szybkie ustawienia:</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => selectFocusPreset("🧘 Medytacja uważności", 5)}
                  className="py-1.5 px-2 bg-zinc-950 hover:bg-zinc-800 rounded-lg text-[9px] font-bold text-gray-300 border border-zinc-850 flex items-center justify-center gap-1.5"
                >
                  <Smile size={11} className="text-brand-orange" />
                  <span>Medytacja (5m)</span>
                </button>
                <button
                  onClick={() => selectFocusPreset("💅 Pielęgnacja cery", 3)}
                  className="py-1.5 px-2 bg-zinc-950 hover:bg-zinc-800 rounded-lg text-[9px] font-bold text-gray-300 border border-zinc-850 flex items-center justify-center gap-1.5"
                >
                  <Sparkles size={11} className="text-brand-orange" />
                  <span>Cera (3m)</span>
                </button>
                <button
                  onClick={() => selectFocusPreset("📚 Czytanie & Edu", 10)}
                  className="py-1.5 px-2 bg-zinc-950 hover:bg-zinc-800 rounded-lg text-[9px] font-bold text-gray-300 border border-zinc-850 flex items-center justify-center gap-1.5"
                >
                  <Coffee size={11} className="text-brand-orange" />
                  <span>Edukacja (10m)</span>
                </button>
                <button
                  onClick={() => selectFocusPreset("⚡ Szybki Test", 0.1)} // 6 seconds for super fast simulation!
                  className="py-1.5 px-2 bg-brand-orange/10 hover:bg-brand-orange/20 rounded-lg text-[9px] font-black text-brand-orange border border-brand-orange/30 animate-pulse flex items-center justify-center gap-1.5"
                >
                  <Zap size={11} className="text-brand-orange" />
                  <span>Szybki Test (6s)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DAILY CHECK-IN TRIGGER */}
      <div className="pt-2">
        {todayCheckIn ? (
          <div className="bg-zinc-900 border border-emerald-500/20 p-5 rounded-3xl text-center space-y-1 ring-1 ring-emerald-500/10">
            <p className="text-xs font-black text-emerald-400 flex items-center justify-center gap-1.5 uppercase tracking-wider">
              <CheckCircle2 size={15} />
              <span>Dzienny raport ukończony!</span>
            </p>
            <p className="text-[9px] text-gray-400 font-semibold leading-relaxed">
              Zarejestrowałeś dziś swoje samopoczucie, poziom energii oraz sen. Dodano <strong>+30 XP</strong> do Twojej bazy.
            </p>
          </div>
        ) : (
          <button
            onClick={() => setShowCheckInModal(true)}
            className="w-full bg-brand-orange text-black font-black text-xs py-4 rounded-2xl shadow-lg hover:shadow-brand-orange/25 tracking-wider flex items-center justify-center gap-2 transition-all uppercase"
          >
            <MessageSquare size={15} />
            <span>Zrób dzisiejszy Check-In (Zdobądź XP) 📝</span>
          </button>
        )}
      </div>

      {/* COMPLETELY CUSTOM DETAILED CHECK-IN MODAL */}
      <AnimatePresence>
        {showCheckInModal && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-zinc-900 border-2 border-brand-orange/30 p-6 rounded-[2.5rem] w-full max-w-sm space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="text-center">
                <h3 className="text-base font-black text-white uppercase tracking-wider">Glow-Up Dzienny Report</h3>
                <p className="text-[10px] text-zinc-400 uppercase tracking-widest">Wprowadź swoje codzienne odczucia bez native alertów</p>
              </div>

              {/* Q1: Sleep */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <Moon size={14} className="text-brand-orange" />
                  <span>1. Jaka była dzisiaj jakość Twojego snu?</span>
                </label>
                <div className="flex justify-between items-center bg-zinc-950 p-2 rounded-2xl border border-zinc-850">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      onClick={() => setSleepQuality(val)}
                      className={`w-9 h-9 rounded-xl text-sm font-bold transition-all ${
                        sleepQuality === val 
                          ? "bg-brand-orange text-black font-black scale-110 shadow-lg shadow-brand-orange/25" 
                          : "text-gray-400 hover:bg-zinc-900"
                      }`}
                    >
                      {val === 1 ? "😭" : val === 2 ? "🥱" : val === 3 ? "😐" : val === 4 ? "😊" : "😇"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Q2: Energy */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <Zap size={14} className="text-brand-orange" />
                  <span>2. Jak oceniasz poziom motywacji / energii?</span>
                </label>
                <div className="flex justify-between items-center bg-zinc-950 p-2 rounded-2xl border border-zinc-850">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      onClick={() => setEnergyLevel(val)}
                      className={`w-9 h-9 rounded-xl text-xs font-black transition-all ${
                        energyLevel === val 
                          ? "bg-brand-orange text-black font-black scale-110 shadow-lg shadow-brand-orange/25" 
                          : "text-gray-400 hover:bg-zinc-900"
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>

              {/* Q3: Diet */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <Utensils size={14} className="text-brand-orange" />
                  <span>3. Trzymanie czystej, zbilansowanej diety:</span>
                </label>
                <div className="flex justify-between items-center bg-zinc-950 p-2 rounded-2xl border border-zinc-850">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      onClick={() => setDietAdherence(val)}
                      className={`w-9 h-9 rounded-xl text-sm font-bold transition-all ${
                        dietAdherence === val 
                          ? "bg-brand-orange text-black font-black scale-110 shadow-lg shadow-brand-orange/25" 
                          : "text-gray-400 hover:bg-zinc-900"
                      }`}
                    >
                      {val === 1 ? "🍩" : val === 2 ? "🍕" : val === 3 ? "🥗" : val === 4 ? "🥬" : "🍏"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Q4: Hydration */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-black uppercase text-zinc-300">
                  <span>4. Szacowana ilość wypitej wody dzisiaj:</span>
                  <span className="text-brand-orange font-mono font-bold">{hydrationLiters}L</span>
                </div>
                <input 
                  type="range" 
                  min="0.5" 
                  max="4.0" 
                  step="0.25"
                  value={hydrationLiters} 
                  onChange={(e) => setHydrationLiters(parseFloat(e.target.value))}
                  className="w-full accent-brand-orange bg-zinc-950" 
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={() => setShowCheckInModal(false)}
                  className="flex-1 py-3 bg-zinc-950 hover:bg-zinc-800 rounded-xl text-xs font-black text-gray-400 transition-all border border-zinc-850 uppercase tracking-wider"
                >
                  Anuluj
                </button>
                <button
                  onClick={handleCheckInSubmit}
                  className="flex-1 py-3 bg-brand-orange text-black font-black text-xs rounded-xl transition-all shadow-lg uppercase tracking-widest"
                >
                  Zapisz (+30 XP)
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* COMPLETELY CUSTOM BEAUTIFUL DIALOG NOTIFICATION OVERLAYS */}
      <AnimatePresence>
        {alertConfig && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-zinc-900 border-2 border-brand-orange p-6 rounded-[2.5rem] w-full max-w-sm text-center space-y-4 shadow-2xl"
            >
              <div className="w-12 h-12 rounded-full bg-brand-orange/10 border border-brand-orange/30 flex items-center justify-center mx-auto text-brand-orange">
                <Info size={24} />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-black text-white uppercase tracking-wider">{alertConfig.title}</h4>
                <p className="text-[10px] text-gray-400 leading-normal font-semibold">{alertConfig.desc}</p>
              </div>
              <button
                onClick={() => setAlertConfig(null)}
                className="w-full py-2.5 bg-brand-orange text-black font-black text-xs uppercase tracking-widest rounded-xl"
              >
                Super, rozumiem!
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
