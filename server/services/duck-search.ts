import axios from "axios";
import * as cheerio from "cheerio";

export async function duckDuckGoSearch(query: string) {
  const url = `https://duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
  const res = await axios.get(url, {
    headers: { "User-Agent": "Mozilla/5.0" },
  });

  const $ = cheerio.load(res.data);
  const results: any[] = [];

  $(".result").each((_, el) => {
    const title = $(el).find(".result__title").text();
    const snippet = $(el).find(".result__snippet").text();
    const link = $(el).find("a").attr("href");

    if (title && link) {
      results.push({ title, snippet, link });
    }
  });

  return results.slice(0, 5);
}
