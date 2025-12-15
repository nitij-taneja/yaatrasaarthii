import { GoogleGenerativeAI } from "@google/generative-ai";

let genAI: GoogleGenerativeAI | null = null;

function getGenAI(): GoogleGenerativeAI {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY not configured");
  }
  if (!genAI) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI;
}

// Use environment variable or fallback to working model
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash-preview-05-20";

export async function geminiText(prompt: string): Promise<string> {
  try {
    const ai = getGenAI();
    const model = ai.getGenerativeModel({ model: GEMINI_MODEL });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error: any) {
    console.error(`Gemini API error (model=${GEMINI_MODEL}):`, error.message);
    throw error;
  }
}

