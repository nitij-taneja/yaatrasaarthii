import fs from 'fs';
import path from 'path';
import { db } from '../db';
import { pilgrimageSites, shlokas } from '../../shared/schema';

interface MythologyStory {
  title: string;
  story: string;
  source: string;
  reference_chapter: string;
  authenticity: string;
  category: string;
}

interface SanskritShloka {
  sanskrit: string;
  transliteration: string;
  translation: string;
  source: string;
  chapter: string;
  category: string;
  deity: string;
  occasion: string;
  meaning: string;
  context: string;
}

interface DeityInfo {
  name: string;
  form: string;
  significance: string;
  offerings: string[];
  mantra: string;
  importance: string;
}

interface FestivalInfo {
  name: string;
  dates: string;
  significance: string;
  rituals: string[];
  crowds: string;
}

interface SiteCulturalData {
  mythology: MythologyStory[];
  shlokas: SanskritShloka[];
  deities: DeityInfo[];
  festivals: FestivalInfo[];
  localBeliefs: string[];
  culturalEtiquette: {
    dressCode: string;
    photography: string;
    donations: string;
    food: string;
    behavior: string;
    specialNotes: string;
  };
}

class CulturalContentService {
  private culturalData: Record<string, SiteCulturalData> | null = null;

  async loadCulturalData(): Promise<void> {
    if (this.culturalData) return;

    try {
      const filePath = path.join(__dirname, '../db/authentic-mythology.json');
      const data = fs.readFileSync(filePath, 'utf8');
      this.culturalData = JSON.parse(data);
      console.log('✅ Loaded authentic cultural data for Char Dham sites');
    } catch (error) {
      console.error('❌ Failed to load cultural data:', error);
      this.culturalData = {};
    }
  }

  async seedCulturalContent(): Promise<void> {
    await this.loadCulturalData();
    if (!this.culturalData) return;

    console.log('📚 Seeding authentic cultural content...');

    for (const [siteId, siteData] of Object.entries(this.culturalData)) {
      await this.seedSiteCulturalContent(siteId, siteData);
    }

    console.log('✅ Cultural content seeded successfully');
  }

  private async seedSiteCulturalContent(siteId: string, siteData: SiteCulturalData): Promise<void> {
    try {
      // Update pilgrimage site with cultural information
      await this.updateSiteWithCulturalInfo(siteId, siteData);

      // Seed Sanskrit shlokas for this site
      await this.seedSiteShlokas(siteId, siteData.shlokas);

      console.log(`📖 Seeded cultural content for ${siteId}`);
    } catch (error) {
      console.error(`❌ Failed to seed cultural content for ${siteId}:`, error);
    }
  }

  private async updateSiteWithCulturalInfo(siteId: string, siteData: SiteCulturalData): Promise<void> {
    // Get current site data
    const existingSite = await db.execute(`SELECT * FROM pilgrimage_sites WHERE id = '${siteId}' LIMIT 1`);

    if ((existingSite as any).rows.length === 0) {
      console.warn(`⚠️ Site ${siteId} not found, skipping cultural update`);
      return;
    }

    // Prepare cultural information for database storage
    const culturalInfo = {
      mythology: JSON.stringify(siteData.mythology),
      deities: JSON.stringify(siteData.deities),
      festivals: JSON.stringify(siteData.festivals),
      localBeliefs: JSON.stringify(siteData.localBeliefs),
      culturalEtiquette: JSON.stringify(siteData.culturalEtiquette),
    };

    // Update the site with cultural information
    await db.execute(`
      UPDATE pilgrimage_sites
      SET mythology = '${culturalInfo.mythology}',
          deities = '${culturalInfo.deities}',
          festivals = '${culturalInfo.festivals}',
          local_beliefs = '${culturalInfo.localBeliefs}',
          cultural_etiquette = '${culturalInfo.culturalEtiquette}'
      WHERE id = '${siteId}'
    `);

    console.log(`🕉️ Updated ${siteId} with authentic cultural information`);
  }

