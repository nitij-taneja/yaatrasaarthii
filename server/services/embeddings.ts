import { GoogleGenerativeAI } from "@google/generative-ai";
import * as pdfParse from "pdf-parse";
import * as fs from "fs/promises";
import * as path from "path";

// Pinecone client initialization
const PINECONE_API_KEY = process.env.PINECONE_API_KEY;
const PINECONE_INDEX = process.env.PINECONE_INDEX || "yaatra-embeddings";
const PINECONE_HOST = process.env.PINECONE_HOST;

// Gemini for embeddings
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
let genAI: GoogleGenerativeAI | null = null;

if (GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
}

export interface TextChunk {
  id: string;
  text: string;
  metadata: {
    source: string;
    chapter?: string;
    verse?: string;
    category?: string;
  };
}

export interface SearchResult {
  id: string;
  text: string;
  score: number;
  metadata: Record<string, any>;
}

// Generate embeddings using Gemini
async function getEmbedding(text: string): Promise<number[]> {
  if (!genAI) {
    throw new Error("GEMINI_API_KEY not configured for embeddings");
  }

  const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
  const result = await model.embedContent(text);
  return result.embedding.values;
}

// Split text into meaningful chunks
export function splitIntoChunks(text: string, chunkSize = 500, overlap = 50): string[] {
  const chunks: string[] = [];
  // Split by verse markers (॥ or ||) or periods
  const sentences = text.split(/[॥\|।\.]+/).filter(s => s.trim().length > 0);
  
  let currentChunk = "";
  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if ((currentChunk + " " + trimmed).length > chunkSize && currentChunk.length > 0) {
      chunks.push(currentChunk.trim());
      // Include overlap
      const words = currentChunk.split(" ");
      currentChunk = words.slice(-Math.floor(overlap / 5)).join(" ") + " " + trimmed;
    } else {
      currentChunk = currentChunk ? currentChunk + " " + trimmed : trimmed;
    }
  }
  
  if (currentChunk.trim().length > 0) {
    chunks.push(currentChunk.trim());
  }
  
  return chunks;
}

// Process Bhagavad Gita PDF and create embeddings
export async function processBhagavadGitaPDF(pdfPath: string): Promise<TextChunk[]> {
  console.log("Processing Bhagavad Gita PDF:", pdfPath);
  
  const dataBuffer = await fs.readFile(pdfPath);
  const pdfData = await pdfParse.default(dataBuffer);
  const text = pdfData.text;
  
  console.log(`Extracted ${text.length} characters from PDF`);
  
  // Split into chunks
  const rawChunks = splitIntoChunks(text, 500, 50);
  
  const chunks: TextChunk[] = rawChunks.map((chunk, index) => ({
    id: `bhagavad-gita-${index}`,
    text: chunk,
    metadata: {
      source: "Bhagavad Gita Hindi",
      category: "scripture",
    },
  }));
  
  console.log(`Created ${chunks.length} chunks`);
  return chunks;
}

// Store embeddings in Pinecone
export async function storeInPinecone(chunks: TextChunk[]): Promise<void> {
  if (!PINECONE_API_KEY || !PINECONE_HOST) {
    console.error("Pinecone not configured - PINECONE_API_KEY and PINECONE_HOST required");
    return;
  }

  console.log(`Storing ${chunks.length} chunks in Pinecone...`);
  
  // Process in batches of 100
  const batchSize = 100;
  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);
    
    const vectors = await Promise.all(
      batch.map(async (chunk) => ({
        id: chunk.id,
        values: await getEmbedding(chunk.text),
        metadata: { ...chunk.metadata, text: chunk.text.slice(0, 1000) },
      }))
    );

    // Upsert to Pinecone
    await fetch(`${PINECONE_HOST}/vectors/upsert`, {
      method: "POST",
      headers: {
        "Api-Key": PINECONE_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        vectors,
        namespace: "bhagavad-gita",
      }),
    });

    console.log(`Stored batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(chunks.length / batchSize)}`);
  }
  
  console.log("All chunks stored in Pinecone");
}

// Search Pinecone for relevant context
export async function searchPinecone(query: string, topK = 5): Promise<SearchResult[]> {
  if (!PINECONE_API_KEY || !PINECONE_HOST) {
    console.warn("Pinecone not configured");
    return [];
  }

  try {
    const queryEmbedding = await getEmbedding(query);

    const response = await fetch(`${PINECONE_HOST}/query`, {
      method: "POST",
      headers: {
        "Api-Key": PINECONE_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        vector: queryEmbedding,
        topK,
        includeMetadata: true,
        namespace: "bhagavad-gita",
      }),
    });

    if (!response.ok) {
      throw new Error(`Pinecone query failed: ${response.status}`);
    }

    const data = await response.json();

    return (data.matches || []).map((match: any) => ({
      id: match.id,
      text: match.metadata?.text || "",
      score: match.score,
      metadata: match.metadata || {},
    }));
  } catch (error: any) {
    console.error("Pinecone search error:", error.message);
    return [];
  }
}

// Initialize embeddings from PDF
export async function initializeBhagavadGitaEmbeddings(): Promise<boolean> {
  const pdfPath = path.join(process.cwd(), "public", "pdfs", "Bhagavad-Gita-Hindi.pdf");

  try {
    await fs.access(pdfPath);
  } catch {
    console.warn("Bhagavad Gita PDF not found at:", pdfPath);
    return false;
  }

  if (!PINECONE_API_KEY || !PINECONE_HOST) {
    console.warn("Pinecone not configured - skipping Bhagavad Gita embeddings");
    return false;
  }

  try {
    const chunks = await processBhagavadGitaPDF(pdfPath);
    await storeInPinecone(chunks);
    return true;
  } catch (error: any) {
    console.error("Failed to initialize Bhagavad Gita embeddings:", error.message);
    return false;
  }
}

