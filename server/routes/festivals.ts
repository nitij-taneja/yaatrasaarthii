import type { Express, Request, Response } from "express";
import { db } from "../db";
import { festivals } from "@shared/schema";
import { desc } from "drizzle-orm";
import { tavilySearch } from "../services/search-agent";

export function registerFestivalRoutes(app: Express) {

  // 1️⃣ Get all festivals
  app.get("/api/festivals", async (_req: Request, res: Response) => {
    try {
      const data = await db
        .select()
        .from(festivals)
        .orderBy(desc(festivals.monthOccurs));

      res.json(data);
    } catch (err) {
      console.error("Fetch festivals error:", err);
      res.status(500).json({ message: "Failed to fetch festivals" });
    }
  });

  // 2️⃣ AI Know More
  app.post("/api/festivals/know-more", async (req: Request, res: Response) => {
    try {
      const { festivalName, location } = req.body;

      if (!festivalName) {
        return res.status(400).json({ message: "festivalName required" });
      }

      const query = `${festivalName} festival ${location || "Uttarakhand"} history rituals significance`;

      const result = await tavilySearch(query);

      res.json({
        festival: festivalName,
        summary: result.summary,
        sources: result.sources,
      });
    } catch (err) {
      console.error("Festival AI search error:", err);
      res.status(500).json({ message: "Failed to fetch festival details" });
    }
  });
}
