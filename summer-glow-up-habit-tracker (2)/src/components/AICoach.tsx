/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { UserState } from "../types";
import { 
  MessageSquare, 
  X, 
  Send, 
  Sparkles, 
  Flame, 
  Zap, 
  Activity, 
  Smile, 
  BrainCircuit, 
  ChevronRight, 
  Bot,
  Compass
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AICoachProps {
  state: UserState;
}

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export default function AICoach({ state }: AICoachProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Suggested starting prompts tailored to summer glow-up
  const quickPrompts = [
    { text: "💪 Szybki trening w domu", label: "Trening" },
    { text: "🧴 Pielęgnacja twarzy na lato (SPF)", label: "Cera" },
    { text: "🥗 Prosty posiłek potreningowy", label: "Dieta" },
    { text: "🔥 Sprawdź mój dzisiejszy wynik", label: "Analiza" }
  ];

  // Initialize with a warm, customized greeting
  useEffect(() => {
    if (messages.length === 0 && state.profile) {
      const title = state.profile.gender === "Kobieta" ? "Wojowniczko" : "Wojowniku";
      const goalsText = state.profile.goals.length > 0 
        ? `Widzę, że Twoje cele na to lato to m.in. ${state.profile.goals.slice(0, 2).join(" i ")}.`
        : "Jestem tutaj, aby pomóc Ci w letniej transformacji sylwetki, cery i nawyków.";

      setMessages([
        {
          id: "welcome",
          role: "model",
          text: `Cześć **${title}**! 👋\n\nJestem Twoim osobistym **Trenerem Glow-Up AI**. Będę z Tobą na każdym kroku tej letniej metamorfozy! ☀️\n\n${goalsText}\n\nO co chcesz mnie dzisiaj zapytać? Mogę ułożyć dla Ciebie spersonalizowany zestaw ćwiczeń, podpowiedzieć letnie przepisy bez cukru, doradzić w kwestii pielęgnacji skóry lub podładować Twoją motywację! 🚀`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, [state.profile, messages.length]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      // Prepare state summary for context injection
      const stateSummary = {
        level: state.level,
        glowUpScore: state.glowUpScore,
        mainStreak: state.mainStreak,
        xp: state.xp,
        recoveryShields: state.recoveryShields,
        waterTarget: state.profile?.dailyWaterTarget || 2,
        weightLogsCount: state.weightLogs?.length || 0,
        dietLogsCount: state.dietLogs?.length || 0,
      };

      // Call Express proxy endpoint
      const response = await fetch("/api/chat-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          chatHistory: messages.map(m => ({ role: m.role, text: m.text })),
          profile: state.profile,
          stateSummary
        })
      });

      if (!response.ok) {
        throw new Error("Serwer zwrócił błąd");
      }

      const data = await response.json();

      const coachMsg: ChatMessage = {
        id: `coach-${Date.now()}`,
        role: "model",
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, coachMsg]);

    } catch (error) {
      console.error("AICoach communication error:", error);
      
      // Fallback message with context
      const fallbackReply = `Hej! Wygląda na to, że mój moduł łączności z chmurą chwilowo złapał zadyszkę. 🏃\n\nNiemniej jednak, pamiętaj o swoich letnich postanowieniach: **${state.profile?.goals.join(", ") || "Dążenie do celu"}**. Pij dużo wody i nie odpuszczaj dzisiejszych zadań! Twoja obecna seria to **${state.mainStreak} dni**, a Twój Glow-Up Score wynosi **${state.glowUpScore}%**! Trzymam kciuki! 🛡️`;
      
      const errorMsg: ChatMessage = {
        id: `coach-error-${Date.now()}`,
        role: "model",
        text: fallbackReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Simple, robust Markdown-to-HTML parser function to render bold, bullet lists and linebreaks beautifully
  const renderMessageText = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, index) => {
      let trimmed = line.trim();
      
      // Check for bullet list item
      if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        const content = trimmed.substring(2);
        return (
          <li key={index} className="ml-4 list-disc text-slate-300 text-[11px] leading-relaxed my-1 font-medium">
            {parseBoldText(content)}
          </li>
        );
      }
      
      // Regular line
      if (trimmed === "") {
        return <div key={index} className="h-2" />;
      }
      
      return (
        <p key={index} className="text-[11px] text-slate-200 leading-relaxed font-semibold my-1">
          {parseBoldText(line)}
        </p>
      );
    });
  };

  // Helper to parse **bold** text inside lines
  const parseBoldText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={index} className="text-brand-orange font-extrabold font-mono">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <>
      {/* Floating Sparkle AI Coach Trigger Button (Always Present/By Side) */}
      {!isOpen && state.profile && (
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(true)}
          className="fixed bottom-22 right-5 z-40 bg-gradient-to-tr from-brand-orange to-amber-500 text-black font-black p-3.5 rounded-full shadow-2xl flex items-center justify-center gap-2 border-2 border-zinc-950 hover:shadow-brand-orange/20 animate-pulse cursor-pointer group"
          id="ai-coach-trigger"
        >
          <Bot size={20} className="text-zinc-950 group-hover:rotate-12 transition-transform duration-300" />
          <span className="text-[9px] uppercase tracking-widest font-black pr-1 hidden md:inline-block">Glow Coach AI</span>
          <div className="absolute top-[-4px] right-[-2px] bg-red-500 text-white font-mono font-black text-[8px] px-1 py-0.5 rounded-full border border-zinc-950 uppercase tracking-tighter">AI</div>
        </motion.button>
      )}

      {/* Slide-Up Chat Screen Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex justify-center items-end md:items-center p-0 md:p-4 select-none">
            
            {/* Phone Frame Chat Overlay Container */}
            <motion.div
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-full max-w-md h-[90vh] md:h-[800px] bg-zinc-950 border-t md:border border-zinc-850 md:rounded-[2.5rem] flex flex-col overflow-hidden shadow-2xl"
              id="ai-coach-panel"
            >
              {/* Header */}
              <div className="bg-zinc-900 border-b border-zinc-850 px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-orange/10 border border-brand-orange/30 flex items-center justify-center shadow-lg shadow-brand-orange-dark/10 relative">
                    <Bot size={22} className="text-brand-orange" />
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-zinc-900 animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-xs font-black uppercase tracking-wider text-zinc-100">Coach Letni AI</h3>
                      <span className="bg-brand-orange/10 border border-brand-orange/20 text-brand-orange text-[7px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-widest">Active</span>
                    </div>
                    <p className="text-[9px] text-zinc-400 font-medium">Twój osobisty opiekun metamorfozy 24/7</p>
                  </div>
                </div>
                
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-8 h-8 rounded-full bg-zinc-950 border border-zinc-850 flex items-center justify-center hover:bg-zinc-850 text-zinc-400 hover:text-white transition-all cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Quick Info Bar */}
              <div className="bg-black/40 px-4 py-2 border-b border-zinc-900 flex items-center justify-between text-[8px] font-black uppercase tracking-widest text-zinc-500 font-mono">
                <div className="flex items-center gap-1">
                  <Flame size={10} className="text-brand-orange" />
                  <span>Streak: {state.mainStreak} Dni</span>
                </div>
                <div className="flex items-center gap-1">
                  <Activity size={10} className="text-amber-500" />
                  <span>Glow Score: {state.glowUpScore}%</span>
                </div>
                <div className="flex items-center gap-1">
                  <Smile size={10} className="text-emerald-500" />
                  <span>Poziom: {state.level}</span>
                </div>
              </div>

              {/* Chat Messages Body */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-950/60 custom-scrollbar">
                
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                  >
                    {/* Avatar */}
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border ${
                      msg.role === "user" 
                        ? "bg-zinc-800 border-zinc-700 text-zinc-350 font-black text-[9px] font-mono" 
                        : "bg-brand-orange/10 border-brand-orange/20 text-brand-orange"
                    }`}>
                      {msg.role === "user" ? "JA" : <Bot size={14} />}
                    </div>

                    {/* Balloon Bubble */}
                    <div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 shadow-sm ${
                      msg.role === "user"
                        ? "bg-brand-orange text-black font-semibold rounded-tr-none"
                        : "bg-zinc-900 border border-zinc-850 rounded-tl-none text-zinc-100"
                    }`}>
                      {msg.role === "user" ? (
                        <p className="text-[11px] leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      ) : (
                        <div className="space-y-1.5">{renderMessageText(msg.text)}</div>
                      )}
                      <p className={`text-[7px] mt-1.5 text-right font-mono font-medium ${
                        msg.role === "user" ? "text-black/60" : "text-zinc-500"
                      }`}>
                        {msg.timestamp}
                      </p>
                    </div>
                  </div>
                ))}

                {/* Loading indicator */}
                {isLoading && (
                  <div className="flex items-start gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-brand-orange/10 border border-brand-orange/20 text-brand-orange flex items-center justify-center shrink-0">
                      <Bot size={14} className="animate-spin" />
                    </div>
                    <div className="bg-zinc-900 border border-zinc-850 rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-1.5 shadow-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Prompt Suggesters */}
              {messages.length < 5 && (
                <div className="px-4 py-2 bg-zinc-950 border-t border-zinc-900">
                  <p className="text-[8px] text-zinc-500 font-black uppercase tracking-widest mb-1.5 font-mono">Szybkie pytania do trenera:</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {quickPrompts.map((p, i) => (
                      <button
                        key={i}
                        onClick={() => handleSend(p.text)}
                        className="p-2 bg-zinc-900 hover:bg-brand-orange/10 border border-zinc-850 hover:border-brand-orange/30 rounded-xl text-left text-[9px] text-zinc-300 font-bold tracking-tight transition-all flex items-center justify-between group cursor-pointer"
                      >
                        <span>{p.text}</span>
                        <ChevronRight size={10} className="text-zinc-500 group-hover:text-brand-orange group-hover:translate-x-0.5 transition-all" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input Area */}
              <div className="bg-zinc-900 border-t border-zinc-850 p-3 pb-5 flex gap-2 items-center">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend(input)}
                  placeholder="Wpisz treść pytania (np. dieta, trening)..."
                  className="flex-1 bg-zinc-950 border border-zinc-850 rounded-xl px-3.5 py-2.5 text-[11px] text-white placeholder-zinc-500 focus:outline-none focus:border-brand-orange/50 transition-all font-semibold"
                  disabled={isLoading}
                />
                <button
                  onClick={() => handleSend(input)}
                  disabled={!input.trim() || isLoading}
                  className="p-2.5 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-black font-black transition-all disabled:opacity-50 disabled:hover:bg-brand-orange flex items-center justify-center cursor-pointer shadow-md shadow-brand-orange-dark/15"
                >
                  <Send size={14} />
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
