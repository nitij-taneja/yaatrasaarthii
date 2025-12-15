import type { Express } from "express";
import { tavilyArtisanSearch } from "../services/artisan-search";
import { duckDuckGoSearch } from "../services/duck-search";

export function registerArtisanAIRoutes(app: Express) {
  app.get("/api/artisans/search/ai", async (req, res) => {
    const q = req.query.q as string;
    if (!q) return res.json([]);

    try {
      const results = await tavilyArtisanSearch(
        `Indian artisan ${q} Uttarakhand handicraft`
      );
      // Normalize to consistent format
      const normalized = results.map(r => ({
        id: `ai-${Date.now()}-${Math.random()}`, // Mock ID for frontend
        name: r.name,
        craft: q, // Use search query as craft
        state: "Uttarakhand",
        location: "Various locations",
        description: r.description,
        imageUrl: `https://source.unsplash.com/400x300/?${encodeURIComponent(q)}`,
        giTag: false,
        sustainable: false,
        products: [],
        priceRange: "",
        contactPhone: "",
        workshopAvailable: false,
        shippingAvailable: false,
        yearsOfExperience: 0,
        awards: [],
        story: "",
        source: r.source, // Keep source for identification
        isMock: true // Flag for frontend
      }));
      res.json(normalized);
    } catch (error) {
      // Fallback to DuckDuckGo if Tavily fails
      const fallbackResults = await duckDuckGoSearch(
        `Uttarakhand artisan ${q}`
      );
      // Normalize DuckDuckGo results
      const normalized = fallbackResults.map(r => ({
        id: `web-${Date.now()}-${Math.random()}`, // Mock ID for frontend
        name: r.title,
        craft: q, // Use search query as craft
        state: "Uttarakhand",
        location: "Various locations",
        description: r.snippet,
        imageUrl: `https://source.unsplash.com/400x300/?${encodeURIComponent(q)}`,
        giTag: false,
        sustainable: false,
        products: [],
        priceRange: "",
        contactPhone: "",
        workshopAvailable: false,
        shippingAvailable: false,
        yearsOfExperience: 0,
        awards: [],
        story: "",
        source: r.link, // Keep source for identification
        isMock: true // Flag for frontend
      }));
      res.json(normalized);
    }
  });

  app.get("/api/artisans/search/web", async (req, res) => {
    const q = req.query.q as string;
    if (!q) return res.json([]);

    const data = await duckDuckGoSearch(
      `Uttarakhand artisan ${q}`
    );

    res.json(data);
  });
}
