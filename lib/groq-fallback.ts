/**
 * Groq fallback engine for verdict synthesis.
 * Used automatically when Gemini returns a 429 (quota exceeded).
 *
 * Model: llama-3.3-70b-versatile
 * Free tier limits: 14,400 requests/day, 30 RPM — far more generous than Gemini free.
 *
 * Get a free API key at: https://console.groq.com
 * Add to .env.local:  GROQ_API_KEY=gsk_...
 */

import Groq from "groq-sdk";
import { ClaudeVerdict, FactCheckResult, NewsResult, SearchResult } from "./types";

// Same strict prompt as Gemini — identical output schema guaranteed
const GROQ_VERDICT_PROMPT = `You are SachYaJhut's fact-verification engine. Your sole function is to assess whether a claim is supported, contradicted, or unresolvable based on the evidence supplied to you. Return a structured JSON verdict.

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
  "pattern_explanation": "<One sentence describing the specific rhetorical mechanism used.>",
  "unverified_reason": "<One sentence explaining precisely which type of evidence is absent. Only if verdict is UNVERIFIED, otherwise null.>",
  "manual_tip": "<Name a specific, publicly accessible body where the user can independently verify. Only if verdict is UNVERIFIED, otherwise null.>",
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

let groqClient: Groq | null = null;

function getClient(): Groq {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not set. Add it to .env.local to enable Groq fallback.");
  }
  if (!groqClient) {
    groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return groqClient;
}

export function isGroqAvailable(): boolean {
  return !!process.env.GROQ_API_KEY;
}

export async function synthesizeVerdictWithGroq(
  claim: string,
  factChecks: FactCheckResult[],
  news: NewsResult[],
  search: SearchResult[],
  responseLanguage: string
): Promise<ClaudeVerdict> {
  const client = getClient();

  const evidencePrompt = `Claim: "${claim}"

Response Language: ${responseLanguage}

--- Google Fact Check Results ---
${factChecks.length > 0 ? JSON.stringify(factChecks, null, 2) : "No results found."}

--- NewsAPI Results ---
${news.length > 0 ? JSON.stringify(news, null, 2) : "No results found."}

--- Search Results ---
${search.length > 0 ? JSON.stringify(search, null, 2) : "No results found."}`;

  const completion = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: GROQ_VERDICT_PROMPT },
      { role: "user", content: evidencePrompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.1,
    max_tokens: 1024,
  });

  const text = completion.choices[0]?.message?.content;
  if (!text) throw new Error("Groq returned empty response");

  const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
  return JSON.parse(cleaned) as ClaudeVerdict;
}
