import axios from "axios";
import { NewsResult } from "./types";

export async function queryNews(claim: string): Promise<NewsResult[]> {
  const apiKey = process.env.NEWS_API_KEY;
  if (!apiKey) return [];

  try {
    const response = await axios.get("https://newsapi.org/v2/everything", {
      params: {
        q: claim,
        sortBy: "relevancy",
        pageSize: 5,
        language: "en",
        apiKey,
      },
      timeout: 10000,
    });

    if (!response.data.articles) return [];

    return response.data.articles.slice(0, 5).map((a: any) => ({
      title: a.title || "",
      description: a.description || "",
      url: a.url || "",
      source: a.source?.name || "Unknown",
      publishedAt: a.publishedAt || "",
    }));
  } catch (error) {
    console.error("NewsAPI error:", error);
    return [];
  }
}
