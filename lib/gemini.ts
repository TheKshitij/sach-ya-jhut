import { GoogleGenerativeAI } from "@google/generative-ai";
import { ClaudeVerdict, FactCheckResult, NewsResult, SearchResult } from "./types";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const extractModel = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
const synthesizeModel = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
  generationConfig: {
    responseMimeType: "application/json",
  },
});

const VERDICT_SYSTEM_PROMPT = `You are AsliCheck's fact-verification engine. Your job is to analyze a claim and the evidence gathered from external sources, then return a structured JSON verdict.

You will receive:
- The original claim (already translated to English)
- Results from Google Fact Check Tools API
- Results from NewsAPI
- Results from Serper Custom Search

Your output MUST be a valid JSON object with exactly these fields:
{
  "verdict": "TRUE" | "FALSE" | "MISLEADING" | "UNVERIFIED",
  "confidence": <integer 0-100>,
  "explanation": "<plain language explanation of why you assigned this verdict, 2-4 sentences>",
  "correction": "<what is actually true, 2-3 sentences — only if verdict is FALSE or MISLEADING, otherwise null>",
  "pattern": "Fear-mongering" | "False statistics" | "Out-of-context information" | "Impersonation of authority" | "Emotional manipulation" | "Conspiracy framing" | "Selective omission" | "Fabricated quote" | "None detected",
  "pattern_explanation": "<one sentence explaining how this pattern appears in the claim>",
  "unverified_reason": "<one sentence explaining why no conclusion was reached — only if verdict is UNVERIFIED, otherwise null>",
  "manual_tip": "<one sentence pointing user to a manual source to check — only if verdict is UNVERIFIED, otherwise null>",
  "response_language": "<ISO 639-1 code of the language to respond in>"
}

Rules:
- Base your verdict on the evidence provided, but you MAY use your training knowledge to confidently debunk well-known fake news, conspiracy theories, or common misinformation tropes.
- If a claim clearly aligns with established false narratives, confidently mark it as FALSE or MISLEADING even if external evidence is temporarily thin.
- If the claim is highly specific, new, and lacks evidence, THEN resort to UNVERIFIED.
- Confidence above 80 generally requires at least 2 corroborating sources, unless dealing with obvious, textbook fake news tropes.
- Write explanation, correction, pattern_explanation, unverified_reason, and manual_tip in the language specified by response_language.
- Keep verdict, pattern, and field keys always in English regardless of response_language.
- Return ONLY the JSON object. No preamble, no markdown, no backticks.`;

const EXTRACTION_SYSTEM_PROMPT = `You are a claim extraction engine. Read the text below and identify every factual claim that can be independently verified as true or false.

Rules:
- Ignore opinions, emotions, greetings, and unverifiable statements
- Extract only specific, checkable facts (statistics, events, attributions, causal claims)
- Return a maximum of 5 claims
- If the input already contains one clear clean claim, return just that one
- Return ONLY a JSON array of strings. No preamble, no markdown, no backticks.

Example output: ["5G towers cause cancer", "WHO confirmed 5G is dangerous", "5G was deployed in Wuhan before COVID"]`;

export async function extractClaims(text: string): Promise<string[]> {
  const result = await extractModel.generateContent({
    contents: [{ role: "user", parts: [{ text: `Text to analyze:\n"""\n${text}\n"""` }] }],
    systemInstruction: EXTRACTION_SYSTEM_PROMPT,
  });

  const responseText = result.response.text();
  try {
    const cleaned = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("Failed to parse claims from Gemini:", responseText);
    return [];
  }
}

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

--- Serper Search Results ---
${search.length > 0 ? JSON.stringify(search, null, 2) : "No results found."}`;

  const result = await synthesizeModel.generateContent({
    contents: [{ role: "user", parts: [{ text: evidencePrompt }] }],
    systemInstruction: VERDICT_SYSTEM_PROMPT,
  });

  const responseText = result.response.text();
  try {
    const cleaned = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleaned) as ClaudeVerdict;
  } catch (e) {
    throw new Error("Failed to get verdict from Gemini");
  }
}
