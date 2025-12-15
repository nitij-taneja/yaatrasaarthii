import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

let gemini: GoogleGenerativeAI | null = null;
let openai: OpenAI | null = null;

if (GEMINI_API_KEY) {
  gemini = new GoogleGenerativeAI(GEMINI_API_KEY);
}

if (OPENAI_API_KEY) {
  openai = new OpenAI({ apiKey: OPENAI_API_KEY });
}

export interface YogaPoseAnalysis {
  poseName: string;
  feedback: string;
  corrections: string[];
  alignment: {
    correct: string[];
    needsWork: string[];
  };
  confidence: number;
  model: string;
}

export async function analyzeYogaPose(
  imageBase64: string,
  poseName?: string
): Promise<YogaPoseAnalysis> {
  const prompt = poseName
    ? `Analyze this yoga pose image. The person is attempting ${poseName}. 
    
Provide detailed feedback on:
1. Overall alignment and posture
2. What they're doing correctly
3. What needs improvement
4. Specific corrections for better form
5. Safety considerations

Be encouraging but precise. Focus on anatomical alignment.`
    : `Analyze this yoga pose image. 
    
Identify:
1. What yoga pose is being performed
2. Overall alignment and posture quality
3. What's being done correctly
4. What needs improvement
5. Specific corrections for better form
6. Safety considerations

Be encouraging but precise.`;

  // Try Gemini first (better for vision)
  if (gemini) {
    try {
      const model = gemini.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
      
      const imageParts = [
        {
          inlineData: {
            data: imageBase64,
            mimeType: "image/jpeg",
          },
        },
      ];

      const result = await model.generateContent([prompt, ...imageParts]);
      const response = await result.response;
      const text = response.text();

      return parseYogaFeedback(text, poseName || "Unknown Pose", "gemini-2.0-flash-exp");
    } catch (err) {
      console.error("Gemini vision error:", err);
    }
  }

  // Fallback to OpenAI Vision
  if (openai) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${imageBase64}`,
                },
              },
            ],
          },
        ],
        max_tokens: 1000,
      });

      const text = response.choices[0]?.message?.content || "";
      return parseYogaFeedback(text, poseName || "Unknown Pose", "gpt-4o-mini");
    } catch (err) {
      console.error("OpenAI vision error:", err);
    }
  }

  throw new Error("No vision-capable LLM is configured");
}

function parseYogaFeedback(
  text: string,
  poseName: string,
  model: string
): YogaPoseAnalysis {
  // Extract structured feedback from the LLM response
  const lines = text.split("\n").filter((l) => l.trim());

  const corrections: string[] = [];
  const correct: string[] = [];
  const needsWork: string[] = [];

  let currentSection = "";

  for (const line of lines) {
    const lower = line.toLowerCase();
    if (lower.includes("correct") || lower.includes("doing well")) {
      currentSection = "correct";
    } else if (
      lower.includes("improvement") ||
      lower.includes("needs work") ||
      lower.includes("adjust")
    ) {
      currentSection = "needsWork";
    } else if (lower.includes("correction") || lower.includes("tip")) {
      currentSection = "corrections";
    }

    if (line.match(/^[-•*]\s/)) {
      const item = line.replace(/^[-•*]\s/, "").trim();
      if (currentSection === "correct") correct.push(item);
      else if (currentSection === "needsWork") needsWork.push(item);
      else if (currentSection === "corrections") corrections.push(item);
    }
  }

  return {
    poseName,
    feedback: text,
    corrections: corrections.length > 0 ? corrections : ["Continue practicing with awareness"],
    alignment: {
      correct: correct.length > 0 ? correct : ["Attempting the pose"],
      needsWork: needsWork.length > 0 ? needsWork : ["Focus on breath and alignment"],
    },
    confidence: 0.85,
    model,
  };
}

export async function generateYogaRoutine(
  level: string,
  duration: number,
  focus: string
): Promise<any> {
  const prompt = `Create a ${duration}-minute yoga routine for a ${level} practitioner focusing on ${focus}.

Include:
1. Warm-up poses (5 minutes)
2. Main sequence with pose names and durations
3. Cool-down and relaxation
4. Breathing techniques to incorporate
5. Key alignment cues

Format as a structured routine.`;

  if (gemini) {
    const model = gemini.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return { routine: response.text(), model: "gemini-2.0-flash-exp" };
  }

  throw new Error("No LLM configured for routine generation");
}

