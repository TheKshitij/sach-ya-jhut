/**
 * Ollama local model engine — OPTIONAL, zero API limits.
 * Only active when OLLAMA_BASE_URL is set (e.g. http://localhost:11434).
 *
 * Use cases:
 *  - Local development (no API limits at all)
 *  - VPS deployments with enough GPU/CPU RAM (>= 16GB for llama3:8b, >= 64GB for llama3:70b)
 *
 * Setup (local):
 *  1. Install Ollama: https://ollama.com/download
 *  2. Pull a model: ollama pull llama3.2  (or mistral, phi3, gemma2, etc.)
 *  3. Add to .env.local:  OLLAMA_BASE_URL=http://localhost:11434
 *                         OLLAMA_MODEL=llama3.2
 *
 * For Vercel/cloud deployments: leave OLLAMA_BASE_URL unset — engine is skipped automatically.
 */

import { ClaudeVerdict, FactCheckResult, NewsResult, SearchResult } from "./types";

const OLLAMA_VERDICT_PROMPT = `You are SachYaJhut's fact-verification engine. Assess whether a claim is supported, contradicted, or unresolvable based on the evidence supplied. Return a structured JSON verdict.

Your output MUST be a valid JSON object with exactly these fields:
{
  "verdict": "TRUE" | "FALSE" | "MISLEADING" | "UNVERIFIED",
  "confidence": <integer 0-100>,
  "explanation": "<Evidence-based explanation, 2-4 sentences. Cite named sources from the evidence. Never introduce statistics not in the evidence.>",
  "correction": "<Factual correction citing evidence. Only if FALSE or MISLEADING, else null.>",
  "pattern": "Fear-mongering" | "False statistics" | "Out-of-context information" | "Impersonation of authority" | "Emotional manipulation" | "Conspiracy framing" | "Selective omission" | "Fabricated quote" | "None detected",
  "pattern_explanation": "<One sentence on the rhetorical mechanism.>",
  "unverified_reason": "<One sentence on what evidence is missing. Only if UNVERIFIED, else null.>",
  "manual_tip": "<Specific public body to verify with. Only if UNVERIFIED, else null.>",
  "response_language": "<ISO 639-1 code>"
}

Rules: Only cite figures from the evidence. Write like a wire-service journalist. Return ONLY the JSON object.`;

export function isOllamaAvailable(): boolean {
  return !!process.env.OLLAMA_BASE_URL;
}

export async function synthesizeVerdictWithOllama(
  claim: string,
  factChecks: FactCheckResult[],
  news: NewsResult[],
  search: SearchResult[],
  responseLanguage: string
): Promise<ClaudeVerdict> {
  const baseUrl = process.env.OLLAMA_BASE_URL;
  const model = process.env.OLLAMA_MODEL || "llama3.2";

  if (!baseUrl) throw new Error("OLLAMA_BASE_URL is not set");

  const evidencePrompt = `Claim: "${claim}"
Response Language: ${responseLanguage}

--- Fact Check Results ---
${factChecks.length > 0 ? JSON.stringify(factChecks, null, 2) : "No results."}

--- News Results ---
${news.length > 0 ? JSON.stringify(news, null, 2) : "No results."}

--- Search Results ---
${search.length > 0 ? JSON.stringify(search, null, 2) : "No results."}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 45000); // 45 second timeout for Vercel/UI safety

  try {
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: OLLAMA_VERDICT_PROMPT },
          { role: "user", content: evidencePrompt },
        ],
        format: "json",
        stream: false,
        options: { temperature: 0.1, num_predict: 1024 },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Ollama request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const text = data?.message?.content;
    if (!text) throw new Error("Ollama returned empty response");

    const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleaned) as ClaudeVerdict;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === "AbortError") {
      console.error("[ollama] Inference timed out after 45s. Local models on CPU are very slow. For instant (1-second) analysis, add GROQ_API_KEY in .env.local");
      throw new Error("Ollama inference timed out. CPU too slow.");
    }
    throw error;
  }
}
