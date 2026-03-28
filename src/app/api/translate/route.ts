import { NextRequest, NextResponse } from "next/server";
import { translateText, detectLanguage } from "../../../../lib/translate";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text } = body;

    if (!text) {
      return NextResponse.json({ error: "No text provided" }, { status: 400 });
    }

    const detectedLanguage = await detectLanguage(text);

    if (detectedLanguage === "en") {
      return NextResponse.json({
        translatedText: text,
        detectedLanguage: "en",
      });
    }

    const result = await translateText(text, "en");
    return NextResponse.json({
      translatedText: result.translatedText,
      detectedLanguage: result.detectedLanguage || detectedLanguage,
    });
  } catch (error: any) {
    console.error("Translate error:", error);
    return NextResponse.json(
      { error: error.message || "Translation failed" },
      { status: 500 }
    );
  }
}
