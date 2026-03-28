import { GoogleGenerativeAI } from "@google/generative-ai";
import { TranslationResult } from "./types";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const translateModel = genAI.getGenerativeModel({ model: "gemini-2.5-flash-8b" });

export async function translateText(
  text: string,
  targetLanguage: string = "en"
): Promise<TranslationResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { translatedText: text, detectedLanguage: "en" };
  }

  try {
    const prompt = `You are a translator. Given the text below, first identify its ISO 639-1 language code. Then translate the text accurately to the target language code: ${targetLanguage}.
    
    Return your response strictly as a JSON object with two keys:
    1. "detectedLanguage" - the string ISO 639-1 code (like 'en', 'es', 'hi')
    2. "translatedText" - the translated text string.
    
    Text to translate:
    """
    ${text.slice(0, 3000)}
    """`;

    const result = await genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    }).generateContent(prompt);

    const data = JSON.parse(result.response.text().trim());
    return {
      translatedText: data.translatedText || text,
      detectedLanguage: data.detectedLanguage || "en",
    };
  } catch (error) {
    console.error("Gemini Translation API error:", error);
    return { translatedText: text, detectedLanguage: "en" };
  }
}

export async function detectLanguage(text: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return "en";

  try {
    const prompt = `Identify the ISO 639-1 language code (e.g. 'en', 'es', 'hi') for the following text. Respond with ONLY the 2-letter code, and absolutely nothing else.
    
    """
    ${text.slice(0, 1000)}
    """`;

    const result = await translateModel.generateContent(prompt);
    const lang = result.response.text().trim().toLowerCase().slice(0, 2);
    return lang || "en";
  } catch (error) {
    console.error("Language detection error:", error);
    return "en";
  }
}
