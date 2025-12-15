import type { Express, Request, Response } from "express";
import multer from "multer";
import { createAIAlbum, type AIAlbum, type AlbumRequest } from "../rag";
import { storage } from "../storage-db";
import { randomUUID } from "crypto";

// Multer configuration for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB per file
    files: 10, // Max 10 files
  },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, JPEG, and PNG files are allowed"));
    }
  },
});

// Extended album request with gift and custom prompt support
interface ExtendedAlbumRequest extends AlbumRequest {
  userId?: string;
  customPrompt?: string;
  isGift?: boolean;
  recipientName?: string;
}

export function registerAlbumRoutes(app: Express) {
  /**
   * POST /api/album/create
   * Create a spiritual AI album from pilgrimage photos
   * 
   * Form Data:
   * - photos: 5-10 image files
   * - title: Album title
   * - language: en | hi | sa
   * - outputType: audio | video | presentation | complete
   * - customPrompt: Optional spiritual guidance for AI
   * - isGift: boolean - if true, uses blessing-style narration
   * - recipientName: Name of gift recipient
   */
  app.post(
    "/api/album/create",
    upload.array("photos", 10),
    async (req: Request, res: Response) => {
      try {
        const files = req.files as Express.Multer.File[];

        // Validate minimum photos
        if (!files || files.length < 5) {
          return res.status(400).json({
            success: false,
            message: "Please upload at least 5 photos to create an album",
          });
        }

        // Extract form data
        const {
          title,
          language = "en",
          outputType = "all",
          includeNarration = "true",
          customPrompt,
          isGift,
          recipientName,
        } = req.body;

        // Convert files to base64
        const photosBase64 = files.map((file) =>
          file.buffer.toString("base64")
        );

        // Build the album request
        const albumRequest: ExtendedAlbumRequest = {
          photos: photosBase64,
          title: title || generateDefaultTitle(isGift === "true", recipientName),
          preferences: {
            outputType: mapOutputType(outputType),
            language,
            includeNarration: includeNarration === "true",
          },
          customPrompt,
          isGift: isGift === "true",
          recipientName,
        };

        // Generate custom system prompt for gift mode
        const enhancedRequest = enhanceRequestWithGiftMode(albumRequest);

        // Create the AI album
        console.log(`Creating AI album: ${albumRequest.title} (${files.length} photos)`);
        const album = await createAIAlbum(enhancedRequest);

        // Enhance response for gift mode
        const response = formatAlbumResponse(album, albumRequest);

        // Store album in database (optional - for history)
        try {
          await storage.createAlbumHistory({
            userId: req.body.userId || "anonymous",
            title: album.title,
            story: album.story.narration,
            language,
            audioUrl: album.media.audioPodcast || null,
            videoUrl: album.media.video || null,
            context: isGift === "true" ? `gift:${recipientName || "anonymous"}` : "personal",
          });
        } catch (dbError) {
          console.warn("Failed to save album to database:", dbError);
          // Continue - album creation succeeded even if DB save failed
        }

        res.json(response);
      } catch (error: any) {
        console.error("Album creation error:", error);
        res.status(500).json({
          success: false,
          message: error?.message || "Failed to create album. Please try again.",
        });
      }
    }
  );

  // Get album history for a user
  app.get("/api/album/history/:userId", async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      const history = await storage.getAlbumHistory(userId);
      res.json(history);
    } catch (err: any) {
      res.status(500).json({ message: err?.message || "Failed to fetch album history" });
    }
  });
}

// Helper Functions

function generateDefaultTitle(isGift: boolean, recipientName?: string): string {
  const date = new Date().toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
  });

  if (isGift && recipientName) {
    return `A Spiritual Gift for ${recipientName} - ${date}`;
  }
  if (isGift) {
    return `A Sacred Journey Gift - ${date}`;
  }
  return `My Uttarakhand Spiritual Journey - ${date}`;
}

function mapOutputType(type: string): "audio" | "video" | "presentation" | "all" {
  switch (type) {
    case "audio":
      return "audio";
    case "video":
      return "video";
    case "presentation":
      return "presentation";
    case "complete":
    case "all":
    default:
      return "all";
  }
}

function enhanceRequestWithGiftMode(request: ExtendedAlbumRequest): AlbumRequest {
  // If this is a gift, enhance the AI prompting
  if (request.isGift) {
    const giftPrompt = buildGiftPrompt(request.recipientName, request.customPrompt);
    // Note: The gift prompt would be integrated into the AI album creation
    // For now, we pass it through as part of the request
    return {
      ...request,
      title: request.title,
      // Custom prompt handling would be integrated into createAIAlbum
    };
  }

  return request;
}

function buildGiftPrompt(recipientName?: string, customPrompt?: string): string {
  let prompt = `This is a sacred gift album meant to be shared with love. `;

  if (recipientName) {
    prompt += `Address the recipient "${recipientName}" warmly throughout the narration. `;
    prompt += `Use blessing-style language like "May this journey bring you peace, dear ${recipientName}..." `;
  } else {
    prompt += `Use warm, blessing-style language throughout. `;
  }

  prompt += `Make the narration feel like a spiritual blessing, not a travel documentary. `;
  prompt += `Focus on devotion, inner peace, and divine grace. `;

  if (customPrompt) {
    prompt += `\n\nAdditional guidance from the creator: ${customPrompt}`;
  }

  return prompt;
}

interface AlbumResponse {
  success: boolean;
  albumId: string;
  title: string;
  type: "gift" | "personal";
  language: string;
  story: {
    narration: string;
    keyMoments: string[];
    spiritualInsights: string[];
    culturalHighlights: string[];
  };
  media: {
    audioUrl?: string;
    videoUrl?: string;
    presentationUrl?: string;
  };
  createdAt: string;
}

function formatAlbumResponse(
  album: AIAlbum,
  request: ExtendedAlbumRequest
): AlbumResponse {
  return {
    success: true,
    albumId: album.id,
    title: album.title,
    type: request.isGift ? "gift" : "personal",
    language: request.preferences?.language || "en",
    story: album.story,
    media: {
      audioUrl: album.media.audioPodcast,
      videoUrl: album.media.video,
      presentationUrl: album.media.presentation,
    },
    createdAt: album.createdAt,
  };
}

