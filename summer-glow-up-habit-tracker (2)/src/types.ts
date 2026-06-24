/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  age: number;
  gender: string;
  goals: string[]; // e.g., "Sylwetka marzeń", "Promienna cera", "Lepszy sen", "Zdrowe odżywianie", "Więcej energii"
  fitnessLevel: string; // "Początkujący", "Średni", "Zaawansowany"
  sleepHours: number;
  dietType: string; // "Zbilansowana", "Wegetariańska", "Keto", "Niskowęglowodanowa", "Bez cukru"
  badHabits: string[]; // e.g., "Telefon przed snem", "Podjadanie w nocy", "Zbyt mało wody", "Słodycze"
  dailyWaterTarget: number; // in liters
  startingWeight: number; // in kg
  targetWeight: number; // in kg
}

export interface DailyTask {
  id: string;
  text: string;
  category: 'fitness' | 'dieta' | 'uroda' | 'mental';
  completed: boolean;
  xpReward: number;
  points: number;
}

export interface DailyPlan {
  date: string; // YYYY-MM-DD
  tasks: DailyTask[];
  isAdapted: boolean; // True if simplified due to a previous missed day/low check-in
  adaptationReason?: string;
  checkInCompleted: boolean;
}

export interface Habit {
  id: string;
  name: string;
  category: 'fitness' | 'dieta' | 'uroda' | 'mental';
  isCustom: boolean;
  loggedDays: Record<string, 'full' | 'partial' | 'failed'>; // key: YYYY-MM-DD, values represent completion status
  currentStreak: number;
  maxStreak: number;
}

export interface CheckIn {
  date: string; // YYYY-MM-DD
  sleepQuality: number; // 1-5
  energyLevel: number; // 1-5
  dietAdherence: number; // 1-5
  hydrationLiters: number; // actual liters
  notes: string;
}

export interface ConsequenceLog {
  id: string;
  date: string;
  type: 'loss' | 'recovery';
  description: string;
  streakLost: number;
  scoreLost: number;
}

export interface UserState {
  profile: UserProfile | null;
  level: number;
  xp: number;
  nextLevelXp: number;
  glowUpScore: number; // 0-100 score updated dynamically
  totalPoints: number; // overall game points
  mainStreak: number; // Main daily streak
  maxMainStreak: number;
  habits: Habit[];
  dailyPlans: Record<string, DailyPlan>;
  checkIns: Record<string, CheckIn>;
  consequences: ConsequenceLog[];
  recoveryShields: number; // "Tarcze odrodzenia" (mechanizm odzyskiwania serii)
  // New features for more detailed tracking and health sync:
  googleFitConnected?: boolean;
  appleHealthConnected?: boolean;
  googleFitLastSync?: string | null;
  appleHealthLastSync?: string | null;
  syncedStepsToday?: number;
  syncedCaloriesToday?: number;
  weightLogs?: Array<{ id: string; date: string; weight: number }>;
  dietLogs?: Array<{ id: string; date: string; name: string; calories: number; mealType: string }>;
}
