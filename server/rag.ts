import { ilike, or, sql } from "drizzle-orm";
import { db } from "./db";
import {
  pilgrimageSites,
  homestays,
  artisans,
  yogaPoses,
  shlokas,
  itineraries,
  ecoTips,
  crowdPredictions,
} from "@shared/schema";

import { generateAnswer, generateSpeech } from "./multi-llm";
import { storage } from "./storage-db";
import { searchWeb, researchTopic } from "./services/web-search";
import { randomUUID } from "crypto";
import sharp from "sharp";
import fs from "fs/promises";
import path from "path";
import * as pdfParse from "pdf-parse";

// AI Album Types and Interfaces
export interface PhotoAnalysis {
  id: string;
  imageUrl: string;
  location?: string;
  culture?: string;
  emotion?: string;
  description: string;
  timestamp?: string;
}

export interface AIAlbum {
  id: string;
  title: string;
  photos: PhotoAnalysis[];
  story: {
    narration: string;
    keyMoments: string[];
    spiritualInsights: string[];
    culturalHighlights: string[];
  };
  media: {
    audioPodcast?: string; // URL to generated audio
    video?: string; // URL to generated video
    presentation?: string; // URL to PPT/slideshow
  };
  createdAt: string;
  duration: number; // in minutes
}

export interface AlbumRequest {
  photos: string[]; // Base64 encoded images
  title?: string;
  preferences?: {
    outputType: "audio" | "video" | "presentation" | "all";
    language: string;
    includeNarration: boolean;
    musicStyle?: string;
  };
  // Gift mode and custom prompt support
  customPrompt?: string;
  isGift?: boolean;
  recipientName?: string;
}

export type SourceType =
  | "site"
  | "homestay"
  | "artisan"
  | "yoga_pose"
  | "shloka"
  | "itinerary"
  | "eco_tip"
  | "crowd";

export interface RAGContextChunk {
  sourceType: SourceType;
  id: string;
  title?: string;
  snippet: string;
  distance?: number;
}

function makePattern(query: string): string {
  const trimmed = query.trim().slice(0, 200);
  return `%${trimmed}%`;
}

