import type { Express, Request, Response } from "express";
import { tavilySearch } from "../services/search-agent";
import { geminiText } from "../services/llm-gemini";
import { groqText } from "../services/llm-text";
import sitesData from "../db/uttarakhand-sites.json";

interface SiteData {
  id: string;
  name: string;
  tags?: string[];
  whyVisit?: string;
  crowdLevel?: string;
  youtubeUrl?: string;
  nearbyPlaces?: string[];
  [key: string]: any;
}

// Get extended site data from JSON
function getExtendedSiteData(siteId: string): SiteData | undefined {
  return (sitesData as { sites: SiteData[] }).sites.find(s => s.id === siteId);
}

export function registerSitesRoutes(app: Express) {
  
  /**
   * GET /api/sites/extended
   * Get all sites with extended data (tags, whyVisit, youtubeUrl, nearbyPlaces)
   */
  app.get("/api/sites/extended", async (_req: Request, res: Response) => {
    try {
      const sites = (sitesData as { sites: SiteData[] }).sites;
      res.json(sites);
    } catch (err: any) {
      console.error("Error fetching extended sites:", err);
      res.status(500).json({ message: "Failed to fetch sites" });
    }
  });

  /**
   * GET /api/sites/extended/:id
   * Get single site with all extended data
   */
  app.get("/api/sites/extended/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const site = getExtendedSiteData(id);
      
      if (!site) {
        return res.status(404).json({ message: "Site not found" });
      }
      
      res.json(site);
    } catch (err: any) {
      res.status(500).json({ message: "Failed to fetch site" });
    }
  });

  /**
   * POST /api/sites/know-more
   * AI-powered "Know More" feature using Tavily search
   * Returns spiritual significance, history, how to reach, and visitor tips
   */
  app.post("/api/sites/know-more", async (req: Request, res: Response) => {
    try {
      const { siteName, siteId, location } = req.body;

      if (!siteName) {
        return res.status(400).json({ message: "siteName is required" });
      }

      // Build comprehensive search query
      const query = `${siteName} ${location || "Uttarakhand"} spiritual significance history pilgrimage how to reach best time to visit`;

      // Search for information
      const searchResult = await tavilySearch(query);

      // Get extended site data if available
      const extendedData = siteId ? getExtendedSiteData(siteId) : null;

      // Generate AI summary if LLM is available
      let aiSummary = searchResult.summary;
      
      if (process.env.GEMINI_API_KEY || process.env.GROQ_API_KEY) {
        const prompt = `You are a knowledgeable spiritual guide for Uttarakhand pilgrimage sites.
        
Based on this search result about ${siteName}:
${searchResult.summary}

Create a helpful response with these sections (use markdown):

## 🕉️ Spiritual Significance
(2-3 sentences about the spiritual/religious importance)

## 📜 History & Legend
(2-3 sentences about the history or associated mythology)

## 🚗 How to Reach
(Brief travel information - nearest airport, railway, road access)

## 💡 Visitor Tips
(3-4 practical tips for visitors)

Keep the tone respectful, spiritual, and helpful. Focus on Devbhoomi (Land of Gods) aspects.`;

        try {
          if (process.env.GEMINI_API_KEY) {
            aiSummary = await geminiText(prompt);
          } else if (process.env.GROQ_API_KEY) {
            aiSummary = await groqText(prompt);
          }
        } catch (llmErr) {
          console.warn("LLM generation failed, using search summary:", llmErr);
        }
      }

      res.json({
        siteName,
        summary: aiSummary,
        sources: searchResult.sources.slice(0, 3),
        extendedData: extendedData ? {
          tags: extendedData.tags,
          whyVisit: extendedData.whyVisit,
          crowdLevel: extendedData.crowdLevel,
          youtubeUrl: extendedData.youtubeUrl,
          nearbyPlaces: extendedData.nearbyPlaces,
        } : null,
      });
    } catch (err: any) {
      console.error("Know more error:", err);
      res.status(500).json({ message: "Failed to get site information" });
    }
  });
}

