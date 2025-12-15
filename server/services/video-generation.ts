import axios from "axios";

const KLING_ACCESS_KEY = process.env.kling_Access_Key?.trim();
const KLING_SECRET_KEY = process.env.kling_Secret_Key?.trim();

interface KlingVideoRequest {
  prompt: string;
  referenceImages?: string[];
  duration?: number;
  aspectRatio?: string;
}

export async function generateKlingVideo(request: KlingVideoRequest): Promise<string> {
  if (!KLING_ACCESS_KEY || !KLING_SECRET_KEY) {
    console.warn("Kling AI credentials not configured");
    return "";
  }

  try {
    const {
      prompt,
      referenceImages = [],
      duration = 5,
      aspectRatio = "9:16",
    } = request;

    console.log("Generating Kling AI video with prompt:", prompt);

    // Step 1: Create video generation task
    const createResponse = await axios.post(
      "https://api.klingai.com/v1/videos/text2video",
      {
        model_name: "kling-v1",
        prompt,
        negative_prompt: "blurry, low quality, distorted",
        cfg_scale: 0.5,
        mode: "std",
        duration,
        aspect_ratio: aspectRatio,
      },
      {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${KLING_ACCESS_KEY}`,
        },
      }
    );

    const taskId = createResponse.data.data?.task_id;

    if (!taskId) {
      console.error("No task ID received from Kling AI");
      return "";
    }

    console.log("Kling AI task created:", taskId);

    // Step 2: Poll for completion (max 5 minutes)
    let attempts = 0;
    const maxAttempts = 30;

    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds

      try {
        const statusResponse = await axios.get(
          `https://api.klingai.com/v1/videos/text2video/${taskId}`,
          {
            headers: {
              "Authorization": `Bearer ${KLING_ACCESS_KEY}`,
            },
          }
        );

        const status = statusResponse.data.data?.task_status;
        const videoUrl = statusResponse.data.data?.task_result?.videos?.[0]?.url;

        if (status === "succeed" && videoUrl) {
          console.log("Kling AI video generated successfully:", videoUrl);
          return videoUrl;
        }

        if (status === "failed") {
          console.error("Kling AI video generation failed");
          return "";
        }

        console.log(`Kling AI status: ${status}, attempt ${attempts + 1}/${maxAttempts}`);
      } catch (pollError: any) {
        console.error("Kling AI polling error:", pollError.message);
      }

      attempts++;
    }

    console.warn("Kling AI video generation timeout");
    return "";
  } catch (error: any) {
    console.error("Kling AI video generation error:", error.response?.data || error.message);
    return "";
  }
}

/**
 * Generate a spiritual journey video from user's album photos and context
 */
export async function generateSpiritualReelFromAlbum(
  photos: string[],
  userContext: {
    chatHistory?: string;
    ecoLevel?: string;
    location?: string;
  }
): Promise<string> {
  const prompt = `
A beautiful cinematic spiritual journey video showcasing:
- Sacred temples and mountains of Uttarakhand
- Himalayan landscapes with snow-capped peaks
- Peaceful rivers and nature scenes
- Spiritual ambiance with divine lighting
- ${userContext.location || "Char Dham yatra"}
- Eco-friendly pilgrimage themes
- ${userContext.ecoLevel || "Nature conservation"}

Style: Serene, inspiring, professional cinematic quality
Mood: Peaceful, spiritual, uplifting
Duration: 5 seconds
  `.trim();

  return generateKlingVideo({
    prompt,
    referenceImages: photos.slice(0, 3), // Use first 3 photos as reference
    duration: 5,
    aspectRatio: "9:16", // Instagram reel format
  });
}