export async function retrieveContexts(
  question: string,
  maxPerType = 3,
  useEmbeddings = true,
): Promise<RAGContextChunk[]> {
  const pattern = makePattern(question || "");
  const contexts: RAGContextChunk[] = [];

  // ChromaDB removed - using only SQL search for now
  // Semantic search with embeddings has been disabled

  // Add web search results for verified information (if database context is limited)
  if (contexts.length < 3) {
    try {
      const webResults = await searchWeb(question, 3);
      for (const result of webResults) {
        contexts.push({
          sourceType: "site" as SourceType,
          id: `web-${result.source}`,
          title: result.title,
          snippet: `${result.snippet} [Source: ${result.source} - ${result.link}]`,
        });
      }
    } catch (err) {
      console.error("Web search error:", err);
    }
  }

  // Sites
  const sites = await db
    .select()
    .from(pilgrimageSites)
    .where(sql`${pilgrimageSites.name} ILIKE ${pattern} OR ${pilgrimageSites.description} ILIKE ${pattern} OR ${pilgrimageSites.significance} ILIKE ${pattern}`)
    .limit(maxPerType);

  for (const s of sites) {
    contexts.push({
      sourceType: "site",
      id: s.id,
      title: s.name,
      snippet: `${s.name} (${s.location}, ${s.state}). Significance: ${s.significance ?? ""}`,
    });
  }

  // Shlokas
  const shlokaRows = await db
    .select()
    .from(shlokas)
    .where(or(
      ilike(shlokas.textSanskrit, pattern),
      ilike(shlokas.translation, pattern)
    ))
    .limit(maxPerType);

  for (const sh of shlokaRows) {
    contexts.push({
      sourceType: "shloka",
      id: sh.id,
      title: `${sh.source} ${sh.chapter ?? ""}:${sh.verse ?? ""}`.trim(),
      snippet: `${sh.textSanskrit} | ${sh.translation}`,
    });
  }

  // Yoga poses
  const poses = await db
    .select()
    .from(yogaPoses)
    .where(or(
      ilike(yogaPoses.name, pattern),
      ilike(yogaPoses.namesSanskrit, pattern),
      ilike(yogaPoses.description, pattern)
    ))
    .limit(maxPerType);

  for (const p of poses) {
    contexts.push({
      sourceType: "yoga_pose",
      id: p.id,
      title: p.name,
      snippet: `${p.name} (${p.namesSanskrit ?? ""}) – ${p.description}`,
    });
  }

  // Itineraries
  const itinRows = await db
    .select()
    .from(itineraries)
    .where(or(
      ilike(itineraries.name, pattern),
      ilike(itineraries.description, pattern)
    ))
    .limit(maxPerType);

  for (const it of itinRows) {
    contexts.push({
      sourceType: "itinerary",
      id: it.id,
      title: it.name,
      snippet: `${it.name} – Duration: ${it.duration} days. ${it.description ?? ""}`,
    });
  }

  // Eco tips
  const ecoRows = await db
    .select()
    .from(ecoTips)
    .where(
      or(
        ilike(ecoTips.title, pattern),
        ilike(ecoTips.description, pattern)
      )
    )
    .limit(maxPerType);

  for (const e of ecoRows) {
    contexts.push({
      sourceType: "eco_tip",
      id: e.id,
      title: e.title,
      snippet: `${e.title} – ${e.description}`,
    });
  }

  // Artisans
  const artisanRows = await db
    .select()
    .from(artisans)
    .where(
      or(
        ilike(artisans.name, pattern),
        ilike(artisans.craft, pattern),
        ilike(artisans.description, pattern)
      )
    )
    .limit(maxPerType);

  for (const a of artisanRows) {
    contexts.push({
      sourceType: "artisan",
      id: a.id,
      title: a.name,
      snippet: `${a.name} – ${a.craft} in ${a.location}, ${a.state}. ${a.description}`,
    });
  }

  // Homestays
  const stayRows = await db
    .select()
    .from(homestays)
    .where(
      or(
        ilike(homestays.name, pattern),
        ilike(homestays.location, pattern),
        ilike(homestays.description, pattern)
      )
    )
    .limit(maxPerType);

  for (const h of stayRows) {
    contexts.push({
      sourceType: "homestay",
      id: h.id,
      title: h.name,
      snippet: `${h.name} in ${h.location} – ${h.description}`,
    });
  }

  // Only include crowd predictions if the query specifically mentions crowd-related terms
  if (question.toLowerCase().includes('crowd') ||
      question.toLowerCase().includes('भीड़') ||
      question.toLowerCase().includes('busy') ||
      question.toLowerCase().includes('timing') ||
      question.toLowerCase().includes('time') ||
      question.toLowerCase().includes('when to visit')) {

    const crowdRows = await db
      .select()
      .from(crowdPredictions)
      .limit(maxPerType);

    for (const c of crowdRows) {
      contexts.push({
        sourceType: "crowd",
        id: c.id,
        title: `Crowd forecast for site ${c.siteId} on ${c.date}`,
        snippet: `Predicted crowd: ${c.predictedCrowdLevel} (score ${c.crowdScore ?? "?"}), peak hours: ${Array.isArray(c.peakHours) ? c.peakHours.join(", ") : (c.peakHours || "N/A")}`,
      });
    }
  }

  return contexts;
}

// Smart Itinerary RAG Planner
export interface ItineraryRequest {
  destination: string;
  duration: number;
  budget: number;
  dates: {
    start: string;
    end: string;
  };
  preferences: string[];
  groupSize: number;
  transport?: "bus" | "car" | "trek";
}

export interface DayPlan {
  day: number;
  date: string;
  location: string;
  activities: Array<{
    time: string;
    activity: string;
    location: string;
    cost: number;
    duration: string;
  }>;
  accommodation: {
    name: string;
    type: string;
    cost: number;
    contact: string;
  };
  transport: {
    type: string;
    cost: number;
    details: string;
  };
  meals: Array<{
    type: string;
    cost: number;
    recommendations: string[];
  }>;
  totalCost: number;
  notes: string[];
}

