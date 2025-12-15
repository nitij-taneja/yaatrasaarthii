import { Express, Request, Response } from "express";
import { storage } from "../storage-db";

export function registerCrowdTimeGridRoute(app: Express) {
  app.post("/api/crowd/time-grid", async (req: Request, res: Response) => {
    const { latitude, longitude, radiusKm, hours } = req.body;

    if (!latitude || !longitude || !radiusKm || !hours) {
      return res.status(400).json({ message: "Missing required parameters: latitude, longitude, radiusKm, hours" });
    }

    try {
      const events = await storage.getCrowdEvents({
        latitude: Number(latitude),
        longitude: Number(longitude),
        radiusKm: Number(radiusKm),
        hours: Number(hours),
      });

      const appUsers = events.filter(e => e.sessionId.startsWith("app_")).length;
      const bluetoothDevices = events.filter(e => e.sessionId.startsWith("bt_")).length;

      res.json({
        radiusKm: Number(radiusKm),
        hours: Number(hours),
        appUsers,
        bluetoothDevices,
        total: appUsers + bluetoothDevices,
      });
    } catch (err: any) {
      res.status(500).json({ message: err?.message || "Failed to get crowd data" });
    }
  });
}
