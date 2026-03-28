import axios from "axios";
import { SearchResult } from "./types";

export async function querySearch(claim: string): Promise<SearchResult[]> {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) return [];

  try {
    const response = await axios.post(
      "https://google.serper.dev/search",
      { q: claim },
      {
        headers: {
          "X-API-KEY": apiKey,
          "Content-Type": "application/json",
        },
        timeout: 10000,
      }
    );

    if (!response.data.organic) return [];

    return response.data.organic.slice(0, 5).map((item: any) => ({
      title: item.title || "",
      snippet: item.snippet || "",
      link: item.link || "",
    }));
  } catch (error) {
    console.error("Serper API error:", error);
    return [];
  }
}
