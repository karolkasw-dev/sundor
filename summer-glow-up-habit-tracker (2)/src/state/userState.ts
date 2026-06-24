/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserState, UserProfile, DailyTask, DailyPlan, Habit, CheckIn, ConsequenceLog } from "../types";

// Helper to get formatted date string
export function getTodayDateString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getPastDateString(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Initial state creator
export function createInitialState(): UserState {
  return {
    profile: null,
    level: 1,
    xp: 0,
    nextLevelXp: 100,
    glowUpScore: 50,
    totalPoints: 0,
    mainStreak: 0,
    maxMainStreak: 0,
    habits: [
      { id: "h1", name: "Pielęgnacja twarzy rano/wieczór", category: "uroda", isCustom: false, loggedDays: {}, currentStreak: 0, maxStreak: 0 },
      { id: "h2", name: "Zrób min. 8 000 kroków", category: "fitness", isCustom: false, loggedDays: {}, currentStreak: 0, maxStreak: 0 },
      { id: "h3", name: "Brak cukru i słodyczy", category: "dieta", isCustom: false, loggedDays: {}, currentStreak: 0, maxStreak: 0 },
      { id: "h4", name: "Przerwa od telefonu przed snem", category: "mental", isCustom: false, loggedDays: {}, currentStreak: 0, maxStreak: 0 }
    ],
    dailyPlans: {},
    checkIns: {},
    consequences: [],
    recoveryShields: 1, // Start with 1 recovery shield
    googleFitConnected: false,
    appleHealthConnected: false,
    googleFitLastSync: null,
    appleHealthLastSync: null,
    syncedStepsToday: 0,
    syncedCaloriesToday: 0,
    weightLogs: [],
    dietLogs: []
  };
}

// Dynamic Glow Up Score Calculation (0 - 100)
export function calculateGlowUpScore(state: UserState): number {
  if (!state.profile) return 50;

  const today = getTodayDateString();
  let taskCompletionRate = 100;
  
  // 1. Task Completion rate for today (or last active day)
  const todayPlan = state.dailyPlans[today];
  if (todayPlan && todayPlan.tasks.length > 0) {
    const completedCount = todayPlan.tasks.filter(t => t.completed).length;
    taskCompletionRate = (completedCount / todayPlan.tasks.length) * 100;
  } else {
    // If no plan today, look at the last 3 days
    let plansChecked = 0;
    let totalCompleted = 0;
    let totalTasks = 0;
    for (let i = 1; i <= 3; i++) {
      const pastPlan = state.dailyPlans[getPastDateString(i)];
      if (pastPlan) {
        plansChecked++;
        totalCompleted += pastPlan.tasks.filter(t => t.completed).length;
        totalTasks += pastPlan.tasks.length;
      }
    }
    if (plansChecked > 0 && totalTasks > 0) {
      taskCompletionRate = (totalCompleted / totalTasks) * 100;
    }
  }

  // 2. Habit Success rate over last 7 days (Soft Streak logic: full or partial counts as success!)
  let habitSuccessCount = 0;
  let totalHabitOpportunities = 0;
  state.habits.forEach(habit => {
    for (let i = 0; i < 7; i++) {
      const dateStr = getPastDateString(i);
      const log = habit.loggedDays[dateStr];
      if (log) {
        totalHabitOpportunities++;
        if (log === 'full' || log === 'partial') {
          habitSuccessCount++;
        }
      }
    }
  });
  
  const habitCompletionRate = totalHabitOpportunities > 0 
    ? (habitSuccessCount / totalHabitOpportunities) * 100 
    : 75; // Default starting rate if no logs yet

  // 3. Last Check-In metrics
  let checkInScore = 70;
  const recentCheckIns = Object.values(state.checkIns).sort((a,b) => b.date.localeCompare(a.date));
  if (recentCheckIns.length > 0) {
    const last = recentCheckIns[0];
    const hydrationRatio = state.profile 
      ? Math.min(last.hydrationLiters / state.profile.dailyWaterTarget, 1) 
      : 1;
    
    // (Sleep Quality 1-5, Energy 1-5, Diet Adherence 1-5, Hydration)
    checkInScore = (
      (last.sleepQuality / 5) * 100 +
      (last.energyLevel / 5) * 100 +
      (last.dietAdherence / 5) * 100 +
      hydrationRatio * 100
    ) / 4;
  }

  // Combined score weighted: 40% Daily Plan, 30% Habits, 30% Checkins
  const finalScore = Math.round((taskCompletionRate * 0.4) + (habitCompletionRate * 0.3) + (checkInScore * 0.3));
  return Math.min(Math.max(finalScore, 10), 100);
}

// Level Up and XP management logic
export function addXpAndPoints(state: UserState, xpAmount: number, pointsAmount: number): { state: UserState, leveledUp: boolean } {
  let newXp = state.xp + xpAmount;
  let newLevel = state.level;
  let newNextXp = state.nextLevelXp;
  let leveledUp = false;
  let newShields = state.recoveryShields;

  while (newXp >= newNextXp) {
    newXp -= newNextXp;
    newLevel += 1;
    newNextXp = newLevel * 100;
    newShields += 1; // Gain 1 recovery shield per level up!
    leveledUp = true;
  }

  const updatedState = {
    ...state,
    level: newLevel,
    xp: newXp,
    nextLevelXp: newNextXp,
    totalPoints: state.totalPoints + pointsAmount,
    recoveryShields: newShields
  };

  updatedState.glowUpScore = calculateGlowUpScore(updatedState);
  return { state: updatedState, leveledUp };
}

// Calculate streaks for a given habit
export function recalculateHabitStreak(habit: Habit): Habit {
  const sortedDates = Object.keys(habit.loggedDays).sort();
  if (sortedDates.length === 0) {
    return { ...habit, currentStreak: 0 };
  }

  let currentStreak = 0;
  let maxStreak = habit.maxStreak;
  
  // To find active streak starting from today/yesterday backwards
  const todayStr = getTodayDateString();
  const yesterdayStr = getPastDateString(1);
  
  let checkDate = new Date();
  let active = true;
  
  // We check starting today. If we logged today as full/partial, or yesterday as full/partial
  const todayLog = habit.loggedDays[todayStr];
  const yesterdayLog = habit.loggedDays[yesterdayStr];
  
  if (todayLog && (todayLog === 'full' || todayLog === 'partial')) {
    // Streak includes today
  } else if (yesterdayLog && (yesterdayLog === 'full' || yesterdayLog === 'partial')) {
    // Streak includes yesterday but not yet today (perfectly normal during the day)
    checkDate.setDate(checkDate.getDate() - 1);
  } else {
    active = false;
  }

  if (active) {
    while (active) {
      const dateStr = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`;
      const log = habit.loggedDays[dateStr];
      if (log && (log === 'full' || log === 'partial')) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        active = false;
      }
    }
  }

  // Recalculate max streak from scratch
  let tempStreak = 0;
  let calculatedMax = maxStreak;
  
  // Simple scan forward to find max streak
  const startDate = new Date(sortedDates[0]);
  const endDate = new Date();
  let scanDate = new Date(startDate);
  
  while (scanDate <= endDate) {
    const dateStr = `${scanDate.getFullYear()}-${String(scanDate.getMonth() + 1).padStart(2, '0')}-${String(scanDate.getDate()).padStart(2, '0')}`;
    const log = habit.loggedDays[dateStr];
    
    if (log && (log === 'full' || log === 'partial')) {
      tempStreak++;
      if (tempStreak > calculatedMax) {
        calculatedMax = tempStreak;
      }
    } else {
      tempStreak = 0;
    }
    scanDate.setDate(scanDate.getDate() + 1);
  }

  return {
    ...habit,
    currentStreak,
    maxStreak: Math.max(calculatedMax, currentStreak)
  };
}
