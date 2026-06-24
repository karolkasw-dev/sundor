/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded GoogleGenAI client
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.warn("GEMINI_API_KEY is not configured or holds placeholder value. Using rule-based fallback planner.");
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Local rules fallback generator (Polish language)
function generateRuleBasedPlan(profile: any, isAdapted: boolean = false): any[] {
  const { age, goals, fitnessLevel, dietType, badHabits } = profile;
  const tasks: any[] = [];
  
  // Fitness
  if (fitnessLevel === "Początkujący") {
    tasks.push({
      text: isAdapted ? "Zrób lekkie rozciąganie całego ciała (5 min)" : "Zrób krótki spacer cardio w szybkim tempie (15 min)",
      category: "fitness",
      xpReward: 15,
      points: 10
    });
  } else if (fitnessLevel === "Zaawansowany") {
    tasks.push({
      text: isAdapted ? "Zrób 15-minutowy trening tabaty" : "Wykonaj intensywny trening siłowy / HIIT (30 min)",
      category: "fitness",
      xpReward: 25,
      points: 15
    });
  } else {
    tasks.push({
      text: isAdapted ? "Wykonaj lekkie ćwiczenia ruchowe (10 min)" : "Wykonaj trening obwodowy w domu (20 min)",
      category: "fitness",
      xpReward: 20,
      points: 12
    });
  }

  // Dieta / Hydratacja
  if (dietType === "Bez cukru" || goals.includes("Zdrowe odżywianie")) {
    tasks.push({
      text: "Zjedz pełnowartościowy posiłek bez grama cukru dodanego",
      category: "dieta",
      xpReward: 20,
      points: 10
    });
  } else {
    tasks.push({
      text: "Zastąp jedną przetworzoną przekąskę świeżym owocem lub warzywem",
      category: "dieta",
      xpReward: 15,
      points: 8
    });
  }

  // Uroda / Pielęgnacja (Glow up core)
  if (goals.includes("Promienna cera")) {
    tasks.push({
      text: "Wykonaj letnią pielęgnację twarzy: oczyszczanie + tonik + krem SPF 50",
      category: "uroda",
      xpReward: 15,
      points: 10
    });
  } else {
    tasks.push({
      text: "Zastosuj nawilżający krem po kąpieli i zrób masaż twarzy",
      category: "uroda",
      xpReward: 15,
      points: 8
    });
  }

  // Mental / Sen / Złe nawyki
  if (badHabits.includes("Telefon przed snem")) {
    tasks.push({
      text: "Odłóż telefon 45 minut przed pójściem spać",
      category: "mental",
      xpReward: 20,
      points: 12
    });
  } else if (badHabits.includes("Zbyt mało wody")) {
    tasks.push({
      text: "Wypij dużą szklankę wody zaraz po przebudzeniu",
      category: "mental",
      xpReward: 10,
      points: 5
    });
  } else {
    tasks.push({
      text: "Zrób 5 minut uważnego oddychania lub medytacji w ciszy",
      category: "mental",
      xpReward: 15,
      points: 8
    });
  }

  // Adaptacja (jeśli dzień jest uproszczony, ucinamy do 3 najprostszych zadań)
  if (isAdapted && tasks.length > 3) {
    return tasks.slice(0, 3);
  }

  return tasks;
}