export interface SmartItinerary {
  id: string;
  title: string;
  request: ItineraryRequest;
  overview: {
    totalCost: number;
    budgetStatus: "under" | "exact" | "over";
    bestSeason: string;
    difficulty: "easy" | "moderate" | "challenging";
    highlights: string[];
  };
  dayPlans: DayPlan[];
  emergencyContacts: Array<{
    service: string;
    number: string;
    location: string;
  }>;
  weatherForecast: Array<{
    date: string;
    condition: string;
    temperature: string;
    advice: string;
  }>;
  crowdPredictions: Array<{
    location: string;
    date: string;
    level: "low" | "medium" | "high";
    advice: string;
  }>;
  culturalEvents: Array<{
    name: string;
    date: string;
    location: string;
    description: string;
  }>;
  downloadablePdf?: string;
  shareableLink?: string;
}

export async function createSmartItinerary(request: ItineraryRequest): Promise<SmartItinerary> {
  try {
    // Retrieve relevant contexts for planning
    const planningQuery = `${request.destination} pilgrimage ${request.duration} days budget ${request.budget} ${request.preferences.join(' ')}`;
    const contexts = await retrieveContexts(planningQuery, 10, true);
    
    // Generate comprehensive itinerary
    const itineraryPrompt = `
    Create a detailed spiritual pilgrimage itinerary for Uttarakhand with these requirements:
    ${JSON.stringify(request, null, 2)}
    
    Using this verified context data:
    ${contexts.slice(0, 5).map(c => `${c.sourceType}: ${c.snippet}`).join('\n')}
    
    Create a comprehensive plan including:
    1. Day-by-day breakdown with specific times
    2. GMVN government accommodations where available
    3. Transport options with realistic costs
    4. Local food recommendations
    5. Crowd predictions based on season
    6. Weather considerations
    7. Cultural events or festivals
    8. Emergency contacts for each region
    9. Total budget breakdown
    10. Spiritual significance of each location
    
    Ensure all costs are realistic for Indian budget travel and accommodations are verified.
    
    Respond in JSON format with complete SmartItinerary structure.
    `;
    
    const { answer } = await generateAnswer({
      question: itineraryPrompt,
      language: "en",
      aiRole: "travel_planner",
      contexts,
      preferredModel: "gemini"
    });
    
    const itineraryData = JSON.parse(answer) as SmartItinerary;
    
    // Enhance with real-time data
    const enhancedItinerary = await enhanceItineraryWithRealtimeData(itineraryData, request);
    
    return enhancedItinerary;
  } catch (error) {
    console.error("Smart itinerary creation error:", error);
    throw new Error("Failed to create smart itinerary");
  }
}

async function enhanceItineraryWithRealtimeData(
  itinerary: SmartItinerary,
  request: ItineraryRequest
): Promise<SmartItinerary> {
  try {
    // Add weather forecasts
    // This would integrate with OpenWeatherMap API
    
    // Add crowd predictions
    // This would use existing crowd prediction service
    
    // Add cultural events
    // This would scrape Uttarakhand tourism website
    
    // Generate downloadable PDF
    // This would use a PDF generation library
    
    return {
      ...itinerary,
      id: randomUUID(),
      downloadablePdf: `/api/itinerary/${itinerary.id}/pdf`,
      shareableLink: `/itinerary/${itinerary.id}`
    };
  } catch (error) {
    console.error("Real-time enhancement error:", error);
    return itinerary;
  }
}

// Bluetooth Crowd Detection Service
export interface BluetoothDevice {
  id: string;
  rssi: number;
  timestamp: string;
  location?: {
    latitude: number;
    longitude: number;
  };
}

export interface CrowdDetectionData {
  location: string;
  deviceCount: number;
  timestamp: string;
  crowdLevel: "low" | "medium" | "high";
  radius: number;
  confidence: number;
}

export interface CrowdHeatmap {
  locations: Array<{
    id: string;
    name: string;
    coordinates: {
      latitude: number;
      longitude: number;
    };
    currentCrowd: CrowdDetectionData;
    prediction: {
      nextHour: "low" | "medium" | "high";
      nextPeak: string;
    };
  }>;
  lastUpdated: string;
}

// In-memory store for demo purposes (in production, use Redis or database)
const crowdDataStore = new Map<string, CrowdDetectionData[]>();
const deviceStore = new Map<string, Set<string>>(); // location -> device IDs

function hashDeviceId(deviceId: string): string {
  const crypto = require('crypto');
  return crypto.createHash('sha256').update(deviceId + process.env.DEVICE_HASH_SALT || 'default').digest('hex').substring(0, 16);
}

