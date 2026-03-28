import { NextRequest, NextResponse } from "next/server";
import { extractClaims, synthesizeVerdict } from "../../../../lib/gemini";
import { queryFactCheck } from "../../../../lib/factcheck";
import { queryNews } from "../../../../lib/news";
import { querySearch } from "../../../../lib/search";
import { translateText, detectLanguage } from "../../../../lib/translate";
import { scrapeUrl } from "../../../../lib/scraper";
import { getCached, setCached } from "../../../../lib/cache";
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

    // Step 0.75: Extract claims
    const claims = await extractClaims(translatedText);

    if (claims.length === 0) {
      return NextResponse.json(
        { error: "No verifiable claims found in the input. Please provide a factual claim to check." },
        { status: 400 }
      );
    }

    // Step 1–4: For each claim, check cache first — then gather evidence + synthesize
    const allFactChecks: any[] = [];
    const allNews: any[] = [];
    const allSearch: any[] = [];
    const verdicts: ClaudeVerdict[] = [];

    for (const claim of claims) {
      // ── Cache check: skip all API calls if we already have a fresh verdict ──
      const cached = getCached(claim);
      if (cached) {
        console.log(`[route] Cache HIT for: "${claim.substring(0, 60)}"`);
        verdicts.push(cached.verdict);
        allFactChecks.push(...(cached.factChecks || []));
        allNews.push(...(cached.news || []));
        allSearch.push(...(cached.search || []));
        continue;
      }

      // ── Cache MISS: gather evidence in parallel ──────────────────────────────
      console.log(`[route] Cache MISS — running full pipeline for: "${claim.substring(0, 60)}"`);
      const [factChecks, news, search] = await Promise.all([
        queryFactCheck(claim),
        queryNews(claim),
        querySearch(claim),
      ]);

      allFactChecks.push(...factChecks);
      allNews.push(...news);
      allSearch.push(...search);

      // ── Synthesize verdict via the 4-tier engine waterfall ───────────────────
      const verdict = await synthesizeVerdict(
        claim,
        factChecks,
        news,
        search,
        detectedLanguage
      );

      verdicts.push(verdict);

      // Only cache if it's a real answer, not a failsafe
      if (verdict.confidence > 0 || verdict.verdict !== "UNVERIFIED") {
        setCached(claim, { verdict, factChecks, news, search });
      }

      // Throttle between claims to protect against burst 429s on multi-claim inputs
      if (claims.length > 1) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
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
    console.error("[route] Check pipeline error:", error);
    return NextResponse.json(
      { error: `Fact-check pipeline failed: ${error?.message || "Unknown error"}` },
      { status: 500 }
    );
  }
}
