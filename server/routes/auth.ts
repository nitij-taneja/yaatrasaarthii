import type { Express, Request, Response } from "express";
import { db } from "../db";
import { users } from "@shared/schema";
import { eq, sql } from "drizzle-orm";
import crypto, { randomUUID } from "crypto";
import { generateToken } from "../middleware/auth";

const PASSWORD_SALT = process.env.PASSWORD_SALT || "YAATRA_DEFAULT_SALT";

function hashPassword(password: string): string {
  return crypto
    .createHash("sha256")
    .update(password + PASSWORD_SALT)
    .digest("hex");
}

function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

export function registerAuthRoutes(app: Express) {
  // Signup endpoint
  app.post("/api/auth/signup", async (req: Request, res: Response) => {
    try {
      const { username, password, name, email } = req.body;

      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      // Check if user exists
      const [existingUser] = await db
        .select()
        .from(users)
        .where(sql`${users.username} = ${username}`);

      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      // Create new user
      const [newUser] = await db
        .insert(users)
        .values({
          id: randomUUID(),
          username,
          password: hashPassword(password),
          name: name || username,
          email: email || null,
          ecoProfilePoints: 0,
          latitude: null,
          longitude: null,
          locationName: null,
          createdAt: new Date().toISOString(),
        })
        .returning();

      // Generate token
      const token = generateToken(newUser.id);

      res.json({
        token,
        user: {
          id: newUser.id,
          username: newUser.username,
          name: newUser.name,
          email: newUser.email,
          ecoProfilePoints: newUser.ecoProfilePoints,
        },
      });
    } catch (err: any) {
      console.error("Signup error:", err);
      res.status(500).json({ message: err?.message || "Signup failed" });
    }
  });

  // Login endpoint
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      // Find user
      const [user] = await db
        .select()
        .from(users)
        .where(sql`${users.username} = ${username}`);

      if (!user) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      // Verify password
      if (!verifyPassword(password, user.password)) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      // Generate token
      const token = generateToken(user.id);

      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          email: user.email,
          ecoProfilePoints: user.ecoProfilePoints,
          locationName: user.locationName,
        },
      });
    } catch (err: any) {
      console.error("Login error:", err);
      res.status(500).json({ message: err?.message || "Login failed" });
    }
  });

  // Get current user
  app.get("/api/auth/me", async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: "No token provided" });
      }

      const token = authHeader.substring(7);
      const decoded = Buffer.from(token, "base64").toString();
      const [userId, timestamp] = decoded.split(":");
      if (!userId || !timestamp) {
        return res.status(401).json({ message: "Invalid token format" });
      }

      const [user] = await db
        .select()
        .from(users)
        .where(sql`${users.id} = ${userId}`);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          email: user.email,
          ecoProfilePoints: user.ecoProfilePoints,
          locationName: user.locationName,
        },
      });
    } catch (err: any) {
      console.error("Get user error:", err);
      res.status(401).json({ message: "Invalid token" });
    }
  });
}
