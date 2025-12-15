import { pgTable, text, integer, real, serial, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name"),
  email: text("email"),
  ecoProfilePoints: integer("eco_profile_points").default(0),
  latitude: real("latitude"),
  longitude: real("longitude"),
  locationName: text("location_name"),
  createdAt: text("created_at").default(new Date().toISOString()),
});

export const insertUserSchema = createInsertSchema(users as any).pick({
  username: true,
  password: true,
  name: true,
  email: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const pilgrimageSites = pgTable("pilgrimage_sites", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  nameHindi: text("name_hindi"),
  location: text("location").notNull(),
  state: text("state").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  significance: text("significance"),
  deity: text("deity"),
  imageUrl: text("image_url"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  bestTimeToVisit: text("best_time_to_visit"),
  nearestAirport: text("nearest_airport"),
  nearestRailway: text("nearest_railway"),
  altitude: text("altitude"),
  popularFestivals: text("popular_festivals"), // JSON string
  rituals: text("rituals"), // JSON string
  timings: text("timings"),
  entryFee: text("entry_fee"),
  dressCode: text("dress_code"),
  photoAllowed: boolean("photo_allowed"),
  crowdLevel: text("crowd_level"),
});

export const insertPilgrimageSiteSchema = createInsertSchema(pilgrimageSites as any).omit({ id: true });
export type InsertPilgrimageSite = z.infer<typeof insertPilgrimageSiteSchema>;
export type PilgrimageSite = typeof pilgrimageSites.$inferSelect;

export const homestays = pgTable("homestays", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  nearestSite: text("nearest_site"),
  description: text("description").notNull(),
  hostName: text("host_name"),
  pricePerNight: integer("price_per_night").notNull(),
  currency: text("currency").default("INR"),
  rating: real("rating"),
  reviewCount: integer("review_count"),
  imageUrl: text("image_url"),
  amenities: text("amenities"), // JSON string
  mealOptions: text("meal_options"), // JSON string
  maxGuests: integer("max_guests"),
  roomType: text("room_type"),
  isEcoFriendly: boolean("is_eco_friendly"),
  localExperiences: text("local_experiences"), // JSON string
  languages: text("languages"), // JSON string
  contactPhone: text("contact_phone"),
  contactEmail: text("contact_email"),
});

export const insertHomestaySchema = createInsertSchema(homestays as any).omit({ id: true });
export type InsertHomestay = z.infer<typeof insertHomestaySchema>;
export type Homestay = typeof homestays.$inferSelect;

export const artisans = pgTable("artisans", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  craft: text("craft").notNull(),
  location: text("location").notNull(),
  state: text("state").notNull(),
  description: text("description").notNull(),
  story: text("story"),
  imageUrl: text("image_url"),
  products: text("products"), // JSON string
  priceRange: text("price_range"),
  yearsOfExperience: integer("years_of_experience"),
  awards: text("awards"), // JSON string
  giTag: boolean("gi_tag"),
  sustainable: boolean("sustainable"),
  contactPhone: text("contact_phone"),
  workshopAvailable: boolean("workshop_available"),
  shippingAvailable: boolean("shipping_available"),
});

export const insertArtisanSchema = createInsertSchema(artisans as any).omit({ id: true });
export type InsertArtisan = z.infer<typeof insertArtisanSchema>;
export type Artisan = typeof artisans.$inferSelect;

export const yogaPoses = pgTable("yoga_poses", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  namesSanskrit: text("names_sanskrit"),
  category: text("category").notNull(),
  difficulty: text("difficulty").notNull(),
  description: text("description").notNull(),
  benefits: text("benefits"), // JSON string
  instructions: text("instructions"), // JSON string
  contraindications: text("contraindications"), // JSON string
  duration: text("duration"),
  imageUrl: text("image_url"),
  videoUrl: text("video_url"),
  breathingPattern: text("breathing_pattern"),
  chakraAssociation: text("chakra_association"),
  spiritualSignificance: text("spiritual_significance"),
});

export const insertYogaPoseSchema = createInsertSchema(yogaPoses as any).omit({ id: true });
export type InsertYogaPose = z.infer<typeof insertYogaPoseSchema>;
export type YogaPose = typeof yogaPoses.$inferSelect;

export const shlokas = pgTable("shlokas", {
  id: text("id").primaryKey(),
  textSanskrit: text("text_sanskrit").notNull(),
  transliteration: text("transliteration"),
  translation: text("translation").notNull(),
  source: text("source").notNull(),
  chapter: text("chapter"),
  verse: text("verse"),
  category: text("category"),
  deity: text("deity"),
  occasion: text("occasion"),
  audioUrl: text("audio_url"),
  meaning: text("meaning"),
  context: text("context"),
});

export const insertShlokaSchema = createInsertSchema(shlokas as any).omit({ id: true });
export type InsertShloka = z.infer<typeof insertShlokaSchema>;
export type Shloka = typeof shlokas.$inferSelect;

