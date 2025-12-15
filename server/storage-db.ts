import { eq, and, like, gte, gt } from "drizzle-orm";
import { randomUUID } from "crypto";
import { db } from "./db";
import {
  users,
  type User,
  type InsertUser,
  pilgrimageSites,
  type PilgrimageSite,
  homestays,
  type Homestay,
  artisans,
  type Artisan,
  yogaPoses,
  type YogaPose,
  shlokas,
  type Shloka,
  chatMessages,
  type ChatMessage,
  type InsertChatMessage,
  itineraries,
  type Itinerary,
  crowdPredictions,
  type CrowdPrediction,
  ecoTips,
  type EcoTip,
  ecoTasks,
  type EcoTask,
  socialPosts,
  type SocialPost,
  albumHistory,
  type AlbumHistory,
  foodCulture,
  type FoodCulture,
  festivals,
  type Festival,
  userLocations,
  type UserLocation,
  type InsertUserLocation,
} from "@shared/schema";

// Storage interface backed by Postgres via drizzle-orm.
// All domain data should come from validated, curated sources that you load into the DB
// (e.g., official tourism APIs, scripture datasets). No mock seed data is used here.

// Haversine distance calculation helper
function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getSites(): Promise<PilgrimageSite[]>;
  getSiteById(id: string): Promise<PilgrimageSite | undefined>;
  getSitesByCategory(category: string): Promise<PilgrimageSite[]>;
  getSitesByState(state: string): Promise<PilgrimageSite[]>;

  getHomestays(): Promise<Homestay[]>;
  getHomestayById(id: string): Promise<Homestay | undefined>;
  getHomestaysByLocation(location: string): Promise<Homestay[]>;

  getArtisans(): Promise<Artisan[]>;
  getArtisanById(id: string): Promise<Artisan | undefined>;
  getArtisansByCraft(craft: string): Promise<Artisan[]>;

  getYogaPoses(): Promise<YogaPose[]>;
  getYogaPoseById(id: string): Promise<YogaPose | undefined>;
  getYogaPosesByCategory(category: string): Promise<YogaPose[]>;

  getShlokas(): Promise<Shloka[]>;
  getShlokaById(id: string): Promise<Shloka | undefined>;
  getShlokasBySource(source: string): Promise<Shloka[]>;

  getChatMessages(sessionId: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;

  getItineraries(): Promise<Itinerary[]>;
  getItineraryById(id: string): Promise<Itinerary | undefined>;

  getCrowdPredictions(): Promise<CrowdPrediction[]>;
  getCrowdPredictionsBySite(siteId: string): Promise<CrowdPrediction[]>;

  getEcoTips(): Promise<EcoTip[]>;
  getEcoTipsByCategory(category: string): Promise<EcoTip[]>;

  // Eco Tasks
  getEcoTasks(userId: string): Promise<EcoTask[]>;
  getEcoTaskById(id: string): Promise<EcoTask | undefined>;
  createEcoTask(task: Omit<EcoTask, 'id' | 'createdAt'>): Promise<EcoTask>;
  updateEcoTask(id: string, updates: Partial<EcoTask>): Promise<EcoTask>;

  // Social Posts
  getSocialPosts(limit?: number, offset?: number): Promise<SocialPost[]>;
  getSocialPostById(id: string): Promise<SocialPost | undefined>;
  createSocialPost(post: Omit<SocialPost, 'id' | 'createdAt'>): Promise<SocialPost>;
  getUserPosts(userId: string): Promise<SocialPost[]>;

  // Album History
  getAlbumHistory(userId: string): Promise<AlbumHistory[]>;
  createAlbumHistory(album: Omit<AlbumHistory, 'id' | 'createdAt'>): Promise<AlbumHistory>;

  // Food Culture
  getFoodCulture(): Promise<FoodCulture[]>;
  getFoodCultureByCategory(category: string): Promise<FoodCulture[]>;

  // Festivals
  getFestivals(): Promise<Festival[]>;
  getFestivalsByLocation(location: string): Promise<Festival[]>;

  // Crowd Events
  createCrowdEvent(event: Omit<UserLocation, 'id' | 'expiresAt'> & { type?: 'app' | 'bluetooth' }): Promise<UserLocation>;
  getCrowdEvents(params: { latitude: number; longitude: number; radiusKm: number; hours: number }): Promise<UserLocation[]>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [row] = await db.select().from(users).where(eq(users.id, id));
    return row;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [row] = await db.select().from(users).where(eq(users.username, username));
    return row;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // schema.users.id is NOT nullable and has no DB default, so we must generate it here.
    const [row] = await db
      .insert(users)
      .values({ id: randomUUID(), ...insertUser })
      .returning();
    return row;
  }

  async getSites(): Promise<PilgrimageSite[]> {
    return db.select().from(pilgrimageSites);
  }

  async getSiteById(id: string): Promise<PilgrimageSite | undefined> {
    const [row] = await db.select().from(pilgrimageSites).where(eq(pilgrimageSites.id, id));
    return row;
  }

  async getSitesByCategory(category: string): Promise<PilgrimageSite[]> {
    return db
      .select()
      .from(pilgrimageSites)
      .where(eq(pilgrimageSites.category, category));
  }

  async getSitesByState(state: string): Promise<PilgrimageSite[]> {
    return db
      .select()
      .from(pilgrimageSites)
      .where(eq(pilgrimageSites.state, state));
  }

  async getHomestays(): Promise<Homestay[]> {
    return db.select().from(homestays);
  }

  async getHomestayById(id: string): Promise<Homestay | undefined> {
    const [row] = await db.select().from(homestays).where(eq(homestays.id, id));
    return row;
  }

  async getHomestaysByLocation(location: string): Promise<Homestay[]> {
    const pattern = `%${location}%`;
    return db
      .select()
      .from(homestays)
      .where(like(homestays.location, pattern));
  }

  async getArtisans(): Promise<Artisan[]> {
    return db.select().from(artisans);
  }

  async getArtisanById(id: string): Promise<Artisan | undefined> {
    const [row] = await db.select().from(artisans).where(eq(artisans.id, id));
    return row;
  }

  async getArtisansByCraft(craft: string): Promise<Artisan[]> {
    const pattern = `%${craft}%`;
    return db
      .select()
      .from(artisans)
      .where(like(artisans.craft, pattern));
  }

  async getYogaPoses(): Promise<YogaPose[]> {
    return db.select().from(yogaPoses);
  }

  async getYogaPoseById(id: string): Promise<YogaPose | undefined> {
    const [row] = await db.select().from(yogaPoses).where(eq(yogaPoses.id, id));
    return row;
  }

  async getYogaPosesByCategory(category: string): Promise<YogaPose[]> {
    return db
      .select()
      .from(yogaPoses)
      .where(eq(yogaPoses.category, category));
  }

  async getShlokas(): Promise<Shloka[]> {
    return db.select().from(shlokas);
  }

  async getShlokaById(id: string): Promise<Shloka | undefined> {
    const [row] = await db.select().from(shlokas).where(eq(shlokas.id, id));
    return row;
  }

  async getShlokasBySource(source: string): Promise<Shloka[]> {
    const pattern = `%${source}%`;
    return db
      .select()
      .from(shlokas)
      .where(like(shlokas.source, pattern));
  }

  async getChatMessages(sessionId: string): Promise<ChatMessage[]> {
    return db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.sessionId, sessionId))
      .orderBy(chatMessages.timestamp);
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    // schema.chat_messages.id is NOT nullable and has no DB default, so we must generate it here.
    // Also set timestamp at write-time so ordering works correctly.
    const [row] = await db
      .insert(chatMessages)
      .values({
        id: randomUUID(),
        timestamp: new Date().toISOString(),
        ...insertMessage,
      })
      .returning();
    return row;
  }

  async getItineraries(): Promise<Itinerary[]> {
    return db.select().from(itineraries);
  }

  async getItineraryById(id: string): Promise<Itinerary | undefined> {
    const [row] = await db.select().from(itineraries).where(eq(itineraries.id, id));
    return row;
  }

  async getCrowdPredictions(): Promise<CrowdPrediction[]> {
    return db.select().from(crowdPredictions);
  }

  async getCrowdPredictionsBySite(siteId: string): Promise<CrowdPrediction[]> {
    return db
      .select()
      .from(crowdPredictions)
      .where(eq(crowdPredictions.siteId, siteId));
  }

  async getEcoTips(): Promise<EcoTip[]> {
    return db.select().from(ecoTips);
  }

  async getEcoTipsByCategory(category: string): Promise<EcoTip[]> {
    const pattern = `%${category}%`;
    return db
      .select()
      .from(ecoTips)
      .where(like(ecoTips.category, pattern));
  }

  async getFoodCulture(): Promise<any[]> {
    return db.select().from(foodCulture as any);
  }

  async getFoodCultureByCategory(category: string): Promise<any[]> {
    const pattern = `%${category}%`;
    return db.select().from(foodCulture as any).where(like((foodCulture as any).category, pattern));
  }

  async getFestivals(): Promise<any[]> {
    return db.select().from(festivals as any);
  }

  async getFestivalsByLocation(location: string): Promise<any[]> {
    const pattern = `%${location}%`;
    return db.select().from(festivals as any).where(like((festivals as any).location, pattern));
  }

  async getAlbumHistory(userId: string): Promise<any[]> {
    return db.select().from(albumHistory as any).where(eq((albumHistory as any).userId, userId));
  }

  async createAlbumHistory(album: any): Promise<any> {
    const [row] = await db.insert(albumHistory as any).values({ id: randomUUID(), ...album }).returning();
    return row;
  }

  async getEcoTasks(userId: string): Promise<any[]> {
    return db.select().from(ecoTasks as any).where(eq((ecoTasks as any).userId, userId));
  }

  async getEcoTaskById(id: string): Promise<any | undefined> {
    const [row] = await db.select().from(ecoTasks as any).where(eq((ecoTasks as any).id, id));
    return row;
  }

  async createEcoTask(task: any): Promise<any> {
    const [row] = await db.insert(ecoTasks as any).values({ id: randomUUID(), ...task }).returning();
    return row;
  }

  async updateEcoTask(id: string, updates: any): Promise<any> {
    const [row] = await db.update(ecoTasks as any).set(updates).where(eq((ecoTasks as any).id, id)).returning();
    return row;
  }

  async getSocialPosts(limit = 20, offset = 0): Promise<any[]> {
    return db.select().from(socialPosts as any).limit(limit).offset(offset);
  }

  async getSocialPostById(id: string): Promise<any | undefined> {
    const [row] = await db.select().from(socialPosts as any).where(eq((socialPosts as any).id, id));
    return row;
  }

  async createSocialPost(post: any): Promise<any> {
    const [row] = await db.insert(socialPosts as any).values({ id: randomUUID(), ...post }).returning();
    return row;
  }

  async getUserPosts(userId: string): Promise<any[]> {
    return db.select().from(socialPosts as any).where(eq((socialPosts as any).userId, userId));
  }

  async createCrowdEvent(event: Omit<UserLocation, 'id' | 'expiresAt'> & { type?: 'app' | 'bluetooth' }): Promise<UserLocation> {
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 hours from now
    // Remove 'type' field as it's not in the schema - type is encoded in sessionId prefix (app_ or bt_)
    const { type, ...eventData } = event;
    const [row] = await db
      .insert(userLocations)
      .values({
        id: randomUUID(),
        ...eventData,
        expiresAt,
      })
      .returning();
    return row;
  }

  async getCrowdEvents(params: { latitude: number; longitude: number; radiusKm: number; hours: number }): Promise<UserLocation[]> {
    const { latitude, longitude, radiusKm, hours } = params;
    const cutoffTime = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
    const now = new Date().toISOString();

    // Get all events and filter in memory (drizzle doesn't support spatial queries natively)
    // TODO: Optimize with PostGIS extension when needed
    const allEvents = await db
      .select()
      .from(userLocations)
      .where(
        and(
          gte(userLocations.timestamp, cutoffTime),
          gt(userLocations.expiresAt, now)
        )
      );

    // Filter by distance in memory using Haversine formula
    return allEvents.filter(event => {
      if (event.latitude == null || event.longitude == null) return false;
      const distance = haversine(latitude, longitude, event.latitude, event.longitude);
      return distance <= radiusKm;
    });
  }
}

export const storage = new DbStorage();
