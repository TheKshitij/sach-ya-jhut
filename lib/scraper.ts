import axios from "axios";
import * as cheerio from "cheerio";

export async function scrapeUrl(url: string): Promise<string> {
  try {
    const response = await axios.get(url, {
      timeout: 15000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
      maxRedirects: 3,
    });

    const $ = cheerio.load(response.data);

    // Remove non-content elements
    $(
      "script, style, nav, footer, header, aside, iframe, noscript, .ad, .advertisement, .sidebar"
    ).remove();

    // Try to get article content first
    let text = "";
    const articleSelectors = [
      "article",
      '[role="main"]',
      ".post-content",
      ".article-body",
      ".entry-content",
      "main",
    ];

    for (const selector of articleSelectors) {
      const el = $(selector);
      if (el.length && el.text().trim().length > 100) {
        text = el.text();
        break;
      }
    }

    // Fallback to body text
    if (!text) {
      text = $("body").text();
    }

    // Clean up whitespace
    text = text
      .replace(/\s+/g, " ")
      .replace(/\n\s*\n/g, "\n")
      .trim();

    // Limit text length to prevent token overflow
    return text.slice(0, 5000);
  } catch (error) {
    console.error("Scraping error:", error);
    throw new Error(`Failed to scrape URL: ${url}`);
  }
}
