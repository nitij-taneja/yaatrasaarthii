import type { Express, Request, Response } from "express";
import { type Server } from "http";
import { storage } from "./storage-db";
import { synthesizeSpeech, transcribeSpeech } from "./speech";
import { chatRequestSchema } from "@shared/schema";
import { retrieveContexts, createAIAlbum, createSmartItinerary, detectCrowdViaBluetooth, getCrowdHeatmap, detectCrowdViaGeolocation, type AIAlbum, type ItineraryRequest } from "./rag";
import { generateAnswer } from "./multi-llm";

import { analyzeYogaPose } from "./yoga-trainer";
import { analyzeYogaPose as analyzeRealtimePose, getAIYogaFeedback } from "./realtime-yoga";
import { predictCrowdLevel } from "./crowd-prediction";
import { getWeatherByLocation, getWeatherForPilgrimageSite } from "./weather-service";
import { registerEcoRoutes } from "./routes/eco";
import { registerSocialRoutes } from "./routes/social";
import { registerAuthRoutes } from "./routes/auth";
import { registerUnifiedCrowdRoute } from "./routes/crowd-unified";
import { registerCrowdTimeGridRoute } from "./routes/crowd-time-grid";
import { registerCrowdAppRoutes } from "./routes/crowd-app";
import { registerArtisanRoutes } from "./routes/artisans";
import { registerArtisanAIRoutes } from "./routes/artisan-ai";
import { registerFestivalRoutes } from "./routes/festivals";
import { registerHeritageRoutes } from "./routes/heritage";
import { registerAlbumRoutes } from "./routes/album";
import { registerSitesRoutes } from "./routes/sites";
import { logUserActivity, getActiveUsers } from "./services/user-activity";
import multer from "multer";
import * as pdfParse from "pdf-parse";

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  // All routes are prefixed with /api and backed by real Postgres data via storage.
  // You are expected to populate the database from validated, domain-correct sources
  // (official tourism APIs, scripture datasets, etc.). No mock seed data is used.

  // --- Core data APIs ---

  app.get("/api/yoga-poses", async (_req: Request, res: Response) => {
    const poses = await storage.getYogaPoses();
    res.json(poses);
  });

  // Realtime Yoga Pose Analysis with AI feedback
  app.post("/api/yoga/analyze-realtime", async (req: Request, res: Response) => {
    try {
      const { poseName, keypoints } = req.body;

      if (!poseName || !keypoints) {
        return res.status(400).json({ message: "poseName and keypoints required" });
      }

      // Get deterministic pose analysis
      const analysis = analyzeRealtimePose(poseName, keypoints);

      // Get AI-powered feedback (with fallback)
      let aiFeedback = "";
      try {
        aiFeedback = await getAIYogaFeedback(poseName, keypoints);
      } catch (err: any) {
        console.error("AI feedback error:", err.message);
        aiFeedback = analysis.feedback.join(". ") + " " + analysis.corrections.join(". ");
      }

      res.json({
        ...analysis,
        aiFeedback,
      });
    } catch (err: any) {
      console.error("Yoga analysis error:", err);
      res.status(500).json({ message: err?.message || "Failed to analyze pose" });
    }
  });

  app.get("/api/shlokas", async (_req: Request, res: Response) => {
    const shlokas = await storage.getShlokas();
    res.json(shlokas);
  });

  app.get("/api/sites", async (_req: Request, res: Response) => {
    const sites = await storage.getSites();
    res.json(sites);
  });

  app.get("/api/homestays", async (_req: Request, res: Response) => {
    const homestays = await storage.getHomestays();
    res.json(homestays);
  });

  app.get("/api/artisans", async (_req: Request, res: Response) => {
    const artisans = await storage.getArtisans();
    res.json(artisans);
  });

  app.get("/api/itineraries", async (_req: Request, res: Response) => {
    const itineraries = await storage.getItineraries();
    res.json(itineraries);
  });

  app.get("/api/crowd-predictions", async (_req: Request, res: Response) => {
    const predictions = await storage.getCrowdPredictions();
    res.json(predictions);
  });

  app.get("/api/eco-tips", async (_req: Request, res: Response) => {
    const tips = await storage.getEcoTips();
    res.json(tips);
  });

  // --- Speech APIs (TTS/STT via Hugging Face) ---

  app.post("/api/tts", async (req: Request, res: Response) => {
    try {
      const { text, language } = req.body as { text?: string; language?: string };
      if (!text || typeof text !== "string") {
        res.status(400).json({ message: "Missing 'text' in body" });
        return;
      }
      const lang = typeof language === "string" ? language : "en";
      const audio = await synthesizeSpeech(text, lang);
      res.setHeader("Content-Type", "audio/mpeg");
      res.send(audio);
    } catch (err: any) {
      res.status(500).json({ message: err?.message || "TTS failed" });
    }
  });

  app.post("/api/stt", async (req: Request, res: Response) => {
    try {
      const { audioBase64, mimeType } = req.body as { audioBase64?: string; mimeType?: string };
      if (!audioBase64 || typeof audioBase64 !== "string") {
        res.status(400).json({ message: "Missing 'audioBase64' in body" });
        return;
      }
      const buffer = Buffer.from(audioBase64, "base64");
      const text = await transcribeSpeech(buffer, mimeType || "audio/wav");
      res.json({ text });
    } catch (err: any) {
      res.status(500).json({ message: err?.message || "STT failed" });
    }
  });

  // --- Chat APIs (LLM + RAG entrypoint) ---

  app.get("/api/chat/messages/:sessionId", async (req: Request, res: Response) => {
    const sessionId = req.params.sessionId;
    const messages = await storage.getChatMessages(sessionId);
    res.json(messages);
  });

  app.post("/api/chat", async (req: Request, res: Response) => {
    const parseResult = chatRequestSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ message: "Invalid chat request", issues: parseResult.error.issues });
      return;
    }

    const chatRequest = parseResult.data;

    try {
      // 1. Store user message in DB
      const userMessage = await storage.createChatMessage({
        sessionId: chatRequest.sessionId,
        role: "user",
        content: chatRequest.message,
        language: chatRequest.language,
        aiRole: chatRequest.aiRole,
        sentiment: null,
        intent: null,
      });

      // 2. Retrieve domain knowledge (RAG) from verified DB tables + ChromaDB
      const contexts = await retrieveContexts(chatRequest.message, 3, true);

      // 3. Call Multi-LLM with strict grounding to the retrieved contexts
      const { answer, model } = await generateAnswer({
        question: chatRequest.message,
        language: chatRequest.language,
        aiRole: chatRequest.aiRole,
        contexts,
      });

      // 4. Store assistant message
      const assistantMessage = await storage.createChatMessage({
        sessionId: chatRequest.sessionId,
        role: "assistant",
        content: answer,
        language: chatRequest.language,
        aiRole: chatRequest.aiRole,
        sentiment: null,
        intent: null,
      });

      res.json({ userMessage, assistantMessage, model });
    } catch (err: any) {
      res.status(500).json({ message: err?.message || "Chat processing failed" });
    }
  });

  // --- User Activity Tracking ---
  app.post("/api/activity", (req, res) => {
    try {
      const { userId, lat, lng, timestamp } = req.body;
      if (!userId || !lat || !lng || !timestamp) {
        return res.status(400).json({ message: "Invalid activity payload" });
      }

      logUserActivity({ userId, lat, lng, timestamp });
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ message: "Failed to log activity" });
    }
  });

  // --- Crowd Count API ---
  app.get("/api/crowd/active", (req, res) => {
    const { lat, lng, radius, duration } = req.query;

    const users = getActiveUsers({
      lat: Number(lat),
      lng: Number(lng),
      radiusKm: Number(radius),
      durationMs: Number(duration),
    });

    res.json({ count: users.length });
  });

  // Register new feature routes
  registerAuthRoutes(app);
  registerEcoRoutes(app);
  registerSocialRoutes(app);
  registerUnifiedCrowdRoute(app);
  registerCrowdTimeGridRoute(app);
  registerCrowdAppRoutes(app);
  registerArtisanRoutes(app);
  registerArtisanAIRoutes(app);
  registerFestivalRoutes(app);

  // Food Culture API
  app.get("/api/food-culture", async (_req: Request, res: Response) => {
    try {
      const foods = await storage.getFoodCulture();
      res.json(foods);
    } catch (err: any) {
      res.status(500).json({ message: err?.message || "Failed to fetch food culture" });
    }
  });

  // Festivals API - REMOVED: Now handled by registerFestivalRoutes()

  // Register heritage routes for cultural content and Bhagavad Gita AI
  registerHeritageRoutes(app);

  // Register AI Album routes for spiritual gift albums (includes /api/album/create and /api/album/history)
  registerAlbumRoutes(app);

  // Register extended sites routes with Know More AI feature
  registerSitesRoutes(app);

  // AI Itinerary Planner - generates realistic spiritual journey plans
  app.post("/api/itinerary/ai-plan", async (req: Request, res: Response) => {
    try {
      const { startCity, daysAvailable, interests } = req.body;

      if (!startCity || !daysAvailable) {
        return res.status(400).json({ message: "Start city and days available are required" });
      }

      const numDays = parseInt(daysAvailable, 10);
      if (isNaN(numDays) || numDays < 2 || numDays > 15) {
        return res.status(400).json({ message: "Days must be between 2 and 15" });
      }

      // Use multi-LLM to generate an intelligent itinerary
      const prompt = `You are an expert Uttarakhand pilgrimage planner. Create a ${numDays}-day spiritual journey starting from ${startCity}.

User preferences: ${interests || "General spiritual pilgrimage"}

CRITICAL RULES:
- Mountain driving: max 25-35 km/hr, max 8 hours/day
- Kedarnath requires FULL DAY (16km trek each way)
- Tungnath, Hemkund Sahib, Valley of Flowers require FULL DAY
- Never combine far sites in same day (e.g., Kedarnath + Badrinath = 2 separate days)
- Include rest/acclimatization for high altitude
- Max 1 major temple darshan per day

DISTANCES FROM ${startCity}:
- Kedarnath: 230km + 16km trek
- Badrinath: 297km by road
- Gangotri: 249km
- Yamunotri: 210km + 6km trek
- Tungnath/Chopta: 200km + 4km trek

Generate a JSON array of days with this exact structure:
[
  {
    "id": "day-1",
    "day": 1,
    "sites": [],
    "startLocation": "Starting city",
    "endLocation": "Ending city/town",
    "travelTime": "X hours by road",
    "spiritualNote": "Brief spiritual guidance for this day",
    "warnings": []
  }
]

Make the journey spiritually progressive (start gentle, build to major temples).
Include meaningful spiritual notes for each day.`;

      const { answer } = await generateAnswer({
        question: prompt,
        language: "en",
        aiRole: "travel_planner",
        contexts: [],
        preferredModel: "gemini"
      });

      // Try to parse the response as JSON
      let itinerary = [];
      try {
        // Extract JSON from the response
        const jsonMatch = answer.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          itinerary = JSON.parse(jsonMatch[0]);
        }
      } catch {
        // If parsing fails, return a basic template
        itinerary = Array.from({ length: numDays }, (_, i) => ({
          id: `day-${i + 1}`,
          day: i + 1,
          sites: [],
          startLocation: i === 0 ? startCity : "",
          endLocation: "",
          spiritualNote: i === 0 ? "Begin your sacred journey with prayers and preparation" : "",
        }));
      }

      res.json({
        success: true,
        message: `${numDays}-day spiritual journey from ${startCity} planned`,
        itinerary,
      });
    } catch (err: any) {
      console.error("AI itinerary planning error:", err);
      res.status(500).json({ message: err?.message || "Failed to generate itinerary" });
    }
  });

  return httpServer;
}