export const chatMessages = pgTable("chat_messages", {
  id: text("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  timestamp: text("timestamp").default(new Date().toISOString()),
  language: text("language").default("en"),
  sentiment: text("sentiment"),
  intent: text("intent"),
  aiRole: text("ai_role"),
});

export const insertChatMessageSchema = createInsertSchema(chatMessages as any).omit({ id: true, timestamp: true });
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;

export const itineraries = pgTable("itineraries", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  duration: integer("duration").notNull(),
  category: text("category").notNull(),
  difficulty: text("difficulty"),
  startLocation: text("start_location"),
  endLocation: text("end_location"),
  siteIds: text("site_ids"), // JSON string
  highlights: text("highlights"), // JSON string
  estimatedCost: integer("estimated_cost"),
  currency: text("currency").default("INR"),
  bestSeason: text("best_season"),
  imageUrl: text("image_url"),
});

export const insertItinerarySchema = createInsertSchema(itineraries as any).omit({ id: true });
export type InsertItinerary = z.infer<typeof insertItinerarySchema>;
export type Itinerary = typeof itineraries.$inferSelect;

export const crowdPredictions = pgTable("crowd_predictions", {
  id: text("id").primaryKey(),
  siteId: text("site_id").notNull(),
  date: text("date").notNull(),
  predictedCrowdLevel: text("predicted_crowd_level").notNull(),
  crowdScore: integer("crowd_score"),
  peakHours: text("peak_hours"), // JSON string
  bestTimeToVisit: text("best_time_to_visit"),
  specialEvent: text("special_event"),
  weatherImpact: text("weather_impact"),
});

export const insertCrowdPredictionSchema = createInsertSchema(crowdPredictions as any).omit({ id: true });
export type InsertCrowdPrediction = z.infer<typeof insertCrowdPredictionSchema>;
export type CrowdPrediction = typeof crowdPredictions.$inferSelect;

export const ecoTips = pgTable("eco_tips", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  impactLevel: text("impact_level"),
  carbonSaved: text("carbon_saved"),
  icon: text("icon"),
  applicableSites: text("applicable_sites"), // JSON string
});

export const insertEcoTipSchema = createInsertSchema(ecoTips as any).omit({ id: true });
export type InsertEcoTip = z.infer<typeof insertEcoTipSchema>;
export type EcoTip = typeof ecoTips.$inferSelect;

// User location tracking for crowd detection (privacy-compliant)
export const userLocations = pgTable("user_locations", {
  id: text("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  siteId: text("site_id"),
  accuracy: real("accuracy").default(10),
  timestamp: text("timestamp").default(new Date().toISOString()),
  expiresAt: text("expires_at").notNull(),
});

export const insertUserLocationSchema = createInsertSchema(userLocations as any);
export type InsertUserLocation = z.infer<typeof insertUserLocationSchema>;
export type UserLocation = typeof userLocations.$inferSelect;

// Eco Progress (Simplified)
export const ecoProgress = pgTable("eco_progress", {
  userId: text("user_id").primaryKey(),
  completedTaskIds: text("completed_task_ids").notNull().default("[]"), // JSON array
  points: integer("points").notNull().default(0),
  feedback: text("feedback").notNull().default("{}"), // JSON object {taskId: {text, image?}}
  updatedAt: text("updated_at").default(new Date().toISOString()),
});

// Eco-Tourism Tasks
export const ecoTasks = pgTable("eco_tasks", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  taskType: text("task_type").notNull(), // 'daily' | 'weekly' | 'achievement'
  title: text("title").notNull(),
  description: text("description").notNull(),
  points: integer("points").notNull().default(10),
  verificationRequired: boolean("verification_required").default(true),
  imageUrl: text("image_url"), // User uploaded verification image
  status: text("status").notNull().default("pending"), // 'pending' | 'completed' | 'verified' | 'rejected'
  aiVerification: text("ai_verification"), // AI verification result/feedback
  createdAt: text("created_at").default(new Date().toISOString()),
  completedAt: text("completed_at"),
});

export const insertEcoTaskSchema = createInsertSchema(ecoTasks as any).omit({ id: true, createdAt: true });
export type InsertEcoTask = z.infer<typeof insertEcoTaskSchema>;
export type EcoTask = typeof ecoTasks.$inferSelect;

// Social Posts (Explore Feed)
export const socialPosts = pgTable("social_posts", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  userName: text("user_name").notNull(),
  content: text("content"), // Post text
  mediaUrls: text("media_urls"), // JSON array of image/video URLs
  hashtags: text("hashtags"), // JSON array of hashtags
  location: text("location"),
  likes: integer("likes").default(0),
  comments: integer("comments").default(0),
  shares: integer("shares").default(0),
  isAlbumPost: boolean("is_album_post").default(false),
  albumId: text("album_id"),
  createdAt: text("created_at").default(new Date().toISOString()),
});

export const insertSocialPostSchema = createInsertSchema(socialPosts as any).omit({ id: true, createdAt: true });
export type InsertSocialPost = z.infer<typeof insertSocialPostSchema>;
export type SocialPost = typeof socialPosts.$inferSelect;

