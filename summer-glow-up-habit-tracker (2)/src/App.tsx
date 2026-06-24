/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { UserState, UserProfile, DailyPlan, DailyTask, CheckIn, Habit, ConsequenceLog } from "./types";
import MobileFrame from "./components/MobileFrame";
import AICoach from "./components/AICoach";
import OnboardingScreen from "./screens/OnboardingScreen";
import TodayScreen from "./screens/TodayScreen";
import HabitsScreen from "./screens/HabitsScreen";
import StatsScreen from "./screens/StatsScreen";
import GamificationScreen from "./screens/GamificationScreen";
import ConsequencesScreen from "./screens/ConsequencesScreen";
import IntegrationsScreen from "./screens/IntegrationsScreen";
import { 
  createInitialState, 
  calculateGlowUpScore, 
  addXpAndPoints, 
  recalculateHabitStreak, 
  getTodayDateString 
} from "./state/userState";
import { Award, Shield, Sparkles, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const STATE_STORAGE_KEY = "summer_glowup_user_state_v1";

export default function App() {
  const [state, setState] = useState<UserState>(createInitialState());
  const [activeTab, setActiveTab] = useState<string>("today");
  const [isGeneratingPlan, setIsGeneratingPlan] = useState<boolean>(false);
  const [showLevelUpModal, setShowLevelUpModal] = useState<boolean>(false);
  const [unlockedLevel, setUnlockedLevel] = useState<number>(1);
  const [systemAlert, setSystemAlert] = useState<{ type: 'success' | 'warning' | 'info'; title: string; desc: string } | null>(null);

  // Load state on mount
  useEffect(() => {
    const saved = localStorage.getItem(STATE_STORAGE_KEY);
    if (saved) {
      try {
        setState(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse loaded state, resetting.", e);
      }
    }
  }, []);

  // Save state helper
  const saveState = (newState: UserState) => {
    setState(newState);
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(newState));
  };

  // Trigger system warning / notification alerts
  const triggerAlert = (type: 'success' | 'warning' | 'info', title: string, desc: string) => {
    setSystemAlert({ type, title, desc });
    setTimeout(() => setSystemAlert(null), 5000);
  };

  // 1. Fetch AI generated plan from API
  const fetchDailyPlan = async (profile: UserProfile, isAdapted: boolean = false): Promise<DailyTask[]> => {
    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, isAdapted }),
      });
      if (!response.ok) {
        throw new Error("API call failed");
      }
      const data = await response.json();
      return data.tasks;
    } catch (err) {
      console.error("Failed fetching plan, using client fallback", err);
      // In case of any error, we'll simulate a perfect offline experience by generating local rule-based plans
      return [
        { id: `off-${Date.now()}-1`, text: "Rozpocznij dzień szklanką wody z cytryną", category: "dieta", completed: false, xpReward: 10, points: 5 },
        { id: `off-${Date.now()}-2`, text: isAdapted ? "Zrób 10-minutowe rozciąganie jogi" : "Zrób 20-minutowy trening HIIT siłowy", category: "fitness", completed: false, xpReward: 25, points: 15 },
        { id: `off-${Date.now()}-3`, text: "Nałóż letni krem SPF 50 przed wyjściem", category: "uroda", completed: false, xpReward: 15, points: 10 },
        { id: `off-${Date.now()}-4`, text: "Wyłącz smartfon na 30 minut przed snem", category: "mental", completed: false, xpReward: 20, points: 12 },
      ];
    }
  };

  // 2. Handle onboarding completion
  const handleOnboardingComplete = async (profile: UserProfile) => {
    setIsGeneratingPlan(true);
    const todayStr = getTodayDateString();
    
    // Fetch fresh tasks for today
    const tasks = await fetchDailyPlan(profile, false);

    const initialPlan: DailyPlan = {
      date: todayStr,
      tasks,
      isAdapted: false,
      checkInCompleted: false
    };

    const newState: UserState = {
      ...createInitialState(),
      profile,
      mainStreak: 1, // Start with 1 on first day of signup!
      maxMainStreak: 1,
      dailyPlans: {
        [todayStr]: initialPlan
      }
    };

    newState.glowUpScore = calculateGlowUpScore(newState);
    saveState(newState);
    setIsGeneratingPlan(false);
    triggerAlert("success", "Witaj w Summer Glow-Up! 🎉", "Twój spersonalizowany plan na dziś został pomyślnie wygenerowany przez AI!");
  };

  // 3. Toggle a daily plan micro task
  const handleToggleTask = (taskId: string) => {
    const todayStr = getTodayDateString();
    const todayPlan = state.dailyPlans[todayStr];
    if (!todayPlan) return;

    let xpGained = 0;
    let pointsGained = 0;

    const updatedTasks = todayPlan.tasks.map((task) => {
      if (task.id === taskId) {
        const nextCompleted = !task.completed;
        xpGained += nextCompleted ? task.xpReward : -task.xpReward;
        pointsGained += nextCompleted ? task.points : -task.points;
        return { ...task, completed: nextCompleted };
      }
      return task;
    });

    const updatedPlan: DailyPlan = {
      ...todayPlan,
      tasks: updatedTasks
    };

    // Apply XP and points
    let { state: stateAfterXp, leveledUp } = addXpAndPoints(state, xpGained, pointsGained);
    
    // Check perfect day (all tasks completed)
    const isPerfectNow = updatedTasks.every(t => t.completed);
    const wasPerfectBefore = todayPlan.tasks.every(t => t.completed);
    if (isPerfectNow && !wasPerfectBefore) {
      // Award extra perfect day bonus
      const perfectBonus = addXpAndPoints(stateAfterXp, 15, 10);
      stateAfterXp = perfectBonus.state;
      if (perfectBonus.leveledUp) leveledUp = true;
      triggerAlert("success", "Perfekcyjny Dzień! 🏆", "Zadania ukończone w 100%! Otrzymujesz bonus +15 XP / +10 Pkt!");
    }

    const finalState: UserState = {
      ...stateAfterXp,
      dailyPlans: {
        ...stateAfterXp.dailyPlans,
        [todayStr]: updatedPlan
      }
    };

    finalState.glowUpScore = calculateGlowUpScore(finalState);
    saveState(finalState);

    if (leveledUp) {
      setUnlockedLevel(finalState.level);
      setShowLevelUpModal(true);
    }
  };

  // 4. Log water/hydration
  const handleLogHydration = (liters: number) => {
    const todayStr = getTodayDateString();
    const todayCheckIn = state.checkIns[todayStr] || {
      date: todayStr,
      sleepQuality: 4,
      energyLevel: 3,
      dietAdherence: 4,
      hydrationLiters: 0,
      notes: ""
    };

    const nextHydration = Math.max(0, parseFloat((todayCheckIn.hydrationLiters + liters).toFixed(2)));
    const updatedCheckIn: CheckIn = {
      ...todayCheckIn,
      hydrationLiters: nextHydration
    };

    const updatedState: UserState = {
      ...state,
      checkIns: {
        ...state.checkIns,
        [todayStr]: updatedCheckIn
      }
    };

    // Hydration milestone rewards!
    if (state.profile && nextHydration >= state.profile.dailyWaterTarget && todayCheckIn.hydrationLiters < state.profile.dailyWaterTarget) {
      const reward = addXpAndPoints(updatedState, 20, 10);
      saveState({
        ...reward.state,
        glowUpScore: calculateGlowUpScore(reward.state)
      });
      triggerAlert("success", "Cel wodny osiągnięty! 💧", "Świetnie! Twój organizm jest w pełni nawodniony. Zdobywasz +20 XP!");
    } else {
      updatedState.glowUpScore = calculateGlowUpScore(updatedState);
      saveState(updatedState);
    }
  };

  // 5. Submit daily check-in questions
  const handleSubmitCheckIn = (checkInParams: Omit<CheckIn, "date">) => {
    const todayStr = getTodayDateString();
    const newCheckIn: CheckIn = {
      ...checkInParams,
      date: todayStr
    };

    const { state: updatedState, leveledUp } = addXpAndPoints(state, 30, 15); // +30 XP for filling report
    
    const finalState: UserState = {
      ...updatedState,
      checkIns: {
        ...updatedState.checkIns,
        [todayStr]: newCheckIn
      }
    };

    finalState.glowUpScore = calculateGlowUpScore(finalState);
    saveState(finalState);

    triggerAlert("success", "Check-In Zapisany! 📝", "Dziękujemy za szczery raport. Zyskałeś +30 XP na drodze do celu!");

    if (leveledUp) {
      setUnlockedLevel(finalState.level);
      setShowLevelUpModal(true);
    }
  };

  // 6. Log habit day (full, partial or failed)
  const handleLogHabitDay = (habitId: string, status: 'full' | 'partial' | 'failed') => {
    const todayStr = getTodayDateString();
    
    const updatedHabits = state.habits.map((h) => {
      if (h.id === habitId) {
        const loggedDays = {
          ...h.loggedDays,
          [todayStr]: status
        };
        const updatedHabit = {
          ...h,
          loggedDays
        };
        return recalculateHabitStreak(updatedHabit);
      }
      return h;
    });

    // XP Rewards: Full (+10 XP), Partial (+5 XP), Failed (+0 XP)
    let xpGained = 0;
    let pointsGained = 0;
    
    const oldStatus = state.habits.find(h => h.id === habitId)?.loggedDays[todayStr];
    if (status === 'full' && oldStatus !== 'full') {
      xpGained = oldStatus === 'partial' ? 5 : 10;
      pointsGained = oldStatus === 'partial' ? 3 : 5;
    } else if (status === 'partial' && oldStatus !== 'partial') {
      xpGained = oldStatus === 'full' ? -5 : 5;
      pointsGained = oldStatus === 'full' ? -3 : 3;
    } else if (status === 'failed' && (oldStatus === 'full' || oldStatus === 'partial')) {
      xpGained = oldStatus === 'full' ? -10 : -5;
      pointsGained = oldStatus === 'full' ? -5 : -3;
    }

    const { state: stateAfterXp, leveledUp } = addXpAndPoints(state, xpGained, pointsGained);

    const finalState: UserState = {
      ...stateAfterXp,
      habits: updatedHabits
    };

    finalState.glowUpScore = calculateGlowUpScore(finalState);
    saveState(finalState);

    if (leveledUp) {
      setUnlockedLevel(finalState.level);
      setShowLevelUpModal(true);
    }
  };

  // 7. Add Custom Habit
  const handleAddCustomHabit = (name: string, category: 'fitness' | 'dieta' | 'uroda' | 'mental') => {
    const newHabit: Habit = {
      id: `custom-${Date.now()}`,
      name,
      category,
      isCustom: true,
      loggedDays: {},
      currentStreak: 0,
      maxStreak: 0
    };

    const updatedState: UserState = {
      ...state,
      habits: [...state.habits, newHabit]
    };

    saveState(updatedState);
    triggerAlert("success", "Nawyk Utworzony! ✨", `Nawyk "${name}" został zapisany do Twojego dziennika.`);
  };

  // 8. Use Recovery Shield to revive broken streak
  const handleUseShield = () => {
    if (state.recoveryShields <= 0 || state.mainStreak > 0) return;

    // Consequence log
    const log: ConsequenceLog = {
      id: `rec-${Date.now()}`,
      date: getTodayDateString(),
      type: 'recovery',
      description: "Odzyskanie serii dni przy użyciu Tarczy Odrodzenia 🛡️",
      streakLost: 0,
      scoreLost: 0
    };

    const updatedState: UserState = {
      ...state,
      recoveryShields: state.recoveryShields - 1,
      mainStreak: state.maxMainStreak || 1, // Restore main streak to historical max
      consequences: [log, ...state.consequences]
    };

    updatedState.glowUpScore = calculateGlowUpScore(updatedState);
    saveState(updatedState);
    triggerAlert("success", "Seria Uzdrowiona! 🛡️", "Wykorzystałeś Tarczę Odrodzenia. Twoja seria wróciła do maksymalnego stanu!");
  };

  // 9. Emergency Workout to regain streak
  const handleDoEmergencyWorkout = () => {
    const log: ConsequenceLog = {
      id: `rec-exercise-${Date.now()}`,
      date: getTodayDateString(),
      type: 'recovery',
      description: "Uratowanie serii dzięki Treningowi Ratunkowemu 🧘",
      streakLost: 0,
      scoreLost: 0
    };

    const { state: stateAfterXp, leveledUp } = addXpAndPoints(state, 40, 20); // Big reward for rescue

    const updatedState: UserState = {
      ...stateAfterXp,
      mainStreak: state.mainStreak === 0 ? 1 : state.mainStreak + 1, // Gain or start streak
      consequences: [log, ...state.consequences]
    };

    updatedState.glowUpScore = calculateGlowUpScore(updatedState);
    saveState(updatedState);
    triggerAlert("success", "Seria Uratowana! 🏃", "Świetna robot! Ukończyłeś sesję ratunkową i odzyskałeś pełną motywację!");

    if (leveledUp) {
      setUnlockedLevel(updatedState.level);
      setShowLevelUpModal(true);
    }
  };

  // 9.5 Weight Tracker Log Handlers
  const handleAddWeightLog = (weight: number) => {
    const todayStr = getTodayDateString();
    const newLog = {
      id: `weight-${Date.now()}`,
      date: todayStr,
      weight
    };
    const updatedLogs = [...(state.weightLogs || []), newLog];
    const updatedState = {
      ...state,
      weightLogs: updatedLogs
    };
    updatedState.glowUpScore = calculateGlowUpScore(updatedState);
    saveState(updatedState);
    triggerAlert("success", "Waga Zapisana! ⚖️", `Wprowadzono pomiar: ${weight} kg.`);
  };

  const handleRemoveWeightLog = (id: string) => {
    const updatedLogs = (state.weightLogs || []).filter(l => l.id !== id);
    const updatedState = {
      ...state,
      weightLogs: updatedLogs
    };
    updatedState.glowUpScore = calculateGlowUpScore(updatedState);
    saveState(updatedState);
    triggerAlert("info", "Pomiar Usunięty", "Wybrany wpis wagi został usunięty.");
  };

  // Diet logging handlers
  const handleAddDietLog = (name: string, calories: number, mealType: string) => {
    const todayStr = getTodayDateString();
    const newLog = {
      id: `diet-${Date.now()}`,
      date: todayStr,
      name,
      calories,
      mealType
    };
    const updatedDietLogs = [...(state.dietLogs || []), newLog];
    const updatedState = {
      ...state,
      dietLogs: updatedDietLogs
    };
    updatedState.glowUpScore = calculateGlowUpScore(updatedState);
    saveState(updatedState);
    triggerAlert("success", "Dodano Posiłek! 🍎", `Zapisano: ${name} (+${calories} kcal).`);
  };

  const handleRemoveDietLog = (id: string) => {
    const updatedDietLogs = (state.dietLogs || []).filter(l => l.id !== id);
    const updatedState = {
      ...state,
      dietLogs: updatedDietLogs
    };
    updatedState.glowUpScore = calculateGlowUpScore(updatedState);
    saveState(updatedState);
    triggerAlert("info", "Posiłek Usunięty", "Zapis posiłku został wykasowany.");
  };

  const handleAddXpAndPoints = (xp: number, points: number, alertTitle: string) => {
    const { state: updatedState, leveledUp } = addXpAndPoints(state, xp, points);
    const finalState = {
      ...updatedState,
      glowUpScore: calculateGlowUpScore(updatedState)
    };
    saveState(finalState);
    triggerAlert("success", alertTitle, `Zyskałeś +${xp} XP i +${points} punktów!`);
    if (leveledUp) {
      setUnlockedLevel(finalState.level);
      setShowLevelUpModal(true);
    }
  };

  // Google Fit & Apple Health handlers
  const handleConnectGoogleFit = (connected: boolean) => {
    const updatedState = {
      ...state,
      googleFitConnected: connected
    };
    saveState(updatedState);
    if (connected) {
      triggerAlert("success", "Połączono z Google Fit! 🟢", "Aplikacja synchronizuje teraz kroki, kalorie i sen z chmury Google Fit.");
    } else {
      triggerAlert("info", "Rozłączono z Google Fit", "Synchronizacja Google Fit została wyłączona.");
    }
  };

  const handleConnectAppleHealth = (connected: boolean) => {
    const updatedState = {
      ...state,
      appleHealthConnected: connected
    };
    saveState(updatedState);
    if (connected) {
      triggerAlert("success", "Połączono z Apple Zdrowie! 🍏", "Aplikacja synchronizuje teraz parametry bezpośrednio z bazy iOS HealthKit.");
    } else {
      triggerAlert("info", "Rozłączono z Apple Zdrowie", "Synchronizacja Apple Zdrowie została wyłączona.");
    }
  };

  const handleSyncData = (steps: number, calories: number, sleep: number) => {
    const { state: updatedState, leveledUp } = addXpAndPoints(state, 15, 5);
    const finalState = {
      ...updatedState,
      glowUpScore: calculateGlowUpScore(updatedState)
    };
    saveState(finalState);
    triggerAlert("success", "Dane Zsynchronizowane! 🔄", `Pobrano dane: ${steps} kroków, ${calories} kcal i ${sleep}h snu. (+15 XP!)`);
    if (leveledUp) {
      setUnlockedLevel(finalState.level);
      setShowLevelUpModal(true);
    }
  };

  // 10. Simulate "Tomorrow" fast-forward (Very interactive, lets you test consequences!)
  const handleSimulateNextDay = async () => {
    if (!state.profile) return;

    const todayStr = getTodayDateString();
    const todayPlan = state.dailyPlans[todayStr];
    
    // Evaluate today before going tomorrow
    let todaySuccess = false;
    let completedCount = 0;
    let totalCount = 0;
    
    if (todayPlan) {
      totalCount = todayPlan.tasks.length;
      completedCount = todayPlan.tasks.filter(t => t.completed).length;
      // Soft streak logic: 70% counts as success!
      const completionRatio = totalCount > 0 ? completedCount / totalCount : 0;
      if (completionRatio >= 0.70) {
        todaySuccess = true;
      }
    }

    let nextStreak = state.mainStreak;
    let nextShields = state.recoveryShields;
    const newConsequences = [...state.consequences];

    if (!todaySuccess) {
      // If we failed (completed tasks < 70%)
      if (state.recoveryShields > 0) {
        // Auto-save by shield!
        nextShields -= 1;
        triggerAlert("info", "Tarcza Aktywowana! 🛡️", "Dzisiejsza seria zadań była zbyt niska, ale Twoja Tarcza Odrodzenia automatycznie uratowała streak!");
        
        newConsequences.unshift({
          id: `con-shield-${Date.now()}`,
          date: todayStr,
          type: 'recovery',
          description: "Ochrona serii przez automatyczne użycie Tarczy",
          streakLost: 0,
          scoreLost: 0
        });
      } else {
        // Streak broken
        const lostDays = state.mainStreak;
        nextStreak = 0;
        
        newConsequences.unshift({
          id: `con-loss-${Date.now()}`,
          date: todayStr,
          type: 'loss',
          description: `Złamanie głównej serii z powodu niskiej aktywności (<70%)`,
          streakLost: lostDays,
          scoreLost: 15
        });

        triggerAlert("warning", "Seria Wyzerowana! ⚠️", `Niestety, ukończyłeś tylko ${completedCount}/${totalCount} zadań na dziś. Streak uległ zniszczeniu.`);
      }
    } else {
      // Success! Increase streak
      nextStreak += 1;
      triggerAlert("success", "Kolejny Dzień Serii! 🔥", "Doskonale! Twoja passa została wydłużona o kolejny dzień!");
    }

    // Now, let's fast forward state and generate NEXT day tasks
    // Since we are in a sandbox browser environment, we simulate next day in the record
    // We create a fresh plan with adapt flag set if they broke streak or had low sleep/energy
    const lowCheckIn = state.checkIns[todayStr] && (state.checkIns[todayStr].energyLevel <= 2 || state.checkIns[todayStr].sleepQuality <= 2);
    const requiresAdaptation = !todaySuccess || lowCheckIn;

    setIsGeneratingPlan(true);
    const nextDayTasks = await fetchDailyPlan(state.profile, !!requiresAdaptation);

    // Simulated Next Day in the diary
    const updatedState: UserState = {
      ...state,
      mainStreak: nextStreak,
      maxMainStreak: Math.max(state.maxMainStreak, nextStreak),
      recoveryShields: nextShields,
      consequences: newConsequences,
      dailyPlans: {
        ...state.dailyPlans,
        [todayStr]: {
          ...todayPlan,
          checkInCompleted: true // lock check in
        }
      }
    };

    // Prepare fresh plan
    updatedState.dailyPlans[todayStr] = {
      ...todayPlan,
      tasks: todayPlan.tasks.map(t => ({ ...t, completed: t.completed }))
    };

    // Override dailyPlan of today with complete to test tomorrow's list
    updatedState.dailyPlans[todayStr].tasks = updatedState.dailyPlans[todayStr].tasks.map(t => ({ ...t, completed: t.completed }));

    setIsGeneratingPlan(false);
    
    // Refresh score
    updatedState.glowUpScore = calculateGlowUpScore(updatedState);
    saveState(updatedState);
    
    // Jump straight to tab Today
    setActiveTab("today");
  };

  const handleResetApp = () => {
    if (window.confirm("Czy na pewno chcesz zresetować aplikację i wyczyścić profil?")) {
      localStorage.removeItem(STATE_STORAGE_KEY);
      setState(createInitialState());
      setActiveTab("today");
    }
  };

  return (
    <>
      <MobileFrame
        activeTab={activeTab}
      onTabChange={setActiveTab}
      showTabs={state.profile !== null}
      userLevel={state.level}
      userXP={state.xp}
      nextLevelXP={state.nextLevelXp}
      glowUpScore={state.glowUpScore}
      onSimulateNextDay={state.profile ? handleSimulateNextDay : undefined}
    >
      
      {/* ONBOARDING FLOW */}
      {!state.profile ? (
        <OnboardingScreen 
          onComplete={handleOnboardingComplete}
          isGeneratingPlan={isGeneratingPlan}
        />
      ) : (
        <div className="flex-1 flex flex-col">
          
          {/* FLOATING SYSTEM NOTIFICATION ALERTS */}
          <AnimatePresence>
            {systemAlert && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`mx-4 mt-3 p-3.5 rounded-2xl border flex items-start gap-3 z-50 shadow-md ${
                  systemAlert.type === 'success' 
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300" 
                    : systemAlert.type === 'warning'
                    ? "bg-rose-500/10 border-rose-500/20 text-rose-300"
                    : "bg-indigo-500/10 border-indigo-500/20 text-indigo-300"
                }`}
              >
                <span className="text-lg">
                  {systemAlert.type === 'success' ? "✓" : systemAlert.type === 'warning' ? "⚠️" : "ℹ️"}
                </span>
                <div className="flex-1">
                  <h4 className="text-[11px] font-black uppercase tracking-wider">{systemAlert.title}</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">{systemAlert.desc}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ACTIVE TAB VIEWER */}
          {activeTab === "today" && (
            <TodayScreen 
              state={state}
              onToggleTask={handleToggleTask}
              onLogHydration={handleLogHydration}
              onSubmitCheckIn={handleSubmitCheckIn}
              onRegeneratePlan={() => handleOnboardingComplete(state.profile!)}
              onAddDietLog={handleAddDietLog}
              onRemoveDietLog={handleRemoveDietLog}
              onAddXpAndPoints={handleAddXpAndPoints}
            />
          )}

          {activeTab === "habits" && (
            <HabitsScreen 
              state={state}
              onLogHabitDay={handleLogHabitDay}
              onAddCustomHabit={handleAddCustomHabit}
            />
          )}

          {activeTab === "stats" && (
            <StatsScreen 
              state={state} 
              onAddWeightLog={handleAddWeightLog}
              onRemoveWeightLog={handleRemoveWeightLog}
            />
          )}

          {activeTab === "gamification" && (
            <GamificationScreen state={state} />
          )}

          {activeTab === "consequences" && (
            <ConsequencesScreen 
              state={state}
              onUseShield={handleUseShield}
              onDoEmergencyWorkout={handleDoEmergencyWorkout}
            />
          )}

          {activeTab === "integrations" && (
            <div className="space-y-4 flex-1 flex flex-col">
              <IntegrationsScreen 
                state={state} 
                onConnectGoogleFit={handleConnectGoogleFit}
                onConnectAppleHealth={handleConnectAppleHealth}
                onSyncData={handleSyncData}
              />
              <div className="px-5 pb-8 text-center mt-auto">
                <button
                  onClick={handleResetApp}
                  className="px-4 py-2 bg-zinc-950 hover:bg-red-950/20 border border-zinc-850 text-red-500 hover:text-red-400 text-[10px] font-black rounded-xl transition-all uppercase tracking-wider"
                >
                  ⚠ Resetuj Profil i Dane Aplikacji
                </button>
              </div>
            </div>
          )}

        </div>
      )}
    </MobileFrame>

    {/* PERSISTENT AI COACH COMPONENT */}
    <AICoach state={state} />

    {/* LEVEL UP CELEBRATION OVERLAY MODAL */}
      <AnimatePresence>
        {showLevelUpModal && (
          <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center select-none">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="space-y-6 max-w-sm bg-zinc-900 border-2 border-brand-orange/40 p-6 rounded-[2.5rem] shadow-2xl"
            >
              <div className="w-24 h-24 rounded-full bg-brand-orange/10 flex items-center justify-center mx-auto border-2 border-brand-orange shadow-xl shadow-brand-orange-dark/15">
                <Award className="text-brand-orange animate-bounce" size={48} />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-center gap-1.5 text-brand-orange">
                  <Sparkles className="animate-spin" size={16} />
                  <span className="font-extrabold tracking-widest text-[10px] uppercase">Glow Up Awans!</span>
                </div>
                <h1 className="text-3xl font-black text-brand-orange drop-shadow-[0_0_10px_rgba(255,106,0,0.5)] font-mono leading-tight">
                  Poziom {unlockedLevel}! 🏆
                </h1>
                <p className="text-xs text-zinc-400 max-w-xs leading-normal font-semibold">
                  Stajesz się coraz lepszą i zdrowszą wersją siebie. Twój letni glow-up postępuje doskonale!
                </p>
              </div>

              <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-2xl flex items-center gap-3 justify-center">
                <Shield className="text-brand-orange animate-pulse" size={20} />
                <div className="text-left">
                  <p className="text-[11px] font-bold text-zinc-200">Bonus Poziomowy Odblokowany!</p>
                  <p className="text-[9px] text-zinc-500 mt-0.5 font-semibold">+1 Tarcza Odrodzenia 🛡️ do bazy leczenia serii.</p>
                </div>
              </div>

              <button
                onClick={() => setShowLevelUpModal(false)}
                className="w-full py-3.5 bg-brand-orange text-black font-black text-xs rounded-2xl tracking-wider transition-all uppercase hover:bg-brand-orange-hover"
              >
                Odbierz nagrodę i trenuj dalej ➔
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
