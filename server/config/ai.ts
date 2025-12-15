// AI Mode Configuration
// Switch between different LLM providers

export type AIMode = "groq" | "gemini" | "local";

// Set this to change the default AI provider
// "groq" - Uses Groq's LLaMA API (free tier available)
// "gemini" - Uses Google's Gemini API (free tier available)
// "local" - Uses local Ollama (requires local setup)
export const AI_MODE: AIMode = (process.env.AI_MODE as AIMode) || "groq";

// Fallback chain - if primary fails, try next
export const AI_FALLBACK_ORDER: AIMode[] = ["groq", "gemini", "local"];

