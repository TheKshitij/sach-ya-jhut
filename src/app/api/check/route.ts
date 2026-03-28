import { NextRequest, NextResponse } from "next/server";
import { extractClaims, synthesizeVerdict } from "../../../../lib/gemini";
import { queryFactCheck } from "../../../../lib/factcheck";
import { queryNews } from "../../../../lib/news";
import { querySearch } from "../../../../lib/search";
import { translateText, detectLanguage } from "../../../../lib/translate";
import { scrapeUrl } from "../../../../lib/scraper";
import { ClaudeVerdict } from "../../../../lib/types";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, url, image } = body;

    let inputText = text || "";

    // Step 0: Preprocess — scrape URL or use provided text
    if (url) {
      inputText = await scrapeUrl(url);
    } else if (image) {
      // Image text is already extracted on client side via Tesseract.js
      inputText = image;
    }

    if (!inputText || inputText.trim().length === 0) {
      return NextResponse.json(
        { error: "No text could be extracted. Please provide valid input." },
        { status: 400 }
      );
    }

    // Step 0.5: Detect language and translate to English
    const detectedLanguage = await detectLanguage(inputText);
    let translatedText = inputText;

    if (detectedLanguage !== "en") {
      const translation = await translateText(inputText, "en");
      translatedText = translation.translatedText;
    }

    // Step 0.75: Extract claims using Claude
    const claims = await extractClaims(translatedText);

    if (claims.length === 0) {
      return NextResponse.json(
        {
          error:
            "No verifiable claims found in the input. Please provide a factual claim to check.",
        },
        { status: 400 }
      );
    }

    // Step 1–3: For each claim, gather evidence and synthesize verdict
    const allFactChecks: any[] = [];
    const allNews: any[] = [];
    const allSearch: any[] = [];
    const verdicts: ClaudeVerdict[] = [];

    for (const claim of claims) {
      // Gather evidence in parallel
      const [factChecks, news, search] = await Promise.all([
        queryFactCheck(claim),
        queryNews(claim),
        querySearch(claim),
      ]);

      allFactChecks.push(...factChecks);
      allNews.push(...news);
      allSearch.push(...search);

      // Step 4: Ask Claude to synthesize a verdict
      const verdict = await synthesizeVerdict(
        claim,
        factChecks,
        news,
        search,
        detectedLanguage
      );

      verdicts.push(verdict);
    }

    return NextResponse.json({
      claims,
      verdicts,
      sources: {
        factChecks: allFactChecks,
        news: allNews,
        search: allSearch,
      },
      originalText: inputText,
      translatedText,
      detectedLanguage,
    });
  } catch (error: any) {
    console.error("Check pipeline error:", error);
    if (error?.message?.includes("429") || error?.message?.includes("quota") || error?.message?.includes("Too Many Requests")) {
      return NextResponse.json(
        { error: "Google Gemini API rate limit exceeded. Please wait a minute and try again." },
        { status: 429 }
      );
    }
    
    return NextResponse.json(
      { error: `Fact-check pipeline failed: ${error?.message || "Unknown error"}` },
      { status: 500 }
    );
  }
}