// Album History
export const albumHistory = pgTable("album_history", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  story: text("story"), // Generated narrative
  photoUrls: text("photo_urls"), // JSON array
  videoUrl: text("video_url"),
  generatedImages: text("generated_images"), // JSON array
  audioUrl: text("audio_url"), // TTS narration
  language: text("language").default("en"),
  context: text("context"), // User's chat history/eco-profile context used
  createdAt: text("created_at").default(new Date().toISOString()),
});

export const insertAlbumHistorySchema = createInsertSchema(albumHistory as any).omit({ id: true, createdAt: true });
export type InsertAlbumHistory = z.infer<typeof insertAlbumHistorySchema>;
export type AlbumHistory = typeof albumHistory.$inferSelect;

// Food Culture
export const foodCulture = pgTable("food_culture", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  nameHindi: text("name_hindi"),
  category: text("category").notNull(), // 'traditional' | 'festival' | 'seasonal' | 'street_food'
  region: text("region").notNull(),
  description: text("description").notNull(),
  ingredients: text("ingredients"), // JSON array
  preparation: text("preparation"),
  significance: text("significance"), // Cultural/spiritual significance
  imageUrl: text("image_url"),
  bestPlace: text("best_place"), // Where to try this food
  source: text("source"), // Attribution/credit
  sourceUrl: text("source_url"),
});

export const insertFoodCultureSchema = createInsertSchema(foodCulture as any).omit({ id: true });
export type InsertFoodCulture = z.infer<typeof insertFoodCultureSchema>;
export type FoodCulture = typeof foodCulture.$inferSelect;

// Festivals
export const festivals = pgTable("festivals", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  nameHindi: text("name_hindi"),
  nameLocal: text("name_local"),
  category: text("category").notNull(), // 'religious' | 'cultural' | 'harvest' | 'regional'
  location: text("location").notNull(),
  dateType: text("date_type").notNull(), // 'fixed' | 'lunar' | 'solar'
  monthOccurs: text("month_occurs"), // Approximate timing
  duration: text("duration"), // e.g., "3 days", "1 week"
  description: text("description").notNull(),
  significance: text("significance"),
  rituals: text("rituals"), // JSON array
  attractions: text("attractions"), // JSON array
  imageUrl: text("image_url"),
  youtubeVideoId: text("youtube_video_id"), // YouTube video ID for festival celebrations
  source: text("source"),
  sourceUrl: text("source_url"),
});

export const insertFestivalSchema = createInsertSchema(festivals as any).omit({ id: true });
export type InsertFestival = z.infer<typeof insertFestivalSchema>;
export type Festival = typeof festivals.$inferSelect;

// Trekking Routes
export const trekRoutes = pgTable("trek_routes", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  difficulty: text("difficulty").notNull(), // 'easy' | 'moderate' | 'difficult' | 'challenging'
  durationDays: integer("duration_days").notNull(),
  distanceKm: real("distance_km"),
  maxAltitude: integer("max_altitude"),
  baseLocation: text("base_location").notNull(),
  bestSeason: text("best_season"), // e.g., "May-June, Sept-Oct"
  description: text("description").notNull(),
  highlights: text("highlights"), // JSON array
  route: text("route"), // JSON array of checkpoints
  permits: text("permits"), // Required permits info
  bookingUrl: text("booking_url"),
  imageUrl: text("image_url"),
  source: text("source"),
  sourceUrl: text("source_url"),
});

export const insertTrekRouteSchema = createInsertSchema(trekRoutes as any).omit({ id: true });
export type InsertTrekRoute = z.infer<typeof insertTrekRouteSchema>;
export type TrekRoute = typeof trekRoutes.$inferSelect;

export const aiRoleSchema = z.enum([
  "travel_companion",
  "cultural_expert", 
  "spiritual_guide",
  "eco_advocate",
  "travel_planner"
]);

export type AIRole = z.infer<typeof aiRoleSchema>;

export const languageSchema = z.enum([
  "en", // English
  "hi", // Hindi
  "ta", // Tamil
  "te", // Telugu
  "kn", // Kannada
  "ml", // Malayalam
  "mr", // Marathi
  "gu", // Gujarati
  "bn", // Bengali
  "pa", // Punjabi
  "or", // Odia
  "sa", // Sanskrit (for shlokas/mantras)
]);

export type Language = z.infer<typeof languageSchema>;

export const chatRequestSchema = z.object({
  message: z.string().min(1),
  sessionId: z.string(),
  language: languageSchema.optional().default("en"),
  aiRole: aiRoleSchema.optional().default("travel_companion"),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;

export const weatherDataSchema = z.object({
  location: z.string(),
  temperature: z.number(),
  condition: z.string(),
  humidity: z.number(),
  windSpeed: z.number(),
  forecast: z.array(z.object({
    date: z.string(),
    high: z.number(),
    low: z.number(),
    condition: z.string(),
  })).optional(),
});

export type WeatherData = z.infer<typeof weatherDataSchema>;
