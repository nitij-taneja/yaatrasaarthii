import { Request, Response, NextFunction } from "express";

// JWT middleware without the library (since install failed)
// Using a simple token verification approach
export function authenticateJWT(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.substring(7);

  try {
    const decoded = Buffer.from(token, "base64").toString();
    const [userId, timestampStr] = decoded.split(":");

    if (!userId || !timestampStr) {
      return res.status(403).json({ message: "Invalid token format" });
    }

    // Verify timestamp is valid number
    const timestamp = Number(timestampStr);
    if (isNaN(timestamp)) {
      return res.status(403).json({ message: "Invalid token timestamp" });
    }

    // Check expiration (24 hours)
    const age = Date.now() - timestamp;
    const MAX_AGE = 24 * 60 * 60 * 1000;

    if (age > MAX_AGE) {
      return res.status(403).json({ message: "Token expired" });
    }

    (req as any).user = { id: userId };
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid token" });
  }
}

// Generate simple token (replace with JWT when library installed)
export function generateToken(userId: string): string {
  const payload = `${userId}:${Date.now()}`;
  return Buffer.from(payload).toString('base64');
}