function calculateCrowdLevel(deviceCount: number, radius: number): "low" | "medium" | "high" {
  const density = deviceCount / (Math.PI * radius * radius);
  
  if (density < 0.001) return "low";
  if (density < 0.005) return "medium";
  return "high";
}

function calculateConfidence(deviceCount: number, timeWindow: number): number {
  // More devices and longer time window = higher confidence
  const baseConfidence = Math.min(deviceCount / 10, 0.8);
  const timeBonus = Math.min(timeWindow / 300, 0.2); // 5 minutes max bonus
  return baseConfidence + timeBonus;
}

export async function detectCrowdViaBluetooth(
  location: string,
  coordinates: { latitude: number; longitude: number },
  devices: BluetoothDevice[],
  radius: number = 50 // meters
): Promise<CrowdDetectionData> {
  try {
    const now = new Date().toISOString();
    const timeWindow = 5 * 60 * 1000; // 5 minutes
    
    // Filter recent devices and hash IDs for privacy
    const recentDevices = devices
      .filter(d => Date.now() - new Date(d.timestamp).getTime() < timeWindow)
      .map(d => ({ ...d, id: hashDeviceId(d.id) }));
    
    // Count unique devices
    const uniqueDevices = new Set(recentDevices.map(d => d.id));
    const deviceCount = uniqueDevices.size;
    
    // Calculate crowd level and confidence
    const crowdLevel = calculateCrowdLevel(deviceCount, radius);
    const confidence = calculateConfidence(deviceCount, timeWindow);
    
    const crowdData: CrowdDetectionData = {
      location,
      deviceCount,
      timestamp: now,
      crowdLevel,
      radius,
      confidence
    };
    
    // Store in memory (auto-cleanup after 10 minutes)
    if (!crowdDataStore.has(location)) {
      crowdDataStore.set(location, []);
    }
    const locationData = crowdDataStore.get(location)!;
    locationData.push(crowdData);
    
    // Keep only last 10 minutes of data
    const cutoff = Date.now() - (10 * 60 * 1000);
    crowdDataStore.set(location, 
      locationData.filter(d => new Date(d.timestamp).getTime() > cutoff)
    );
    
    return crowdData;
  } catch (error) {
    console.error("Bluetooth crowd detection error:", error);
    throw new Error("Failed to detect crowd via Bluetooth");
  }
}

export async function getCrowdHeatmap(siteIds: string[]): Promise<CrowdHeatmap> {
  try {
    const locations = [];
    
    for (const siteId of siteIds) {
      const site = await storage.getSiteById(siteId);
      if (!site) continue;
      
      const crowdData = crowdDataStore.get(siteId);
      const currentCrowd = crowdData && crowdData.length > 0 
        ? crowdData[crowdData.length - 1]
        : {
            location: siteId,
            deviceCount: 0,
            timestamp: new Date().toISOString(),
            crowdLevel: "low" as const,
            radius: 50,
            confidence: 0.1
          };
      
      // Simple prediction based on time and current trend
      const prediction = predictNextCrowdLevel(currentCrowd, crowdData || []);
      
      locations.push({
        id: siteId,
        name: site.name,
        coordinates: {
          latitude: 0, // Would get from site data
          longitude: 0
        },
        currentCrowd,
        prediction
      });
    }
    
    return {
      locations,
      lastUpdated: new Date().toISOString()
    };
  } catch (error) {
    console.error("Crowd heatmap generation error:", error);
    throw new Error("Failed to generate crowd heatmap");
  }
}

function predictNextCrowdLevel(
  current: CrowdDetectionData,
  historical: CrowdDetectionData[]
): { nextHour: "low" | "medium" | "high"; nextPeak: string } {
  const hour = new Date().getHours();
  const isWeekend = new Date().getDay() % 6 === 0;
  
  // Peak hours: 6-9 AM, 4-6 PM
  const isPeakHour = (hour >= 6 && hour <= 9) || (hour >= 16 && hour <= 18);
  
  let nextHour: "low" | "medium" | "high" = current.crowdLevel;
  
  if (isPeakHour && isWeekend) {
    nextHour = "high";
  } else if (isPeakHour) {
    nextHour = "medium";
  } else {
    nextHour = "low";
  }
  
  const nextPeak = isPeakHour ? "Now" : 
    hour < 6 ? "6-9 AM" : 
    hour < 16 ? "4-6 PM" : 
    "Tomorrow 6-9 AM";
  
  return { nextHour, nextPeak };
}

