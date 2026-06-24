/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { UserState } from "../types";
import { 
  LineChart, 
  BarChart3, 
  Activity, 
  Award, 
  Flame, 
  Zap, 
  Clock, 
  Plus, 
  Scale, 
  Trash2,
  TrendingDown,
  Sparkles,
  Heart
} from "lucide-react";
import { getPastDateString } from "../state/userState";

interface StatsScreenProps {
  state: UserState;
  onAddWeightLog: (weight: number) => void;
  onRemoveWeightLog: (id: string) => void;
}

export default function StatsScreen({ 
  state,
  onAddWeightLog,
  onRemoveWeightLog
}: StatsScreenProps) {
  const [newWeight, setNewWeight] = useState<string>("");
  const [showWeightForm, setShowWeightForm] = useState(false);

  // Gather stats for the last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => getPastDateString(6 - i));
  
  // Tasks total completion count
  let totalTasksCompleted = 0;
  let totalTasksScheduled = 0;
  
  Object.values(state.dailyPlans).forEach(plan => {
    totalTasksCompleted += plan.tasks.filter(t => t.completed).length;
    totalTasksScheduled += plan.tasks.length;
  });

  // Category statistics
  const categories = {
    fitness: { success: 0, total: 0 },
    dieta: { success: 0, total: 0 },
    uroda: { success: 0, total: 0 },
    mental: { success: 0, total: 0 }
  };

  state.habits.forEach(habit => {
    Object.keys(habit.loggedDays).forEach(date => {
      const status = habit.loggedDays[date];
      categories[habit.category].total++;
      if (status === 'full' || status === 'partial') {
        categories[habit.category].success++;
      }
    });
  });

  const getCategoryRate = (cat: 'fitness' | 'dieta' | 'uroda' | 'mental') => {
    const data = categories[cat];
    if (data.total === 0) return 75; // Baseline
    return Math.round((data.success / data.total) * 100);
  };

  // Average checkin stats
  const checkInsArray = Object.values(state.checkIns);
  const avgSleep = checkInsArray.length > 0 
    ? (checkInsArray.reduce((acc, curr) => acc + curr.sleepQuality, 0) / checkInsArray.length).toFixed(1)
    : "4.2";
  const avgEnergy = checkInsArray.length > 0 
    ? (checkInsArray.reduce((acc, curr) => acc + curr.energyLevel, 0) / checkInsArray.length).toFixed(1)
    : "3.8";

  // Glow up score over time (last 7 days)
  const scoreDataPoints = last7Days.map((dateStr, idx) => {
    let score = 55 + (idx * 5); // default mock curve
    if (idx === 6) score = state.glowUpScore; // Actual current score
    return {
      date: dateStr.slice(5), // MM-DD
      score: Math.min(score, 100)
    };
  });

  // SVG Chart Calculation (Glow Up Score)
  const width = 340;
  const height = 130;
  const padding = 25;

  const points = scoreDataPoints.map((dp, idx) => {
    const x = padding + (idx * (width - padding * 2)) / (scoreDataPoints.length - 1);
    const y = height - padding - (dp.score * (height - padding * 2)) / 100;
    return { x, y };
  });

  const linePath = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

  // Weight Tracker sorting and trend calculations
  const weightLogs = state.weightLogs || [];
  const sortedWeightLogs = [...weightLogs].sort((a, b) => a.date.localeCompare(b.date));
  const currentWeight = sortedWeightLogs.length > 0 ? sortedWeightLogs[sortedWeightLogs.length - 1].weight : (state.profile?.startingWeight || 75);
  const targetWeight = state.profile?.targetWeight || 70;
  const weightDistance = (currentWeight - targetWeight).toFixed(1);

  // SVG Weight trend coordinates (only if we have >= 2 logs, otherwise display baseline)
  let weightPoints: Array<{ x: number; y: number }> = [];
  let weightLinePath = "";
  if (sortedWeightLogs.length > 1) {
    const minW = Math.min(...sortedWeightLogs.map(l => l.weight)) - 2;
    const maxW = Math.max(...sortedWeightLogs.map(l => l.weight)) + 2;
    const range = maxW - minW || 1;

    weightPoints = sortedWeightLogs.map((l, idx) => {
      const x = padding + (idx * (width - padding * 2)) / (sortedWeightLogs.length - 1);
      const y = height - padding - ((l.weight - minW) * (height - padding * 2)) / range;
      return { x, y };
    });
    weightLinePath = weightPoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  }

  const handleWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(newWeight);
    if (!isNaN(w) && w > 30 && w < 250) {
      onAddWeightLog(w);
      setNewWeight("");
      setShowWeightForm(false);
    }
  };

  return (
    <div id="stats-screen" className="flex-1 p-5 space-y-5 select-none relative bg-zinc-950 text-white overflow-y-auto max-h-[85vh]">
      
      {/* TREND SCORE CHART */}
      <div className="bg-zinc-900 border border-brand-orange/20 p-5 rounded-[2rem] space-y-4 shadow-lg ring-1 ring-brand-orange/5">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-1.5">
            <LineChart className="text-brand-orange" size={16} />
            <h3 className="text-xs font-black text-white uppercase tracking-wider">Trend Wyniku Glow-Up</h3>
          </div>
          <span className="text-[8px] font-bold text-zinc-500 uppercase font-mono">OSTATNIE 7 DNI</span>
        </div>

        {/* GLOWING ORANGE SVG CHART */}
        <div className="relative bg-black/60 rounded-2xl p-2.5 border border-zinc-850 overflow-hidden">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
            <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="rgba(255,106,0,0.08)" strokeWidth="0.5" strokeDasharray="4 4" />
            <line x1={padding} y1={(height) / 2} x2={width - padding} y2={(height) / 2} stroke="rgba(255,106,0,0.08)" strokeWidth="0.5" strokeDasharray="4 4" />
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="rgba(255,106,0,0.15)" strokeWidth="0.5" />

            <defs>
              <linearGradient id="glowUpGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff6a00" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#ff6a00" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            <path d={areaPath} fill="url(#glowUpGrad)" />
            <path d={linePath} fill="none" stroke="#ff6a00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

            {points.map((p, idx) => (
              <g key={idx}>
                <circle cx={p.x} cy={p.y} r="3.5" fill="#09090b" stroke="#ff6a00" strokeWidth="2" />
                <text 
                  x={p.x} 
                  y={p.y - 8} 
                  fill="#ffffff" 
                  fontSize="7.5" 
                  fontWeight="black" 
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {scoreDataPoints[idx].score}%
                </text>
              </g>
            ))}

            {scoreDataPoints.map((dp, idx) => {
              const x = padding + (idx * (width - padding * 2)) / (scoreDataPoints.length - 1);
              return (
                <text 
                  key={idx} 
                  x={x} 
                  y={height - 5} 
                  fill="#71717a" 
                  fontSize="6.5" 
                  textAnchor="middle"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  {dp.date}
                </text>
              );
            })}
          </svg>
        </div>
      </div>

      {/* DISCIPLINE CATEGORY BREAKDOWN */}
      <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-[2rem] space-y-4 shadow-lg">
        <div className="flex items-center gap-1.5">
          <BarChart3 className="text-brand-orange" size={16} />
          <h3 className="text-xs font-black text-white uppercase tracking-wider">Poziom Dyscypliny według Nawyków</h3>
        </div>

        <div className="space-y-3.5">
          <CategoryProgressBar 
            title="Kondycja & Ruch (Fitness)" 
            icon={Flame} 
            rate={getCategoryRate("fitness")} 
            colorClass="from-brand-orange to-amber-500" 
          />
          <CategoryProgressBar 
            title="Dieta & Hydratacja" 
            icon={Scale} 
            rate={getCategoryRate("dieta")} 
            colorClass="from-brand-orange to-amber-500" 
          />
          <CategoryProgressBar 
            title="Pielęgnacja & Wygląd" 
            icon={Sparkles} 
            rate={getCategoryRate("uroda")} 
            colorClass="from-brand-orange to-amber-500" 
          />
          <CategoryProgressBar 
            title="Zdrowie psychiczne & Sen" 
            icon={Heart} 
            rate={getCategoryRate("mental")} 
            colorClass="from-brand-orange to-amber-500" 
          />
        </div>
      </div>

      {/* INTERACTIVE WEIGHT TRACKER CARD */}
      <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-[2rem] space-y-4 shadow-lg">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Scale className="text-brand-orange" size={16} />
            <h3 className="text-xs font-black text-white uppercase tracking-wider">Rejestrator i Cel Wagi</h3>
          </div>
          <button
            onClick={() => setShowWeightForm(!showWeightForm)}
            className="text-[9px] bg-brand-orange/15 hover:bg-brand-orange/30 border border-brand-orange/30 text-brand-orange font-black px-2.5 py-1 rounded-lg uppercase tracking-wider transition-all"
          >
            {showWeightForm ? "Zamknij" : "Zapisz wagę"}
          </button>
        </div>

        {/* Mini stats row */}
        <div className="grid grid-cols-3 gap-2 py-1">
          <div className="bg-zinc-950 p-3 rounded-2xl text-center border border-zinc-850">
            <span className="text-[8px] text-zinc-500 font-bold uppercase block">Obecna</span>
            <span className="text-sm font-black font-mono text-brand-orange">{currentWeight} kg</span>
          </div>
          <div className="bg-zinc-950 p-3 rounded-2xl text-center border border-zinc-850">
            <span className="text-[8px] text-zinc-500 font-bold uppercase block">Cel Letni</span>
            <span className="text-sm font-black font-mono text-white">{targetWeight} kg</span>
          </div>
          <div className="bg-zinc-950 p-3 rounded-2xl text-center border border-zinc-850">
            <span className="text-[8px] text-zinc-500 font-bold uppercase block">Różnica</span>
            <span className={`text-sm font-black font-mono ${parseFloat(weightDistance) <= 0 ? "text-emerald-400" : "text-amber-500"}`}>
              {parseFloat(weightDistance) > 0 ? `+${weightDistance}` : weightDistance} kg
            </span>
          </div>
        </div>

        {/* Input Form collapsible */}
        {showWeightForm && (
          <form onSubmit={handleWeightSubmit} className="bg-zinc-950 border border-zinc-850 p-3.5 rounded-2xl space-y-3">
            <div className="flex items-center gap-3">
              <input
                type="number"
                step="0.1"
                placeholder="Podaj wagę w kg..."
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                className="flex-1 bg-black/60 border border-zinc-800 p-2.5 rounded-xl text-xs text-white font-mono font-bold focus:outline-none focus:border-brand-orange"
              />
              <button
                type="submit"
                className="py-2.5 px-4 bg-brand-orange text-black font-black text-xs uppercase tracking-wider rounded-xl hover:bg-brand-orange-hover transition-all"
              >
                Dodaj
              </button>
            </div>
          </form>
        )}

        {/* Weight SVG Trend Chart (if >= 2 logs) */}
        {sortedWeightLogs.length > 1 ? (
          <div className="relative bg-black/60 rounded-2xl p-2.5 border border-zinc-850 overflow-hidden">
            <span className="text-[8px] font-black text-zinc-500 uppercase font-mono tracking-widest block mb-2">Trend wagi:</span>
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
              <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="rgba(255,106,0,0.06)" strokeWidth="0.5" strokeDasharray="4 4" />
              <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="rgba(255,106,0,0.15)" strokeWidth="0.5" />

              <path d={weightLinePath} fill="none" stroke="#ff6a00" strokeWidth="2.5" strokeLinecap="round" />

              {weightPoints.map((p, idx) => (
                <g key={idx}>
                  <circle cx={p.x} cy={p.y} r="3" fill="#09090b" stroke="#ff6a00" strokeWidth="1.5" />
                  <text 
                    x={p.x} 
                    y={p.y - 8} 
                    fill="#ffffff" 
                    fontSize="7" 
                    fontWeight="bold" 
                    textAnchor="middle"
                    fontFamily="monospace"
                  >
                    {sortedWeightLogs[idx].weight}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        ) : (
          <div className="text-center py-5 bg-zinc-950/40 border border-dashed border-zinc-850 rounded-2xl text-[9px] text-zinc-500 font-bold uppercase tracking-wider">
            <TrendingDown className="mx-auto text-zinc-650 mb-1" size={14} />
            <span>Zapisz wagę min. 2 razy, aby odblokować wykres trendu!</span>
          </div>
        )}

        {/* Eaten weight logs list */}
        {weightLogs.length > 0 && (
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {[...weightLogs].reverse().map((log) => (
              <div key={log.id} className="p-2.5 bg-zinc-950 border border-zinc-850 rounded-xl flex justify-between items-center text-[11px] font-semibold">
                <span className="text-zinc-400 font-mono">{log.date}</span>
                <div className="flex items-center gap-3">
                  <span className="text-white font-mono font-black">{log.weight} kg</span>
                  <button
                    onClick={() => onRemoveWeightLog(log.id)}
                    className="text-zinc-600 hover:text-red-400 p-1 transition-all"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* GENERAL METRIC DASHBOARD CARDS */}
      <div className="grid grid-cols-2 gap-3.5">
        <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-3xl text-center">
          <Award className="text-brand-orange mx-auto" size={16} />
          <p className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider mt-1">Łączne XP</p>
          <span className="text-sm font-black font-mono text-white block mt-0.5">
            {state.totalPoints} XP
          </span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-3xl text-center">
          <Activity className="text-brand-orange mx-auto" size={16} />
          <p className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider mt-1">Zadania Planu</p>
          <span className="text-sm font-black font-mono text-white block mt-0.5">
            {totalTasksCompleted}
          </span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-3xl text-center">
          <Clock className="text-brand-orange mx-auto" size={16} />
          <p className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider mt-1">Średni Sen</p>
          <span className="text-sm font-black font-mono text-white block mt-0.5">
            {avgSleep} / 5.0
          </span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-3xl text-center">
          <Zap className="text-brand-orange mx-auto" size={16} />
          <p className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider mt-1">Średnia Energia</p>
          <span className="text-sm font-black font-mono text-white block mt-0.5">
            {avgEnergy} / 5.0
          </span>
        </div>
      </div>
    </div>
  );
}

interface CategoryProgressBarProps {
  title: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  rate: number;
  colorClass: string;
}

function CategoryProgressBar({ title, icon: Icon, rate, colorClass }: CategoryProgressBarProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-[10px] font-bold text-zinc-300">
        <span className="flex items-center gap-1.5">
          <Icon size={12} className="text-brand-orange" />
          <span>{title}</span>
        </span>
        <span className="font-mono text-brand-orange font-extrabold">{rate}%</span>
      </div>
      <div className="w-full h-2 bg-black rounded-full overflow-hidden border border-zinc-850">
        <div 
          className={`h-full bg-gradient-to-r ${colorClass} rounded-full transition-all duration-500`}
          style={{ width: `${rate}%` }}
        />
      </div>
    </div>
  );
}
