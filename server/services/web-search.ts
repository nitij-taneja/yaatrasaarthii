import axios from "axios";

const SERPER_API_KEY = process.env.SERPER_API_KEY?.trim();
const GOOGLE_SEARCH_API_KEY = process.env.GOOGLE_SEARCH_API_KEY?.trim();
const GOOGLE_SEARCH_CX = process.env.GOOGLE_SEARCH_CX?.trim();

export interface SearchResult {
  title: string;
  link: string;
  snippet: string;
  source: string;
}

/**
 * Web search for factual information about Uttarakhand tourism
 * Returns search results with source citations
 */
export async function searchWeb(query: string, numResults: number = 5): Promise<SearchResult[]> {
  // Try Serper API first (faster and more reliable)
  if (SERPER_API_KEY) {
    try {
      const response = await axios.post(
        "https://google.serper.dev/search",
        {
          q: query + " Uttarakhand tourism pilgrimage",
          num: numResults,
        },
        {
          headers: {
            "X-API-KEY": SERPER_API_KEY,
            "Content-Type": "application/json",
          },
        }
      );

      const results: SearchResult[] = response.data.organic?.map((result: any) => ({
        title: result.title,
        link: result.link,
        snippet: result.snippet,
        source: new URL(result.link).hostname,
      })) || [];

      return results;
    } catch (error: any) {
      console.error("Serper API error:", error.message);
    }
  }

  // Fallback to Google Custom Search
  if (GOOGLE_SEARCH_API_KEY && GOOGLE_SEARCH_CX) {
    try {
      const response = await axios.get(
        "https://www.googleapis.com/customsearch/v1",
        {
          params: {
            key: GOOGLE_SEARCH_API_KEY,
            cx: GOOGLE_SEARCH_CX,
            q: query + " Uttarakhand",
            num: numResults,
          },
        }
      );

      const results: SearchResult[] = response.data.items?.map((item: any) => ({
        title: item.title,
        link: item.link,
        snippet: item.snippet,
        source: new URL(item.link).hostname,
      })) || [];

      return results;
    } catch (error: any) {
      console.error("Google Search API error:", error.message);
    }
  }

  // If no API is configured, return DuckDuckGo results (no API key needed)
  try {
    const response = await axios.get("https://api.duckduckgo.com/", {
      params: {
        q: query + " Uttarakhand",
        format: "json",
        no_html: 1,
      },
    });

    const results: SearchResult[] = [];
    
    if (response.data.AbstractText) {
      results.push({
        title: response.data.Heading || query,
        link: response.data.AbstractURL || "",
        snippet: response.data.AbstractText,
        source: "DuckDuckGo",
      });
    }

    if (response.data.RelatedTopics) {
      response.data.RelatedTopics.slice(0, numResults - 1).forEach((topic: any) => {
        if (topic.Text && topic.FirstURL) {
          results.push({
            title: topic.Text.split(" - ")[0],
            link: topic.FirstURL,
            snippet: topic.Text,
            source: new URL(topic.FirstURL).hostname,
          });
        }
      });
    }

    return results;
  } catch (error: any) {
    console.error("DuckDuckGo search error:", error.message);
    return [];
  }
}

/**
 * Research agent: Searches for specific information and formats it for RAG
 */
export async function researchTopic(topic: string): Promise<{
  summary: string;
  sources: SearchResult[];
}> {
  const results = await searchWeb(topic, 5);
  
  if (results.length === 0) {
    return {
      summary: "No reliable sources found for this query.",
      sources: [],
    };
  }

  // Compile summary with citations
  const summary = results
    .map((result, idx) => `[${idx + 1}] ${result.snippet} (Source: ${result.source})`)
    .join("\n\n");

  return {
    summary,
    sources: results,
  };
}