  private async seedSiteShlokas(siteId: string, shlokaList: SanskritShloka[]): Promise<void> {
    for (const shloka of shlokaList) {
      try {
        await db.insert(shlokas).values({
          id: `shloka_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          textSanskrit: shloka.sanskrit,
          transliteration: shloka.transliteration,
          translation: shloka.translation,
          source: shloka.source,
          chapter: shloka.chapter,
          verse: null, // Could be extracted from chapter if needed
          category: shloka.category,
          deity: shloka.deity,
          occasion: shloka.occasion,
          audioUrl: null, // Could be added later
          meaning: shloka.meaning,
          context: `${shloka.context} (Site: ${siteId})`,
        });
      } catch (error) {
        console.warn(`⚠️ Failed to insert shloka for ${siteId}:`, error);
      }
    }
  }

  // Get cultural information for a specific site
  async getSiteCulturalInfo(siteId: string): Promise<SiteCulturalData | null> {
    await this.loadCulturalData();
    return this.culturalData?.[siteId] || null;
  }

  // Get mythology stories for a site
  async getSiteMythology(siteId: string): Promise<MythologyStory[]> {
    const culturalInfo = await this.getSiteCulturalInfo(siteId);
    return culturalInfo?.mythology || [];
  }

  // Get shlokas for a site
  async getSiteShlokas(siteId: string): Promise<SanskritShloka[]> {
    const culturalInfo = await this.getSiteCulturalInfo(siteId);
    return culturalInfo?.shlokas || [];
  }

  // Get festivals for a site
  async getSiteFestivals(siteId: string): Promise<FestivalInfo[]> {
    const culturalInfo = await this.getSiteCulturalInfo(siteId);
    return culturalInfo?.festivals || [];
  }

  // Get cultural etiquette for a site
  async getSiteEtiquette(siteId: string): Promise<SiteCulturalData['culturalEtiquette'] | null> {
    const culturalInfo = await this.getSiteCulturalInfo(siteId);
    return culturalInfo?.culturalEtiquette || null;
  }

  // Search shlokas by keyword, deity, or category
  async searchShlokas(query: string, filters?: {
    deity?: string;
    category?: string;
    site?: string;
  }): Promise<any[]> {
    let sql = `
      SELECT * FROM shlokas WHERE
      textSanskrit LIKE '%${query}%' OR
      transliteration LIKE '%${query}%' OR
      translation LIKE '%${query}%' OR
      meaning LIKE '%${query}%' OR
      context LIKE '%${query}%'
    `;

    if (filters?.deity) {
      sql += ` AND deity = '${filters.deity}'`;
    }

    if (filters?.category) {
      sql += ` AND category = '${filters.category}'`;
    }

    if (filters?.site) {
      sql += ` AND context LIKE '%${filters.site}%'`;
    }

    sql += ' ORDER BY source, chapter';

    try {
      const results = await db.execute(sql);
      return (results as any).rows || [];
    } catch (error) {
      console.error('Shloka search error:', error);
      return [];
    }
  }

  // Get all available sites with cultural content
  getAvailableSites(): string[] {
    return this.culturalData ? Object.keys(this.culturalData) : [];
  }

  // Get statistics about cultural content
  async getContentStats(): Promise<{
    totalSites: number;
    totalShlokas: number;
    totalStories: number;
    totalFestivals: number;
  }> {
    await this.loadCulturalData();

    if (!this.culturalData) {
      return { totalSites: 0, totalShlokas: 0, totalStories: 0, totalFestivals: 0 };
    }

    const stats = {
      totalSites: Object.keys(this.culturalData).length,
      totalShlokas: Object.values(this.culturalData).reduce((sum, site) => sum + site.shlokas.length, 0),
      totalStories: Object.values(this.culturalData).reduce((sum, site) => sum + site.mythology.length, 0),
      totalFestivals: Object.values(this.culturalData).reduce((sum, site) => sum + site.festivals.length, 0),
    };

    return stats;
  }
}

// Export singleton instance
export const culturalContentService = new CulturalContentService();

// Export types
export type {
  MythologyStory,
  SanskritShloka,
  DeityInfo,
  FestivalInfo,
  SiteCulturalData
};
