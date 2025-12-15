import { db } from "../db";
import { pilgrimageSites } from "@shared/schema";
import sitesData from "./uttarakhand-sites.json";

interface SiteData {
  id: string;
  name: string;
  nameHindi?: string;
  location: string;
  state: string;
  category: string;
  description: string;
  significance?: string;
  deity?: string;
  imageUrl?: string;
  latitude?: number;
  longitude?: number;
  bestTimeToVisit?: string;
  nearestAirport?: string;
  nearestRailway?: string;
  altitude?: string;
  popularFestivals?: string[];
  rituals?: string[];
  timings?: string;
  entryFee?: string;
  tags?: string[];
  whyVisit?: string;
  crowdLevel?: string;
  youtubeUrl?: string;
  nearbyPlaces?: string[];
}

export async function seedSites() {
  console.log("🌱 Seeding Uttarakhand pilgrimage sites...");
  
  try {
    const sites = (sitesData as { sites: SiteData[] }).sites;
    
    for (const site of sites) {
      // Check if site already exists
      const existing = await db
        .select()
        .from(pilgrimageSites)
        .where(({ id }) => id === site.id)
        .limit(1);
      
      if (existing.length > 0) {
        console.log(`⏭️ Site ${site.name} already exists, skipping...`);
        continue;
      }
      
      await db.insert(pilgrimageSites).values({
        id: site.id,
        name: site.name,
        nameHindi: site.nameHindi || null,
        location: site.location,
        state: site.state,
        category: site.category,
        description: site.description,
        significance: site.significance || null,
        deity: site.deity || null,
        imageUrl: site.imageUrl || null,
        latitude: site.latitude || null,
        longitude: site.longitude || null,
        bestTimeToVisit: site.bestTimeToVisit || null,
        nearestAirport: site.nearestAirport || null,
        nearestRailway: site.nearestRailway || null,
        altitude: site.altitude || null,
        popularFestivals: JSON.stringify(site.popularFestivals || []),
        rituals: JSON.stringify(site.rituals || []),
        timings: site.timings || null,
        entryFee: site.entryFee || null,
      });
      
      console.log(`✅ Seeded: ${site.name}`);
    }
    
    console.log(`\n🎉 Successfully seeded ${sites.length} pilgrimage sites!`);
    return true;
  } catch (error) {
    console.error("❌ Error seeding sites:", error);
    return false;
  }
}

// Run if executed directly
if (require.main === module) {
  seedSites()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

