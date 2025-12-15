import axios from "axios";

export async function tavilySearch(query: string): Promise<{
  summary: string;
  sources: string[];
}> {
  // Try Tavily first
  if (process.env.TAVILY_API_KEY) {
    try {
      const res = await axios.post(
        "https://api.tavily.com/search",
        {
          query,
          search_depth: "basic",
          max_results: 5,
          include_answer: true, // Request AI-generated answer
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.TAVILY_API_KEY}`,
            "Content-Type": "application/json",
          },
        }
      );

      // Get answer or construct summary from results
      let summary = res.data.answer;
      if (!summary && res.data.results?.length > 0) {
        // Construct summary from top result content
        summary = res.data.results
          .slice(0, 3)
          .map((r: any) => r.content)
          .filter(Boolean)
          .join(" ")
          .substring(0, 500) + "...";
      }

      return {
        summary: summary || "No summary found for this topic.",
        sources: res.data.results?.map((r: any) => r.url) || [],
      };
    } catch (error: any) {
      console.error("Tavily search error:", error.message);
      // Fall through to DuckDuckGo fallback
    }
  }

  // Fallback: provide search link
  return {
    summary: "More information available online about this topic. Please check the sources below.",
    sources: [`https://duckduckgo.com/?q=${encodeURIComponent(query)}`],
  };
}
