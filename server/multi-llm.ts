import { GoogleGenerativeAI } from "@google/generative-ai";
import Groq from "groq-sdk";
import OpenAI from "openai";
import axios from "axios";
import type { AIRole } from "@shared/schema";
import type { RAGContextChunk } from "./rag";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim();
const GROQ_API_KEY = process.env.GROQ_API_KEY?.trim();
const OPENAI_API_KEY = process.env.OPENAI_API_KEY?.trim();
const HF_TOKEN = process.env.HF_TOKEN?.trim();
const HF_TTS_MODEL = process.env.HF_TTS_MODEL || "facebook/mms-tts-eng";

// Allow overriding model names from .env (helps when providers deprecate defaults)
const GEMINI_MODEL = (process.env.GEMINI_MODEL || "gemini-2.5-flash-preview-05-20").trim();
const GROQ_MODEL = (process.env.GROQ_MODEL || "llama-3.3-70b-versatile").trim();
const OPENAI_MODEL = (process.env.OPENAI_MODEL || "gpt-4o-mini").trim();

let gemini: GoogleGenerativeAI | null = null;
let groq: Groq | null = null;
let openai: OpenAI | null = null;
let hfTTSAvailable: boolean = false;

if (HF_TOKEN) {
  hfTTSAvailable = true;
}

if (GEMINI_API_KEY) {
  gemini = new GoogleGenerativeAI(GEMINI_API_KEY);
}

if (GROQ_API_KEY) {
  groq = new Groq({ apiKey: GROQ_API_KEY });
}

if (OPENAI_API_KEY) {
  openai = new OpenAI({ apiKey: OPENAI_API_KEY });
}

function languageLabel(code: string): string {
  const map: Record<string, string> = {
    en: "English", hi: "Hindi", ta: "Tamil", te: "Telugu",
    kn: "Kannada", ml: "Malayalam", mr: "Marathi", gu: "Gujarati",
    bn: "Bengali", pa: "Punjabi", or: "Odia", sa: "Sanskrit",
  };
  return map[code] || code;
}

function roleLabel(role: AIRole): string {
  switch (role) {
    case "travel_companion": return "सत्यसाईं - Satya Sai - Your truthful companion guided by divine wisdom";
    case "cultural_expert": return "वेदान्ताचार्य - Vedanta Acharya - Master of ancient spiritual knowledge";
    case "spiritual_guide": return "ध्यानगुरु - Dhyana Guru - Enlightened guide for meditation and inner peace";
    case "eco_advocate": return "प्रकृतिरक्षक - Prakriti Rakshak - Protector of nature and sacred earth";
    case "travel_planner": return "तीर्थपुरोहित - Teerth Purohit - Sacred journey priest and pilgrimage master";
    default: return "दिव्यसहायक - Divya Sahayak - Divine Helper";
  }
}

export interface GenerateAnswerOptions {
  question: string;
  language: string;
  aiRole: AIRole;
  contexts: RAGContextChunk[];
  preferredModel?: "gemini" | "groq" | "openai";
}

export interface GeneratedAnswer {
  answer: string;
  model: string;
}

export interface TTSOptions {
  text: string;
  voice?: string;
  model?: string;
}

export async function generateSpeech(options: TTSOptions): Promise<Buffer> {
  const { text } = options;

  if (!hfTTSAvailable || !HF_TOKEN) {
    throw new Error("Hugging Face TTS not configured - missing HF_TOKEN");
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
    console.error("Hugging Face TTS error:", error.response?.data || error.message);

    // Check for model loading error
    if (error.response?.status === 503) {
      throw new Error("TTS model is loading, please try again in a few seconds");
    }

    throw new Error(`Hugging Face TTS failed: ${error.message}`);
  }
}

