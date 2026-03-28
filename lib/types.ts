export interface ClaudeVerdict {
  verdict: "TRUE" | "FALSE" | "MISLEADING" | "UNVERIFIED";
  confidence: number;
  explanation: string;
  correction: string | null;
  pattern:
    | "Fear-mongering"
    | "False statistics"
    | "Out-of-context information"
    | "Impersonation of authority"
    | "Emotional manipulation"
    | "Conspiracy framing"
    | "Selective omission"
    | "Fabricated quote"
    | "None detected";
  pattern_explanation: string;
  unverified_reason: string | null;
  manual_tip: string | null;
  response_language: string;
}

export interface FactCheckResult {
  claimReviewed: string;
  textualRating: string;
  publisher: string;
  url: string;
}

export interface NewsResult {
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
}

export interface SearchResult {
  title: string;
  snippet: string;
  link: string;
}

export interface TranslationResult {
  translatedText: string;
  detectedLanguage: string;
}

export interface PreprocessResult {
  text: string;
  source: "url" | "image" | "text";
}

export interface CheckRequest {
  text?: string;
  url?: string;
  image?: string; // base64
  language?: string;
}

export interface CheckResponse {
  claims: string[];
  verdicts: ClaudeVerdict[];
  sources: {
    factChecks: FactCheckResult[];
    news: NewsResult[];
    search: SearchResult[];
  };
  originalText: string;
  translatedText: string;
  detectedLanguage: string;
}

export interface HistoryEntry {
  id: string;
  timestamp: number;
  input: string;
  inputType: "text" | "url" | "image";
  response: CheckResponse;
}