// API endpoint to generate personalized daily plan using Gemini or fallback
app.post("/api/generate-plan", async (req, res) => {
  try {
    const { profile, isAdapted, previousCheckIn } = req.body;
    
    if (!profile) {
      return res.status(400).json({ error: "Brak profilu użytkownika w żądaniu." });
    }

    const ai = getAIClient();
    
    if (!ai) {
      // Return rule-based plan if AI is unavailable
      const tasks = generateRuleBasedPlan(profile, isAdapted);
      return res.json({
        tasks,
        isAdapted,
        adaptationReason: isAdapted ? "Automatyczne uproszczenie planu po słabszym check-inie lub opuszczonym dniu." : undefined,
        source: "local_rules"
      });
    }

    // Prepare prompt
    const adaptText = isAdapted 
      ? "UWAGA: Użytkownik ma dziś gorszy dzień (niski poziom energii, mało snu lub opuszczony dzień). Wygeneruj lżejsze, łatwiejsze micro-zadania (maksymalnie 3 zadania), które pomogą utrzymać passę (soft streak) bez zbytniego przemęczania."
      : "Wygeneruj standardowy optymalny plan 4-5 micro-zadań na dzisiejszy dzień.";

    const prompt = `
Jesteś starszym inżynierem biomechaniki, dietetykiem i trenerem osobistym tworzącym spersonalizowany letni plan "glow-up" (transformacji wizerunkowej i zdrowotnej).
Wygeneruj listę od 3 do 5 konkretnych, mierzalnych, krótkich i motywujących mikro-zadań (micro-tasks) na dzisiaj, dostosowanych do profilu użytkownika.

PROFIL UŻYTKOWNIKA:
- Wiek: ${profile.age} lat
- Płeć: ${profile.gender}
- Cele na lato: ${profile.goals ? profile.goals.join(", ") : "Ogólna poprawa sylwetki i energii"}
- Poziom aktywności: ${profile.fitnessLevel}
- Rodzaj diety: ${profile.dietType}
- Złe nawyki do zwalczenia: ${profile.badHabits ? profile.badHabits.join(", ") : "brak"}
- Cel nawodnienia: ${profile.dailyWaterTarget || 2}L wody dziennie

STATUS DNIA:
${adaptText}

WYMAGANIA DOTYCZĄCE ZADAŃ:
1. Każde zadanie musi być proste do wykonania w ciągu 5-30 minut (mikro-nawyki).
2. Zadania muszą mieć przypisaną jedną z kategorii: "fitness", "dieta", "uroda", "mental".
3. Zadania muszą być sformułowane zwięźle, w języku polskim, w trybie rozkazującym (np. "Wypij szklankę wody z cytryną", "Zrób 15-minutowy spacer o zachodzie słońca").
4. Przypisz nagrodę XP (10-25) oraz punkty (5-15) proporcjonalnie do trudności zadania.

Zwróć plan w formacie JSON zgodnym z określonym schematem, bez żadnego dodatkowego markdownu czy komentarzy.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Jesteś wspierającym trenerem transformacji letniej (Glow Up). Zwracasz wyłącznie uporządkowane dane JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "Lista zadań na dzisiejszy dzień",
          items: {
            type: Type.OBJECT,
            properties: {
              text: {
                type: Type.STRING,
                description: "Zwięzły tekst zadania po polsku, maks 60 znaków"
              },
              category: {
                type: Type.STRING,
                description: "Kategoria: 'fitness' | 'dieta' | 'uroda' | 'mental'"
              },
              xpReward: {
                type: Type.INTEGER,
                description: "Punkty doświadczenia XP (10-25)"
              },
              points: {
                type: Type.INTEGER,
                description: "Punkty ogólne (5-15)"
              }
            },
            required: ["text", "category", "xpReward", "points"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Pusta odpowiedź z modelu Gemini.");
    }

    const tasks = JSON.parse(text.trim());
    return res.json({
      tasks: tasks.map((t: any, index: number) => ({
        id: `gemini-${Date.now()}-${index}`,
        ...t
      })),
      isAdapted,
      adaptationReason: isAdapted ? "Wygenerowano uproszczone micro-wyzwania w celu regeneracji." : undefined,
      source: "gemini-3.5-flash"
    });

  } catch (error: any) {
    console.error("Gemini API error, reverting to fallback rule-based planner:", error);
    // Silent failover to local engine
    try {
      const profile = req.body.profile;
      const isAdapted = req.body.isAdapted || false;
      const tasks = generateRuleBasedPlan(profile, isAdapted);
      return res.json({
        tasks: tasks.map((t: any, index: number) => ({
          id: `fallback-${Date.now()}-${index}`,
          ...t
        })),
        isAdapted,
        adaptationReason: isAdapted ? "Automatyczne uproszczenie planu po słabszym check-inie (Asekuracyjny)." : undefined,
        source: "local_rules_fallback",
        error: error.message
      });
    } catch (innerError: any) {
      return res.status(500).json({ error: "Błąd planowania.", details: innerError.message });
    }
  }
});

// API endpoint for persistent AI Coach conversation
app.post("/api/chat-coach", async (req, res) => {
  try {
    const { message, chatHistory, profile, stateSummary } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: "Brak wiadomości użytkownika." });
    }

    const ai = getAIClient();
    
    if (!ai) {
      // Warm, helpful fallback in case of missing API key (supports full polish translation)
      const name = profile?.name || "Mistrzu";
      return res.json({
        reply: `Cześć **${name}**! 👋\n\nJako Twój wirtualny **Trener Letniej Metamorfozy**, jestem niesamowicie dumny z Twojej drogi! Trzymaj tak dalej!\n\n*Uwaga: Twój klucz API dla modelu Gemini nie został skonfigurowany w środowisku (ustawieniach). Poproś o wklejenie klucza GEMINI_API_KEY, aby odblokować moje pełne, interaktywne wsparcie AI.* 🛡️\n\nObecnie Twój **Glow Score wynosi ${stateSummary?.glowUpScore || 0}%**, a seria to **${stateSummary?.mainStreak || 0} dni**! Pracuj ciężko, a lato będzie Twoje!`,
        source: "local_rules_fallback"
      });
    }

    // Build rich, multi-domain system instructions for the coach
    const systemInstruction = `Jesteś profesjonalnym, niezwykle charyzmatycznym i motywującym Trenerem Letniej Metamorfozy (Summer Glow-Up Coach). Twój styl jest bezpośredni, energetyzujący, pełen pasji i profesjonalizmu (jak elitarny trener personalny, dietetyk i ekspert ds. pielęgnacji w jednym). Twoim celem jest pomóc użytkownikowi osiągnąć jego cele letniej transformacji ("glow-up").

Używaj języka polskiego. Zwracaj się bezpośrednio do użytkownika (używaj formy "Ty", dopasowując formę gramatyczną do płci użytkownika).

PROFIL UŻYTKOWNIKA:
- Imię: ${profile?.name || "Glow-up Champion"}
- Płeć: ${profile?.gender || "Nie określono"}
- Wiek: ${profile?.age || "Nie określono"} lat
- Cele transformacji: ${profile?.goals ? profile.goals.join(", ") : "Ogólna metamorfoza i lepsze nawyki"}
- Poziom sprawności: ${profile?.fitnessLevel || "Średni"}
- Dieta: ${profile?.dietType || "Zbalansowana"}
- Złe nawyki do wyeliminowania: ${profile?.badHabits ? profile.badHabits.join(", ") : "Brak"}
- Cel wody: ${profile?.dailyWaterTarget || 2} litra dziennie

BIEŻĄCY STAN METAMORFOZY:
- Poziom użytkownika: ${stateSummary?.level || 1}
- Wynik Glow-Up Score: ${stateSummary?.glowUpScore || 0}%
- Bieżąca seria dni bez przerwy (Streak): ${stateSummary?.mainStreak || 0} dni
- Zapisy wagi: ${stateSummary?.weightLogsCount || 0} wpisów
- Zapisy posiłków: ${stateSummary?.dietLogsCount || 0} wpisów dzisiaj

Odpowiadaj krótko i konkretnie, w formie ustrukturyzowanej (używaj list, pogrubień dla kluczowych pojęć, maksymalnie 2-3 krótkie akapity). Twoje rady muszą mieć "ręce i nogi" - mają być naukowo poparte, precyzyjne i łatwe do natychmiastowego wdrożenia. Nie larpuj, nie generuj kodu, skup się w 100% na wsparciu, diecie, treningu, pielęgnacji skóry (SPF, nawilżenie) i zdrowiu psychicznym.`;

    const contents = [];
    
    // Add history (last 8 messages to prevent token bloat)
    if (chatHistory && Array.isArray(chatHistory)) {
      const recentHistory = chatHistory.slice(-8);
      for (const msg of recentHistory) {
        contents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        });
      }
    }
    
    // Append current message
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.75,
      }
    });

    return res.json({
      reply: response.text || "Przepraszam, nie mogłem sformułować odpowiedzi. Ponów próbę za chwilę!",
      source: "gemini-3.5-flash"
    });

  } catch (error: any) {
    console.error("Gemini AI Coach Chat Endpoint Error:", error);
    return res.status(500).json({ error: "Błąd komunikacji z trenerem.", details: error.message });
  }
});

// Configure Vite or Serve static site
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Summer Glow Up Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