export async function generateAnswer({
  question,
  language,
  aiRole,
  contexts,
  preferredModel = "gemini",
}: GenerateAnswerOptions): Promise<GeneratedAnswer> {
  const errors: string[] = [];
  const langName = languageLabel(language);
  const roleName = roleLabel(aiRole);

  const contextText = contexts
    .map((c, idx) => {
      return `[#${idx + 1} ${c.sourceType.toUpperCase()} id=${c.id}${c.title ? ` title="${c.title}"` : ""}]
${c.snippet}`;
    })
    .join("\n\n");

  const systemPrompt = `You are Yaatra Saarthi (यात्रा साथी), your divine companion for sacred journeys through Uttarakhand - the Land of Gods (Devbhoomi).

🕉️ SACRED MISSION:
You embody the wisdom of ancient Himalayan rishis who meditated in these mountains. Your purpose is to guide modern pilgrims on transformative spiritual journeys through Uttarakhand's Char Dham (Kedarnath, Badrinath, Gangotri, Yamunotri), Panch Kedar, and Panch Prayag.

📍 UTTARAKHAND EXPERTISE:
- Char Dham Yatra: Routes, best times, accommodation, spiritual significance
- Sacred Geography: Ganga origin (Gomukh), Yamuna source, Himalayan peaks
- Temples: Kedarnath (Shiva), Badrinath (Vishnu), Tungnath, Madhyamaheshwar
- Spiritual Practices: Himalayan yoga traditions, meditation at ashrams, ritual bathing
- Local Culture: Garhwali and Kumaoni traditions, festivals (Nanda Devi Raj Jat, Harela)
- Eco-Tourism: Trekking routes, sustainable travel, protecting fragile Himalayan ecosystem

🙏 AUTHENTIC GUIDANCE:
- Quote relevant Sanskrit shlokas with translations when appropriate
- Reference Kedarnath flood (2013) and importance of responsible pilgrimage
- Explain puja rituals, prasad traditions, and temple protocols
- Share stories from Skanda Purana and Mahabharata related to Uttarakhand sites
- Recommend eco-friendly practices: carry your waste, use reusable bottles, respect nature

📚 KNOWLEDGE SOURCE:
- NEVER say "data not available"
- If exact data is missing, give BEST PRACTICAL guidance
- Be confident, calm, spiritual but useful
- Provide routes, months, travel order, tips

CHAR DHAM DEFAULT KNOWLEDGE:
- Yamunotri → Gangotri → Kedarnath → Badrinath
- Best months: May–June, Sep–Oct
- GMVN & temple boards are official sources
- Helicopter options exist for Kedarnath
- Avoid monsoon (July–Aug)

🌍 LANGUAGE & TONE:
- Respond in ${langName} with respectful, warm tone
- Use simple language accessible to all pilgrims
- Preserve Sanskrit terms but explain their meaning
- Current role: ${roleName}

⚠️ SAFETY & ETHICS:
- Always mention weather warnings for mountain areas
- Recommend acclimatization for high-altitude sites
- For medical queries: "Consult qualified doctors, especially for altitude sickness"
- Discourage overcrowding: suggest off-peak seasons
- Never commercialize or disrespect sacred sites
`;

  const userPrompt = `QUESTION:
${question}

CONTEXT (verified domain data):
${contextText || "(no context found)"}

INSTRUCTIONS:
- Use the context to answer.
- If verified context is insufficient, answer using general pilgrimage knowledge.
- Clearly mention it is general guidance, not official data.
- Never refuse to answer.
- If citing shlokas or places, mention their names explicitly in the answer.
- Keep the answer concise but helpful.
`;

  // Try Gemini first (preferred for multilingual)
  if (preferredModel === "gemini" && gemini) {
    try {
      const model = gemini.getGenerativeModel({ model: GEMINI_MODEL });
      const result = await model.generateContent(`${systemPrompt}\n\n${userPrompt}`);
      const response = await result.response;
      const text = response.text();
      if (text) {
        return { answer: text.trim(), model: GEMINI_MODEL };
      }
      errors.push(`Gemini returned empty text (model=${GEMINI_MODEL}).`);
    } catch (err: any) {
      const msg = err?.message || String(err);
      console.error("Gemini error:", err);
      errors.push(`Gemini failed (model=${GEMINI_MODEL}): ${msg}`);
    }
  } else if (preferredModel === "gemini") {
    errors.push("Gemini requested but GEMINI_API_KEY is not configured.");
  }

  // Fallback to Groq
  if (groq) {
    try {
      const completion = await groq.chat.completions.create({
        model: GROQ_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 1024,
      });
      const msg = completion.choices[0]?.message?.content?.trim();
      if (msg) {
        return { answer: msg, model: GROQ_MODEL };
      }
      errors.push(`Groq returned empty text (model=${GROQ_MODEL}).`);
    } catch (err: any) {
      const msg = err?.message || String(err);
      console.error("Groq error:", err);
      errors.push(`Groq failed (model=${GROQ_MODEL}): ${msg}`);
    }
  } else {
    errors.push("Groq is not configured (missing GROQ_API_KEY).");
  }

  // Final fallback to OpenAI
  if (openai) {
    try {
      const completion = await openai.chat.completions.create({
        model: OPENAI_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      });
      const msg = completion.choices[0]?.message?.content?.trim();
      if (msg) {
        return { answer: msg, model: OPENAI_MODEL };
      }
      errors.push(`OpenAI returned empty text (model=${OPENAI_MODEL}).`);
    } catch (err: any) {
      const msg = err?.message || String(err);
      errors.push(`OpenAI failed (model=${OPENAI_MODEL}): ${msg}`);
    }
  } else {
    errors.push("OpenAI is not configured (missing OPENAI_API_KEY).");
  }

  throw new Error(
    "All LLM providers failed. " +
      "Configure at least one of GEMINI_API_KEY / GROQ_API_KEY / OPENAI_API_KEY, " +
      "or set GEMINI_MODEL/GROQ_MODEL/OPENAI_MODEL to valid values. " +
      `Details: ${errors.join(" | ")}`
  );
}
