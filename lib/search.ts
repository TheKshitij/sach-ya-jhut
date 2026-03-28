/**
 * Search engine with 3-tier fallback chain:
 *
 * Tier 1 — Serper (Google Search): 2,500 free queries/month
 *   Requires: SERPER_API_KEY  (https://serper.dev)
 *
 * Tier 2 — Wikipedia (Historical/Factual): 100% FREE, No Key
 *   Verifies people, dates, and established events without using quotas.
 *
 * Tier 3 — DuckDuckGo (General Web): 100% FREE, No Key
 *   HTML scraping fallback — always available, no monthly limit.
 */

import axios from "axios";
import * as cheerio from "cheerio";
import { SearchResult } from "./types";

// ─── Tier 1: Serper (Google Search) ──────────────────────────────────────────
async function searchWithSerper(claim: string): Promise<SearchResult[]> {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) throw new Error("No SERPER_API_KEY");

  const response = await axios.post(
    "https://google.serper.dev/search",
    { q: claim, num: 5 },
    {
      headers: { "X-API-KEY": apiKey, "Content-Type": "application/json" },
      timeout: 8000,
    }
  );

  if (!response.data.organic) return [];
  return response.data.organic.slice(0, 5).map((item: any) => ({
    title: item.title || "",
    snippet: item.snippet || "",
    link: item.link || "",
  }));
}

// ─── Tier 2: Wikipedia (Factual Encyclopedia) ───────────────────────────────
async function searchWithWikipedia(claim: string): Promise<SearchResult[]> {
  try {
    const response = await axios.get("https://en.wikipedia.org/w/api.php", {
      params: {
        action: "query",
        list: "search",
        srsearch: claim,
        format: "json",
        origin: "*",
      },
      timeout: 5000,
    });

    const results = response.data?.query?.search || [];
    if (results.length === 0) return [];

    return results.slice(0, 3).map((item: any) => ({
      title: `Wikipedia: ${item.title}`,
      snippet: item.snippet.replace(/<\/?[^>]+(>|$)/g, ""), // Strip HTML tags
      link: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title)}`,
    }));
  } catch (error) {
    console.warn("[search] Wikipedia lookup failed:", (error as Error).message);
    return [];
  }
}

// ─── Tier 3: DuckDuckGo HTML scrape (No Key) ──────────────────────────────────
async function searchWithDuckDuckGo(claim: string): Promise<SearchResult[]> {
  const response = await axios.post(
    "https://html.duckduckgo.com/html/",
    new URLSearchParams({ q: claim, kl: "us-en" }).toString(),
    {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html",
      },
      timeout: 10000,
    }
  );

  const $ = cheerio.load(response.data);
  const results: SearchResult[] = [];

  $(".result__body").each((_, el) => {
    if (results.length >= 5) return false;
    const title = $(el).find(".result__title").text().trim();
    const snippet = $(el).find(".result__snippet").text().trim();
    const link = $(el).find(".result__url").text().trim();

    if (title && link) {
      results.push({
        title,
        snippet: snippet || "",
        link: link.startsWith("http") ? link : `https://${link}`,
      });
    }
  });

  return results;
}

// ─── Public API ─────────────────────────────────────────────────────────────
export async function querySearch(claim: string): Promise<SearchResult[]> {
  const finalResults: SearchResult[] = [];

  // Try Serper (Google) Tier
  if (process.env.SERPER_API_KEY) {
    try {
      const results = await searchWithSerper(claim);
      finalResults.push(...results);
    } catch (e) {
      console.warn("[search] Serper failed:", (e as Error).message);
    }
  }

  // Always try Wikipedia for factual context (No limit)
  if (finalResults.length < 3) {
    const wikiResults = await searchWithWikipedia(claim);
    finalResults.push(...wikiResults);
  }

  // If still low on evidence, use DuckDuckGo (No limit)
  if (finalResults.length < 3) {
    try {
      const ddgResults = await searchWithDuckDuckGo(claim);
      finalResults.push(...ddgResults);
    } catch (e) {
      console.error("[search] DDG fallback failed:", (e as Error).message);
    }
  }

  return finalResults.slice(0, 6);
}
