// Local Ollama LLM service
// Requires Ollama to be running locally: ollama pull llama3

export async function localLLM(prompt: string): Promise<string> {
  try {
    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3",
        prompt,
        stream: false,
      }),
    });

    if (!res.ok) {
      throw new Error(`Ollama API error: ${res.status}`);
    }

    const data = await res.json();
    return data.response || "";
  } catch (error: any) {
    console.error("Local LLM error:", error.message);
    throw error;
  }
}

