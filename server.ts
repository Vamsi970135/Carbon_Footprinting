import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with client telemetry header User-Agent: 'aistudio-build'
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Healthy check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Personalized AI carbon insights
app.post("/api/insights", async (req, res) => {
  try {
    const { profile, footprintBreakdown, totalFootprint } = req.body;

    if (!profile) {
      return res.status(400).json({ error: "Profile details are required." });
    }

    const systemPrompt = `You are an expert environmental scientist and a friendly personal sustainability coach. 
Analyze the user's carbon footprint data and generate personalized insights. 
User's data:
- Annual Carbon Footprint: ${totalFootprint.toFixed(2)} metric tons of CO2e
- Breakdown: 
  * Transport: ${footprintBreakdown.transport.toFixed(0)} kg CO2e/year
  * Energy: ${footprintBreakdown.energy.toFixed(0)} kg CO2e/year
  * Diet: ${footprintBreakdown.diet.toFixed(0)} kg CO2e/year
  * Waste/Consumption: ${footprintBreakdown.consumption.toFixed(0)} kg CO2e/year

User details:
- Car km/week: ${profile.carKmPerWeek}, Fuel type: ${profile.carType || "N/A"}
- Public transit hours/week: ${profile.transitHoursPerWeek}
- Flights/year: ${profile.flightsPerYear}
- Monthly electricity bill (kWh): ${profile.electricityKwhPerMonth}
- Monthly heating/gas (kWh equivalent): ${profile.gasKwhPerMonth}
- Solar panels installed: ${profile.hasSolar ? "Yes" : "No"}
- Diet style: ${profile.dietType}
- Food waste frequency: ${profile.foodWaste}
- Shopping level: ${profile.shoppingHabits}
- Recycling habit: ${profile.recycleHabits}

Your response must include:
1. An encouraging, analytical paragraph summarizing their performance, explaining where they excel and where they need the most focus. Use positive, climate-optimistic, and high-quality coaching tone.
2. A list of 4 concrete, actionable micro-challenges tailored to their highest carbon drivers. Specify co2SavingsKgPerYear (estimated integer savings) for each challenge. Make the save estimates realistic.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            assessment: {
              type: Type.STRING,
              description: "Markdown summarizing their carbon footprint analysis, highlighted categories, and general personal advice.",
            },
            recommendations: {
              type: Type.ARRAY,
              description: "Top 4 concrete, high-impact specific actions or challenges they should try.",
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Short catchy title, e.g. 'Meatless Mondays' or 'Power Strips Turn-Off'" },
                  category: { type: Type.STRING, description: "Must be exactly one of: transport, energy, diet, consumption" },
                  difficulty: { type: Type.STRING, description: "Must be exactly one of: easy, medium, hard" },
                  impact: { type: Type.STRING, description: "Must be exactly one of: low, medium, high" },
                  description: { type: Type.STRING, description: "Explain how to do it simply in 1-2 friendly sentences." },
                  co2SavingsKgPerYear: { type: Type.INTEGER, description: "Co2 savings in kg per year, e.g. 150 for line drying clothes." }
                },
                required: ["title", "category", "difficulty", "impact", "description", "co2SavingsKgPerYear"]
              }
            }
          },
          required: ["assessment", "recommendations"]
        }
      }
    });

    const resultText = response.text || "{}";
    res.json(JSON.parse(resultText));
  } catch (error: any) {
    console.error("Gemini Insights Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI insights." });
  }
});

// Interactive Eco-Coach chat
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, profile, currentFootprint } = req.body;

    const chatSystemInstruction = `You are "Eco-Coach", a smart, friendly, and practical sustainability bot.
Your goal is to guide the user to make small, high-impact lifestyle shifts to reduce their carbon footprint.
Keep responses concise, conversational, and highly practical (avoid wall-of-text, use bullet formatting).
Use clear carbon footprints numbers when they ask about specific numbers. For instance, LED bulbs save ~75kg CO2e/year.

The user's current carbon footprint is ${currentFootprint ? currentFootprint.toFixed(2) : "unknown"} metric tons CO2e/year.
User's Profile context:
- Diet: ${profile?.dietType || "balanced"}, Transit: ${profile?.carKmPerWeek || 0} km/week in a ${profile?.carType || "petrol"} car.
- Solar energy: ${profile?.hasSolar ? "yes" : "no"}, Recycling: ${profile?.recycleHabits || "some"}.

Acknowledge their goals, keep it super supportive, and answers their specific queries clearly. No generic introductions, start directly.`;

    // Reconstruct the chat messages for the SDK
    // The @google/genai SDK chats.create takes model and optional history, but since we receive raw messages list,
    // we can use chats.create history list. Wait, in the SDK gemini instruction, chats are initialized with:
    // const chat = ai.chats.create({ model, config: { systemInstruction } })
    // and sendMessage({ message: ... }) or sendMessageStream.
    // To support a stateless API chat loop, we can just send the chat context using generateContent or construct a chat history.
    // Let's create an ai.chats.create object and load history, then send the last message!
    
    // Convert our standard message format to SDK Content format:
    // SDK Content is: { role: 'user' | 'model', parts: [{ text: '...' }] }
    const formattedHistory = (messages || []).slice(0, -1).map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }]
    }));

    const lastMessageObj = messages[messages.length - 1];
    const lastUserMessage = lastMessageObj ? lastMessageObj.content : "Hello!";

    const chatInstance = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: chatSystemInstruction,
      },
      history: formattedHistory
    });

    const response = await chatInstance.sendMessage({
      message: lastUserMessage
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    res.status(500).json({ error: error.message || "Failed to progress conversation." });
  }
});

// Setup Vite Dev server or Production files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
