import { Express, Request, Response } from "express";
import { storage } from "../storage-db";

/**
 * Crowd Intelligence Engine for Yaatra Saarthi
 *
 * Formula: Total Crowd Score = (App Users × 1.0) + (Bluetooth Devices × 0.6)
 *
 * Crowd Level Classification:
 * - Score 0–50     → Low
 * - Score 51–120   → Moderate
 * - Score 121–250  → High
 * - Score >250     → Very High
 *
 * Confidence Scoring:
 * - High   → ≥ 10 app users OR ≥ 25 BT devices
 * - Medium → some data but sparse
 * - Low    → < 3 total signals
 */

export function registerUnifiedCrowdRoute(app: Express) {
  app.post("/api/crowd/combined", async (req: Request, res: Response) => {
    const { latitude, longitude, radiusKm, hours } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({
        message: "Missing required parameters: latitude, longitude",
        explanation: "Location coordinates are required for crowd detection"
      });
    }

    const radiusKmSafe = Number(radiusKm) || 5;
    const hoursSafe = Number(hours) || 3;

    try {
      const events = await storage.getCrowdEvents({
        latitude: Number(latitude),
        longitude: Number(longitude),
        radiusKm: radiusKmSafe,
        hours: hoursSafe,
      });

      // Filter valid events only (with proper location data)
      const validEvents = events.filter(e =>
        e.latitude != null &&
        e.longitude != null &&
        e.sessionId
      );

      const appUsers = validEvents.filter(e => e.sessionId.startsWith("app_")).length;
      const bluetoothDevices = validEvents.filter(e => e.sessionId.startsWith("bt_")).length;

      const appUsersSafe = Number(appUsers) || 0;
      const bluetoothSafe = Number(bluetoothDevices) || 0;

      // STRICT FORMULA - DO NOT MODIFY WEIGHTS
      const appContribution = appUsersSafe * 1.0;
      const bluetoothContribution = bluetoothSafe * 0.6;
      const finalScore = parseFloat((appContribution + bluetoothContribution).toFixed(1));

      // Crowd Level Classification (strict thresholds)
      let crowdLevel = "Low";
      if (finalScore > 250) crowdLevel = "Very High";
      else if (finalScore > 120) crowdLevel = "High";
      else if (finalScore > 50) crowdLevel = "Moderate";

      // Confidence Scoring (mandatory)
      let confidence = "Low";
      const totalSignals = appUsersSafe + bluetoothSafe;
      if (appUsersSafe >= 10 || bluetoothSafe >= 25) {
        confidence = "High";
      } else if (totalSignals >= 3) {
        confidence = "Medium";
      }

      // Generate human-readable explanation
      let explanation = "";
      if (totalSignals === 0) {
        explanation = `No real-time data available within ${radiusKmSafe}km radius over the last ${hoursSafe} hours. This could mean the area is empty or sensors are unavailable.`;
      } else if (confidence === "Low") {
        explanation = `Limited data (${totalSignals} signals). Crowd estimate may not be accurate. Detected ${appUsersSafe} app users and ${bluetoothSafe} Bluetooth devices.`;
      } else {
        explanation = `Based on ${appUsersSafe} active app users and ${bluetoothSafe} nearby Bluetooth devices within ${radiusKmSafe}km over the last ${hoursSafe} hours. Crowd level is ${crowdLevel.toLowerCase()}.`;
      }

      res.json({
        // Core metrics
        appUsers: appUsersSafe,
        bluetoothDevices: bluetoothSafe,
        finalScore,
        crowdLevel,
        confidence,

        // Detailed breakdown
        calculation: {
          appContribution,
          bluetoothContribution,
          formula: "(App Users × 1.0) + (Bluetooth Devices × 0.6)",
        },

        // Context
        explanation,
        timestamp: new Date().toISOString(),
        radiusKm: radiusKmSafe,
        timeWindowHours: hoursSafe,

        // Data quality
        totalSignals,
        dataQuality: confidence === "High" ? "Reliable" : confidence === "Medium" ? "Acceptable" : "Limited",
      });
    } catch (err: any) {
      console.error("Crowd detection error:", err);
      res.status(500).json({
        message: err?.message || "Failed to compute crowd data",
        explanation: "An error occurred while fetching crowd data. Please try again.",
        confidence: "None",
        crowdLevel: "Unknown"
      });
    }
  });
}
