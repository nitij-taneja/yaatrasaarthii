import axios from "axios";

export async function tavilyArtisanSearch(query: string) {
  const res = await axios.post(
    "https://api.tavily.com/search",
    {
      api_key: process.env.TAVILY_API_KEY,
      query,
      search_depth: "advanced",
      include_answer: true,
      include_raw_content: false,
      max_results: 5,
    }
  );

  return res.data.results.map((r: any) => ({
    name: r.title,
    description: r.content,
    source: r.url,
  }));
}