// Fallback: Geolocation clustering when Bluetooth is unavailable
export async function detectCrowdViaGeolocation(
  locationPoints: Array<{ latitude: number; longitude: number; timestamp: string }>,
  radius: number = 100 // meters
): Promise<CrowdDetectionData> {
  try {
    const now = Date.now();
    const timeWindow = 5 * 60 * 1000; // 5 minutes
    
    // Filter recent points
    const recentPoints = locationPoints.filter(
      p => now - new Date(p.timestamp).getTime() < timeWindow
    );
    
    // Cluster points using simple density calculation
    const centerPoint = recentPoints[0]; // Use first point as center
    if (!centerPoint) {
      throw new Error("No recent location data available");
    }
    
    const nearbyPoints = recentPoints.filter(point => {
      const distance = calculateDistance(
        centerPoint.latitude,
        centerPoint.longitude,
        point.latitude,
        point.longitude
      );
      return distance <= radius;
    });
    
    const deviceCount = nearbyPoints.length;
    const crowdLevel = calculateCrowdLevel(deviceCount, radius);
    const confidence = calculateConfidence(deviceCount, timeWindow);
    
    return {
      location: "geolocation_cluster",
      deviceCount,
      timestamp: new Date().toISOString(),
      crowdLevel,
      radius,
      confidence
    };
  } catch (error) {
    console.error("Geolocation crowd detection error:", error);
    throw new Error("Failed to detect crowd via geolocation");
  }
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Earth's radius in meters
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Bhagavad Gita PDF Processing and Embedding
export async function processBhagavadGitaPDF(): Promise<void> {
  try {
    console.log("ChromaDB removed - Bhagavad Gita PDF processing disabled");
    console.log("PDF embeddings and vector storage functionality has been removed");

    // ChromaDB functionality has been completely removed from the project
    // This function now serves as a placeholder to indicate the feature is disabled

  } catch (error) {
    console.error("Bhagavad Gita PDF processing error:", error);
  }
}

function splitTextIntoChunks(text: string, chunkSize: number): string[] {
  const chunks: string[] = [];
  const sentences = text.split(/[।\.!\?]+/);

  let currentChunk = "";
  for (const sentence of sentences) {
    if ((currentChunk + sentence).length > chunkSize && currentChunk.length > 0) {
      chunks.push(currentChunk.trim());
      currentChunk = sentence;
    } else {
      currentChunk += (currentChunk ? "। " : "") + sentence;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks.filter(chunk => chunk.length > 50); // Filter out very small chunks
}

// AI Album Creation Service
export async function createAIAlbum(request: AlbumRequest): Promise<AIAlbum> {
  try {
    const albumId = randomUUID();
    const createdAt = new Date().toISOString();

    // Analyze each photo using AI
    const photoAnalyses: PhotoAnalysis[] = [];
    for (let i = 0; i < request.photos.length; i++) {
      const photoBase64 = request.photos[i];
      const analysis = await analyzePhoto(photoBase64, i + 1);
      photoAnalyses.push(analysis);
    }

    // Generate story and narration with gift mode and custom prompt support
    const story = await generateAlbumStory(
      photoAnalyses,
      request.preferences?.language || "en",
      request.isGift,
      request.recipientName,
      request.customPrompt
    );

    // Generate media based on preferences
    const media = await generateAlbumMedia(
      photoAnalyses,
      story,
      request.preferences || { outputType: "all", language: "en", includeNarration: true }
    );

    const album: AIAlbum = {
      id: albumId,
      title: request.title || `Uttarakhand Spiritual Journey - ${new Date().toLocaleDateString()}`,
      photos: photoAnalyses,
      story,
      media,
      createdAt,
      duration: 2, // 2-minute target
    };

    return album;
  } catch (error) {
    console.error("AI Album creation error:", error);
    throw new Error("Failed to create AI album");
  }
}

async function analyzePhoto(photoBase64: string, index: number): Promise<PhotoAnalysis> {
  try {
    // Use AI to analyze the photo for location, culture, emotion
    const analysisPrompt = `
    Analyze this photo from a Uttarakhand pilgrimage trip. Describe:
    1. Location/setting (mountains, temples, villages, etc.)
    2. Cultural elements (traditional clothing, rituals, architecture, etc.)
    3. Emotions conveyed (peace, devotion, wonder, etc.)
    4. Any spiritual or cultural significance

    Provide a vivid, engaging description that captures the essence of this moment in the journey.
    Keep it concise but evocative.
    `;

    const { answer } = await generateAnswer({
      question: `Analyze photo ${index}: ${analysisPrompt}`,
      language: "en",
      aiRole: "cultural_expert",
      contexts: [],
      preferredModel: "gemini"
    });

    // Extract location, culture, emotion from the analysis
    const locationMatch = answer.match(/location[:\s]*([^.\n]+)/i);
    const cultureMatch = answer.match(/cultural?[:\s]*([^.\n]+)/i);
    const emotionMatch = answer.match(/emotion[:\s]*([^.\n]+)/i);

    return {
      id: randomUUID(),
      imageUrl: `data:image/jpeg;base64,${photoBase64}`,
      location: locationMatch ? locationMatch[1].trim() : undefined,
      culture: cultureMatch ? cultureMatch[1].trim() : undefined,
      emotion: emotionMatch ? emotionMatch[1].trim() : undefined,
      description: answer,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error("Photo analysis error:", error);
    return {
      id: randomUUID(),
      imageUrl: `data:image/jpeg;base64,${photoBase64}`,
      description: "A beautiful moment from the Uttarakhand journey",
      timestamp: new Date().toISOString(),
    };
  }
}

async function generateAlbumStory(
  photoAnalyses: PhotoAnalysis[],
  language: string,
  isGift?: boolean,
  recipientName?: string,
  customPrompt?: string
): Promise<{
  narration: string;
  keyMoments: string[];
  spiritualInsights: string[];
  culturalHighlights: string[];
}> {
  try {
    // Build the gift/custom prompt enhancement
    let giftEnhancement = "";
    if (isGift) {
      giftEnhancement = `
      🎁 IMPORTANT: This is a SPIRITUAL GIFT album meant to be shared with love.
      ${recipientName ? `Address the recipient "${recipientName}" warmly and personally throughout the narration.` : ""}
      Use blessing-style language like "May this journey bring you peace..." or "May these sacred moments bless your heart..."
      Make it feel like a heartfelt blessing, not a travel documentary.
      Focus deeply on devotion, inner peace, and divine grace.
      `;
    }

    let customEnhancement = "";
    if (customPrompt) {
      customEnhancement = `
      🙏 Creator's Special Request: ${customPrompt}
      Honor this request in the tone, emotion, and focus of the narration.
      `;
    }

    const storyPrompt = `
    ${giftEnhancement}
    ${customEnhancement}

    Create a compelling 2-minute narration script for a Uttarakhand pilgrimage journey based on these ${photoAnalyses.length} photos:

    ${photoAnalyses.map((photo, i) => `Photo ${i + 1}: ${photo.description}`).join('\n\n')}

    Create:
    1. A flowing narration script (about 300-400 words, 2 minutes when spoken)
       ${isGift && recipientName ? `- Address ${recipientName} personally at least 2-3 times` : ""}
       ${isGift ? "- Use warm, blessing-style language throughout" : ""}
    2. 3-5 key moments that define the journey
    3. 3-5 spiritual insights gained
    4. 3-5 cultural highlights experienced

    Make it poetic, spiritual, and deeply moving. ${isGift ? "This is a sacred gift meant to touch someone's heart." : "Focus on the transformative power of the pilgrimage."}
    Respond in JSON format with narration, keyMoments (array), spiritualInsights (array), culturalHighlights (array).
    `;

    const { answer } = await generateAnswer({
      question: storyPrompt,
      language,
      aiRole: "spiritual_guide",
      contexts: [],
      preferredModel: "gemini"
    });

    const storyData = JSON.parse(answer);

    return {
      narration: storyData.narration || "A beautiful journey through the sacred lands of Uttarakhand...",
      keyMoments: Array.isArray(storyData.keyMoments) ? storyData.keyMoments : [],
      spiritualInsights: Array.isArray(storyData.spiritualInsights) ? storyData.spiritualInsights : [],
      culturalHighlights: Array.isArray(storyData.culturalHighlights) ? storyData.culturalHighlights : [],
    };
  } catch (error) {
    console.error("Story generation error:", error);
    const defaultNarration = isGift && recipientName
      ? `Dear ${recipientName}, this journey through Uttarakhand's sacred landscapes is a blessing we share with you. May these moments of peace, devotion, and divine grace touch your heart...`
      : "This journey through Uttarakhand's sacred landscapes has touched our souls in ways words cannot fully express...";

    return {
      narration: defaultNarration,
      keyMoments: ["Arrival at the first sacred site", "Meditation by mountain streams", "Cultural immersion with local communities"],
      spiritualInsights: ["The power of silence in sacred spaces", "Unity of all spiritual paths", "Inner peace found in nature's embrace"],
      culturalHighlights: ["Traditional Uttarakhandi hospitality", "Ancient temple rituals", "Local artisan craftsmanship"],
    };
  }
}

async function generateAlbumMedia(
  photoAnalyses: PhotoAnalysis[],
  story: any,
  preferences: {
    outputType: "audio" | "video" | "presentation" | "all";
    language: string;
    includeNarration: boolean;
    musicStyle?: string;
  }
): Promise<{
  audioPodcast?: string;
  audioNarration?: string;
  video?: string;
  presentation?: string;
  narrationText?: string;
  downloadableContent?: boolean;
}> {
  const media: any = {
    narrationText: story.narration,
    downloadableContent: true
  };

  try {
    // Try to generate audio using ElevenLabs
    if (preferences.outputType === "audio" || preferences.outputType === "all") {
      try {
        const audioBuffer = await generateSpeech({
          text: story.narration,
          voice: "rachel",
          model: "eleven_multilingual_v2"
        });

        // Save audio file and get URL
        const audioFileName = `album-${randomUUID()}.mp3`;
        const audioDir = path.join(process.cwd(), "public", "audio");
        await fs.mkdir(audioDir, { recursive: true });
        const audioPath = path.join(audioDir, audioFileName);
        await fs.writeFile(audioPath, audioBuffer);

        media.audioPodcast = `/audio/${audioFileName}`;
        media.audioNarration = `/audio/${audioFileName}`;
        console.log(`Audio saved to: ${audioPath}`);
      } catch (audioErr: any) {
        console.warn("ElevenLabs audio generation failed, using browser TTS:", audioErr.message);
        // Flag that browser TTS should be used on frontend
        media.useBrowserTTS = true;
        media.ttsText = story.narration;
        media.ttsLanguage = preferences.language === "hi" ? "hi-IN" : "en-US";
      }
    }

    // Generate a simple HTML slideshow that can be downloaded
    if (preferences.outputType === "presentation" || preferences.outputType === "all") {
      try {
        const slideshowId = randomUUID();
        const slideshowHTML = generateHTMLSlideshow(photoAnalyses, story, slideshowId);

        const htmlDir = path.join(process.cwd(), "public", "albums");
        await fs.mkdir(htmlDir, { recursive: true });
        const htmlPath = path.join(htmlDir, `${slideshowId}.html`);
        await fs.writeFile(htmlPath, slideshowHTML, 'utf-8');

        media.presentation = `/albums/${slideshowId}.html`;
        console.log(`Slideshow saved to: ${htmlPath}`);
      } catch (presentErr: any) {
        console.warn("Presentation generation failed:", presentErr.message);
      }
    }

    // For video - provide a message about upcoming feature
    if (preferences.outputType === "video" || preferences.outputType === "all") {
      media.videoMessage = "Video generation coming soon! Use the presentation slideshow for now.";
    }

  } catch (error) {
    console.error("Media generation error:", error);
  }

  return media;
}

// Generate HTML slideshow from photos
function generateHTMLSlideshow(photos: PhotoAnalysis[], story: any, id: string): string {
  const photoSlides = photos.map((photo, idx) => `
    <div class="slide" id="slide-${idx}">
      <img src="${photo.imageUrl}" alt="Photo ${idx + 1}" />
      <div class="caption">${photo.description.slice(0, 150)}...</div>
    </div>
  `).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Spiritual Journey Album</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; }
    .container { max-width: 900px; margin: 0 auto; padding: 20px; }
    h1 { color: white; text-align: center; padding: 30px 0; font-size: 2rem; text-shadow: 2px 2px 4px rgba(0,0,0,0.3); }
    .narration { background: white; border-radius: 15px; padding: 25px; margin-bottom: 30px; box-shadow: 0 10px 40px rgba(0,0,0,0.2); }
    .narration h2 { color: #764ba2; margin-bottom: 15px; }
    .narration p { line-height: 1.8; color: #333; font-size: 1.1rem; }
    .slideshow { position: relative; background: white; border-radius: 15px; overflow: hidden; box-shadow: 0 10px 40px rgba(0,0,0,0.2); }
    .slide { display: none; animation: fadeIn 0.5s; }
    .slide.active { display: block; }
    .slide img { width: 100%; max-height: 500px; object-fit: contain; background: #000; }
    .caption { padding: 20px; color: #333; font-style: italic; text-align: center; background: #f8f9fa; }
    .controls { display: flex; justify-content: center; gap: 15px; padding: 20px; background: #f8f9fa; }
    .btn { padding: 12px 30px; border: none; border-radius: 25px; cursor: pointer; font-size: 1rem; transition: all 0.3s; }
    .btn-prev, .btn-next { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }
    .btn-prev:hover, .btn-next:hover { transform: scale(1.05); box-shadow: 0 5px 15px rgba(0,0,0,0.2); }
    .btn-speak { background: #ff6b6b; color: white; }
    .btn-speak:hover { background: #ee5a5a; }
    .highlights { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-top: 30px; }
    .highlight-card { background: white; border-radius: 15px; padding: 20px; box-shadow: 0 5px 20px rgba(0,0,0,0.1); }
    .highlight-card h3 { color: #764ba2; margin-bottom: 10px; }
    .highlight-card ul { list-style-position: inside; color: #555; }
    .highlight-card li { padding: 5px 0; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    .counter { text-align: center; padding: 10px; color: #666; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🙏 ${story.narration.slice(0, 50)}...</h1>

    <div class="narration">
      <h2>📜 Your Spiritual Journey</h2>
      <p>${story.narration}</p>
      <button class="btn btn-speak" onclick="speakNarration()" style="margin-top: 15px;">🔊 Listen to Narration</button>
    </div>

    <div class="slideshow">
      ${photoSlides}
      <div class="counter">Photo <span id="slideNum">1</span> of ${photos.length}</div>
      <div class="controls">
        <button class="btn btn-prev" onclick="changeSlide(-1)">← Previous</button>
        <button class="btn btn-next" onclick="changeSlide(1)">Next →</button>
      </div>
    </div>

    <div class="highlights">
      <div class="highlight-card">
        <h3>✨ Key Moments</h3>
        <ul>
          ${story.keyMoments.map((m: string) => `<li>${m}</li>`).join('')}
        </ul>
      </div>
      <div class="highlight-card">
        <h3>🕉️ Spiritual Insights</h3>
        <ul>
          ${story.spiritualInsights.map((s: string) => `<li>${s}</li>`).join('')}
        </ul>
      </div>
      <div class="highlight-card">
        <h3>🏛️ Cultural Highlights</h3>
        <ul>
          ${story.culturalHighlights.map((c: string) => `<li>${c}</li>`).join('')}
        </ul>
      </div>
    </div>
  </div>

  <script>
    let currentSlide = 0;
    const slides = document.querySelectorAll('.slide');
    const narrationText = ${JSON.stringify(story.narration)};

    function showSlide(n) {
      slides.forEach(s => s.classList.remove('active'));
      currentSlide = (n + slides.length) % slides.length;
      slides[currentSlide].classList.add('active');
      document.getElementById('slideNum').textContent = currentSlide + 1;
    }

    function changeSlide(dir) {
      showSlide(currentSlide + dir);
    }

    function speakNarration() {
      if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(narrationText);
        utterance.lang = 'en-IN';
        utterance.rate = 0.9;
        speechSynthesis.speak(utterance);
      } else {
        alert('Text-to-speech not supported in your browser');
      }
    }

    // Initialize
    showSlide(0);

    // Auto-advance slides every 5 seconds
    setInterval(() => changeSlide(1), 5000);
  </script>
</body>
</html>`;
}
