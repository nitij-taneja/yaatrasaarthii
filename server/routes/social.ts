import type { Express, Request, Response } from "express";
import { db } from "../db";
import { socialPosts, users } from "@shared/schema";
import { eq, desc, like } from "drizzle-orm";
import { randomUUID } from "crypto";
import multer from "multer";
import { authenticateJWT } from "../middleware/auth";
import { haversineKm } from "../utils/distance";
import { computeFeedScore } from "../utils/feedScore";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

export function registerSocialRoutes(app: Express) {
  // Get explore feed posts
  app.get("/api/explore/posts", async (req: Request, res: Response) => {
    try {
      const lat = Number(req.query.lat);
      const lng = Number(req.query.lng);

      const posts = await db.select().from(socialPosts);

      if (!isNaN(lat) && !isNaN(lng)) {
        const usersData = await db.select().from(users);
        const userMap = new Map(usersData.map(u => [u.id, u]));

        const rankedPosts = posts.map(post => {
          const user = userMap.get(post.userId);

          let distanceKm: number | null = null;

          if (user?.latitude && user?.longitude) {
            distanceKm = haversineKm(lat, lng, user.latitude, user.longitude);
          }

          const score = computeFeedScore({
            distanceKm,
            createdAt: post.createdAt || new Date().toISOString(),
            sameLocation: Boolean(post.location && user?.locationName && post.location === user.locationName),
          });

          return {
            ...post,
            distanceKm,
            score,
          };
        });

        rankedPosts.sort((a, b) => b.score - a.score);

        res.json({ posts: rankedPosts });
      } else {
        res.json({ posts });
      }
    } catch (err: any) {
      console.error("Get posts error:", err);
      res.status(500).json({ message: err?.message || "Failed to fetch posts" });
    }
  });

  // Get user's posts
  app.get("/api/explore/posts/user/:userId", async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;

      const posts = await db
        .select()
        .from(socialPosts)
        .where(eq(socialPosts.userId, userId))
        .orderBy(desc(socialPosts.createdAt));

      res.json(posts);
    } catch (err: any) {
      console.error("Get user posts error:", err);
      res.status(500).json({ message: err?.message || "Failed to fetch user posts" });
    }
  });

  // Create a new post
  app.post(
    "/api/posts/create",
    authenticateJWT,
    upload.array("media", 10),
    async (req: Request, res: Response) => {
      try {
        const { content, hashtags, location, isAlbumPost, albumId } = req.body;
        const userId = (req as any).user.id;

      // Get user info
      const [user] = await db.select().from(users).where(eq(users.id, userId));

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Process uploaded media
      const mediaUrls: string[] = [];
      if (req.files && Array.isArray(req.files)) {
        for (const file of req.files) {
          const base64 = file.buffer.toString("base64");
          const mimeType = file.mimetype;
          mediaUrls.push(`data:${mimeType};base64,${base64}`);
        }
      }

      // Parse hashtags
      const hashtagsArray = hashtags ? (typeof hashtags === 'string' ? hashtags.split(',') : hashtags) : [];

      // Create post
      const [post] = await db
        .insert(socialPosts)
        .values({
          id: randomUUID(),
          userId,
          userName: user.name || user.username,
          content: content || "",
          mediaUrls: JSON.stringify(mediaUrls),
          hashtags: JSON.stringify(hashtagsArray),
          location: location || user.locationName || null,
          isAlbumPost: isAlbumPost === 'true' || isAlbumPost === true,
          albumId: albumId || null,
          likes: 0,
          comments: 0,
          shares: 0,
          createdAt: new Date().toISOString(),
        })
        .returning();

      res.json(post);
    } catch (err: any) {
      console.error("Create post error:", err);
      res.status(500).json({ message: err?.message || "Failed to create post" });
    }
  });

  // Like a post
  app.post("/api/posts/:postId/like", async (req: Request, res: Response) => {
    try {
      const { postId } = req.params;

      const [post] = await db.select().from(socialPosts).where(eq(socialPosts.id, postId));

      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      const [updatedPost] = await db
        .update(socialPosts)
        .set({ likes: (post.likes || 0) + 1 })
        .where(eq(socialPosts.id, postId))
        .returning();

      res.json(updatedPost);
    } catch (err: any) {
      console.error("Like post error:", err);
      res.status(500).json({ message: err?.message || "Failed to like post" });
    }
  });

  // Share a post (increment counter)
  app.post("/api/posts/:postId/share", async (req: Request, res: Response) => {
    try {
      const { postId } = req.params;

      const [post] = await db.select().from(socialPosts).where(eq(socialPosts.id, postId));

      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      const [updatedPost] = await db
        .update(socialPosts)
        .set({ shares: (post.shares || 0) + 1 })
        .where(eq(socialPosts.id, postId))
        .returning();

      res.json(updatedPost);
    } catch (err: any) {
      console.error("Share post error:", err);
      res.status(500).json({ message: err?.message || "Failed to share post" });
    }
  });

  // Delete a post
  app.delete("/api/posts/:postId", async (req: Request, res: Response) => {
    try {
      const { postId } = req.params;
      const { userId } = req.body;

      const [post] = await db.select().from(socialPosts).where(eq(socialPosts.id, postId));

      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      if (post.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      await db.delete(socialPosts).where(eq(socialPosts.id, postId));

      res.json({ message: "Post deleted successfully" });
    } catch (err: any) {
      console.error("Delete post error:", err);
      res.status(500).json({ message: err?.message || "Failed to delete post" });
    }
  });
}
