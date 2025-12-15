import type { Express, Request, Response } from "express";
import { culturalContentService } from "../services/cultural-content";
import { searchPinecone, initializeBhagavadGitaEmbeddings } from "../services/embeddings";
import { geminiText } from "../services/llm-gemini";
import { groqText } from "../services/llm-text";
import * as fs from "fs/promises";
import * as path from "path";

// Load authentic mythology data
let mythologyData: any = null;

async function loadMythologyData() {
  if (mythologyData) return mythologyData;
  
  try {
    const filePath = path.join(process.cwd(), "server", "db", "authentic-mythology.json");
    const data = await fs.readFile(filePath, "utf8");
    mythologyData = JSON.parse(data);
    console.log("✅ Loaded authentic mythology data");
    return mythologyData;
  } catch (error) {
    console.error("Failed to load mythology data:", error);
    return {};
  }
}

export function registerHeritageRoutes(app: Express) {
  // Get all cultural heritage data (mythology + shlokas)
  app.get("/api/heritage/sites", async (_req: Request, res: Response) => {
    try {
      const mythology = await loadMythologyData();
      const sites = Object.entries(mythology).map(([id, data]: [string, any]) => ({
        id,
        name: id.charAt(0).toUpperCase() + id.slice(1),
        mythology: data.mythology || [],
        shlokas: data.shlokas || [],
        deities: data.deities || [],
        festivals: data.festivals || [],
        localBeliefs: data.localBeliefs || [],
        culturalEtiquette: data.culturalEtiquette || {},
        architecture: data.architecture || {},
        historicalTimeline: data.historicalTimeline || [],
      }));
      
      res.json(sites);
    } catch (err: any) {
      res.status(500).json({ message: err?.message || "Failed to fetch heritage data" });
    }
  });

  // Get specific site cultural data
  app.get("/api/heritage/site/:siteId", async (req: Request, res: Response) => {
    try {
      const { siteId } = req.params;
      const mythology = await loadMythologyData();
      const siteData = mythology[siteId.toLowerCase()];
      
      if (!siteData) {
        return res.status(404).json({ message: "Site not found" });
      }
      
      res.json({
        id: siteId,
        ...siteData,
      });
    } catch (err: any) {
      res.status(500).json({ message: err?.message || "Failed to fetch site data" });
    }
  });

  // AI Chat with Bhagavad Gita context
  app.post("/api/heritage/ask", async (req: Request, res: Response) => {
    try {
      const { question, context } = req.body;
      
      if (!question) {
        return res.status(400).json({ message: "Question is required" });
      }

      // Search Pinecone for relevant Bhagavad Gita context
      let gitaContext = "";
      try {
        const results = await searchPinecone(question, 3);
        if (results.length > 0) {
          gitaContext = results.map(r => r.text).join("\n\n");
        }
      } catch (err) {
        console.warn("Pinecone search failed, using fallback");
      }

      // Build prompt with context
      const prompt = `You are a wise spiritual guide with deep knowledge of Indian scriptures, especially the Bhagavad Gita.
      
${gitaContext ? `Relevant verses from Bhagavad Gita:\n${gitaContext}\n\n` : ""}
${context ? `Additional context:\n${context}\n\n` : ""}

User's question: ${question}

Provide a thoughtful, spiritual response that:
1. References relevant wisdom from scriptures when applicable
2. Is practical and applicable to daily life
3. Is respectful and inclusive
4. Includes Sanskrit terms with their meanings when appropriate

Keep the response concise but meaningful (2-4 paragraphs).`;

      let answer = "";
      
      // Try Gemini first, then Groq
      try {
        if (process.env.GEMINI_API_KEY) {
          answer = await geminiText(prompt);
        } else if (process.env.GROQ_API_KEY) {
          answer = await groqText(prompt);
        } else {
          answer = "AI service not configured. Please set up GEMINI_API_KEY or GROQ_API_KEY.";
        }
      } catch (err: any) {
        console.error("AI generation error:", err.message);
        answer = "I apologize, but I'm unable to provide guidance at this moment. Please try again.";
      }

      res.json({
        question,
        answer,
        sources: gitaContext ? ["Bhagavad Gita"] : [],
      });
    } catch (err: any) {
      res.status(500).json({ message: err?.message || "Failed to process question" });
    }
  });

  // Initialize Bhagavad Gita embeddings (admin endpoint)
  app.post("/api/heritage/init-embeddings", async (_req: Request, res: Response) => {
    try {
      const success = await initializeBhagavadGitaEmbeddings();
      res.json({ success, message: success ? "Embeddings initialized" : "Failed or not configured" });
    } catch (err: any) {
      res.status(500).json({ message: err?.message || "Failed to initialize embeddings" });
    }
  });
}

