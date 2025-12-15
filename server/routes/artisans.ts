import type { Express } from "express";
import { getAllVerifiedArtisans } from "../scrapers/artisan-scraper";
import { randomUUID } from "crypto";

export function registerArtisanRoutes(app: Express) {
  app.get("/api/artisans", async (_req, res) => {
    const raw = await getAllVerifiedArtisans();

    // 🔥 MAP BACKEND → FRONTEND SHAPE
    const artisans = raw.map(a => ({
      id: randomUUID(),
      name: a.name,
      craft: a.craft,
      state: a.state,
      location: a.district,
      description: a.products?.join(", ") || a.craft,
      imageUrl: `https://source.unsplash.com/400x300/?${encodeURIComponent(a.craft)}`,
      giTag: a.gi_tagged,
      sustainable: true,
      products: a.products,
      priceRange: a.price_range,
      contactPhone: a.phone,
      workshopAvailable: false,
      shippingAvailable: a.online_available,
      yearsOfExperience: a.registered_artisans,
      awards: a.gi_tagged ? ["GI Certified Craft"] : [],
      story: `Traditional ${a.craft} artisans from ${a.district}`,
    }));

    res.json(artisans);
  });
}
