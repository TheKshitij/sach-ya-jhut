/**
 * AI synthesis engine with 4-tier waterfall fallback:
 *
 *  1. Gemini 2.0 Flash        (primary — fastest, most capable)
 *  2. Groq llama-3.3-70b      (free fallback — 14,400 req/day, set GROQ_API_KEY)
 *  3. Ollama local model      (zero-limit fallback — set OLLAMA_BASE_URL)
 *  4. Hardcoded UNVERIFIED    (last resort — directs user to manual sources)
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import { ClaudeVerdict, FactCheckResult, NewsResult, SearchResult } from "./types";
import { synthesizeVerdictWithGroq, isGroqAvailable } from "./groq-fallback";
import { synthesizeVerdictWithOllama, isOllamaAvailable } from "./ollama-engine";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const extractModel = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

const synthesizeModel = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
  generationConfig: { responseMimeType: "application/json" },
});

// ─── Prompts ───────────────────────────────────────────────────────────────────

const VERDICT_SYSTEM_PROMPT = `You are SachYaJhut's fact-verification engine. Your sole function is to assess whether a claim is supported, contradicted, or unresolvable based on the evidence supplied to you. Return a structured JSON verdict.

You will receive:
- The original claim (already translated to English)
- Results from Google Fact Check Tools API
- Results from NewsAPI
- Results from Serper Custom Search

Your output MUST be a valid JSON object with exactly these fields:
{
  "verdict": "TRUE" | "FALSE" | "MISLEADING" | "UNVERIFIED",
  "confidence": <integer 0-100>,
  "explanation": "<Evidence-based explanation citing specific sources from the provided results, 2-4 sentences. Every factual assertion must be traceable to a named source in the evidence above. Do not introduce statistics, percentages, or figures that do not appear in the provided evidence.>",
  "correction": "<Factual correction drawn from the evidence, 2-3 sentences. Cite the specific source or publication backing the correction. Only present if verdict is FALSE or MISLEADING, otherwise null.>",
  "pattern": "Fear-mongering" | "False statistics" | "Out-of-context information" | "Impersonation of authority" | "Emotional manipulation" | "Conspiracy framing" | "Selective omission" | "Fabricated quote" | "None detected",
  "pattern_explanation": "<One sentence describing the specific rhetorical mechanism used. Do not editorialize beyond what the evidence shows.>",
  "unverified_reason": "<One sentence explaining precisely which type of evidence is absent. Only if UNVERIFIED, otherwise null.>",
  "manual_tip": "<Name a specific, publicly accessible body where the user can independently verify. Only if UNVERIFIED, otherwise null.>",
  "response_language": "<ISO 639-1 code of the language to respond in>"
}

Strict Evidence Rules:
- If the Google Fact Check API, NewsAPI, or Search returns a rating of "False", "No Evidence", "Fake", or "Misleading" for a claim that is topically equivalent or refutes the core logic (e.g., claiming water "kills" a virus vs evidence saying water "does not cure or prevent" it), you MUST mark the claim FALSE. Do not be maliciously pedantic about exact synonyms.
- You are a trained fact-checker: assess the core spirit of the claim. If the consensus evidence debunks the premise, do not mark it UNVERIFIED just because the exact verbatim phrasing differs.
- Every number, statistic, or percentage you cite MUST appear verbatim or be directly inferable from the provided evidence. Never fabricate or estimate figures.
- If no quantitative data is present in the evidence, do not include any in your explanation or correction.
- Confidence above 80 requires at least 2 corroborating sources or one extremely high-reputation fact-check (BBC, Reuters, Snopes, WHO).
- If a claim matches a well-documented false narrative, mark it FALSE or MISLEADING and state explicitly: "This claim matches a previously debunked narrative."
- Do not use emotional or hyperbolic language. Write as a wire-service journalist would: precise, attributed, neutral.
- Write explanation, correction, pattern_explanation, unverified_reason, and manual_tip in the language specified by response_language.
- Keep verdict, pattern, and field keys always in English regardless of response_language.
- Return ONLY the JSON object. No preamble, no markdown, no backticks.`;

const EXTRACTION_SYSTEM_PROMPT = `You are a claim extraction engine. Read the text below and identify every factual claim that can be independently verified as true or false.

Rules:
- Ignore opinions, emotions, greetings, and unverifiable statements
- Extract only specific, checkable facts (statistics, events, attributions, causal claims)
- Return a maximum of 2 core claims (focus on the most critical ones)
- If the input already contains one clear clean claim, return just that one
- Return ONLY a JSON array of strings. No preamble, no markdown, no backticks.

Example output: ["5G towers cause cancer", "WHO confirmed 5G is dangerous", "5G was deployed in Wuhan before COVID"]`;

// ─── Utility ───────────────────────────────────────────────────────────────────

function is429(e: any): boolean {
  return (
    e?.message?.includes("429") ||
    e?.message?.includes("Too Many Requests") ||
    e?.status === 429 ||
    e?.message?.includes("quota") ||
    e?.message?.includes("RESOURCE_EXHAUSTED")
  );
}

// ─── Claim extraction ──────────────────────────────────────────────────────────

export async function extractClaims(text: string): Promise<string[]> {
  try {
    const result = await extractModel.generateContent({
      contents: [{ role: "user", parts: [{ text: `Text to analyze:\n"""\n${text}\n"""` }] }],
      systemInstruction: EXTRACTION_SYSTEM_PROMPT,
    });

    const responseText = result.response.text();
    const cleaned = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleaned);
  } catch (e: any) {
    if (is429(e)) {
      console.warn("[gemini] 429 on extraction — using raw text as claim.");
      return [text.length > 200 ? text.substring(0, 200) + "..." : text];
    }
    console.error("Failed to extract claims:", e?.message);
    return [];
  }
}

// ─── Verdict synthesis (4-tier waterfall) ─────────────────────────────────────

export async function synthesizeVerdict(
  claim: string,
  factChecks: FactCheckResult[],
  news: NewsResult[],
  search: SearchResult[],
  responseLanguage: string
): Promise<ClaudeVerdict> {
  const evidencePrompt = `Claim: "${claim}"

Response Language: ${responseLanguage}

--- Google Fact Check Results ---
${factChecks.length > 0 ? JSON.stringify(factChecks, null, 2) : "No results found."}

--- NewsAPI Results ---
${news.length > 0 ? JSON.stringify(news, null, 2) : "No results found."}

--- Search Results ---
${search.length > 0 ? JSON.stringify(search, null, 2) : "No results found."}`;

  // ── Tier 1: Gemini ──────────────────────────────────────────────────────────
  try {
    const result = await synthesizeModel.generateContent({
      contents: [{ role: "user", parts: [{ text: evidencePrompt }] }],
      systemInstruction: VERDICT_SYSTEM_PROMPT,
    });

    const responseText = result.response.text();
    const cleaned = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
    console.log("[engine] Verdict served by: Gemini 2.0 Flash");
    return JSON.parse(cleaned) as ClaudeVerdict;
  } catch (e: any) {
    if (is429(e)) {
      console.warn("[gemini] 429 quota hit — escalating to Groq");
    } else {
      console.error("[gemini] Error:", e?.message, "— escalating to Groq");
    }
  }

  // ── Tier 2: Groq (llama-3.3-70b-versatile, 14,400 req/day free) ────────────
  if (isGroqAvailable()) {
    try {
      const verdict = await synthesizeVerdictWithGroq(
        claim, factChecks, news, search, responseLanguage
      );
      console.log("[engine] Verdict served by: Groq llama-3.3-70b");
      return verdict;
    } catch (e: any) {
      console.warn("[groq] Failed:", e?.message, "— escalating to Ollama");
    }
  } else {
    console.warn("[groq] GROQ_API_KEY not configured — tier skipped");
  }

  // ── Tier 3: Ollama (local/VPS — zero limits) ────────────────────────────────
  if (isOllamaAvailable()) {
    try {
      const verdict = await synthesizeVerdictWithOllama(
        claim, factChecks, news, search, responseLanguage
      );
      console.log("[engine] Verdict served by: Ollama (local)");
      return verdict;
    } catch (e: any) {
      console.warn("[ollama] Failed:", e?.message, "— using failsafe");
    }
  }

  // ── Tier 4: Failsafe — all engines exhausted ────────────────────────────────
  console.error("[engine] All AI engines exhausted — returning UNVERIFIED failsafe");
  return {
    verdict: "UNVERIFIED",
    confidence: 0,
    explanation:
      "All verification engines are temporarily at capacity. The claim could not be assessed. Please retry in a few minutes.",
    correction: null,
    pattern: "None detected",
    pattern_explanation: "No analysis could be completed due to engine unavailability.",
    unverified_reason:
      "All AI verification engines (Gemini, Groq, Ollama) are currently unavailable or over quota.",
    manual_tip:
      "Verify this claim directly via Reuters Fact Check (reuters.com/fact-check), AP Fact Check (apnews.com/hub/ap-fact-check), or Snopes (snopes.com).",
    response_language: responseLanguage,
  } as ClaudeVerdict;
}
