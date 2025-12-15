import axios from "axios";

const HF_TOKEN = process.env.HF_TOKEN;
const HF_STT_MODEL = process.env.HF_STT_MODEL || "openai/whisper-small";
const HF_TTS_MODEL = process.env.HF_TTS_MODEL || "facebook/mms-tts-eng";

export async function synthesizeSpeech(
  text: string,
  language = "en"
): Promise<Buffer> {
  if (!HF_TOKEN) {
    console.warn("HF_TOKEN not set - TTS will not work");
    throw new Error("TTS service not configured - missing HF_TOKEN");
  }

  if (!text || text.trim().length === 0) {
    throw new Error("Empty text provided for TTS");
  }

  // Truncate very long text to avoid API limits
  const truncatedText = text.slice(0, 500);

  try {
    const response = await axios.post(
      `https://api-inference.huggingface.co/models/${HF_TTS_MODEL}`,
      { inputs: truncatedText },
      {
        headers: {
          Authorization: `Bearer ${HF_TOKEN}`,
        },
        responseType: "arraybuffer",
        timeout: 60000,
      }
    );

    return Buffer.from(response.data);
  } catch (error: any) {
    console.error("TTS error:", error.response?.data || error.message);

    // Check for model loading error
    if (error.response?.status === 503) {
      throw new Error("TTS model is loading, please try again in a few seconds");
    }

    throw new Error(`TTS failed: ${error.message}`);
  }
}

export async function transcribeSpeech(
  audio: Buffer,
  mimeType = "audio/webm"
): Promise<string> {
  if (!HF_TOKEN) {
    console.warn("HF_TOKEN not set - STT will not work");
    throw new Error("STT service not configured - missing HF_TOKEN");
  }

  try {
    const response = await axios.post(
      `https://api-inference.huggingface.co/models/${HF_STT_MODEL}`,
      audio,
      {
        headers: {
          Authorization: `Bearer ${HF_TOKEN}`,
          "Content-Type": mimeType,
        },
        timeout: 60000,
      }
    );

    return response.data.text || "";
  } catch (error: any) {
    console.error("STT error:", error.response?.data || error.message);

    if (error.response?.status === 503) {
      throw new Error("STT model is loading, please try again in a few seconds");
    }

    throw new Error(`STT failed: ${error.message}`);
  }
}
