import type { Express, Request, Response } from "express";
import { authenticateJWT } from "../middleware/auth";
import { storage } from "../storage-db";

export function registerCrowdAppRoutes(app: Express) {
  app.post("/api/crowd/app-ping", authenticateJWT, async (req: Request, res: Response) => {
    try {
      const { latitude, longitude, siteId } = req.body;
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (latitude == null || longitude == null) {
        return res.status(400).json({
          message: "latitude and longitude are required",
        });
      }

      await storage.createCrowdEvent({
        sessionId: `app_${userId}`,
        latitude: Number(latitude),
        longitude: Number(longitude),
        siteId: siteId || null,
        accuracy: 10,
        timestamp: new Date().toISOString(),
        type: "app",
      });

      res.json({ success: true });
    } catch (err: any) {
      console.error("App ping error:", err);
      res.status(500).json({ message: err?.message || "Failed to record app presence" });
    }
  });
}
