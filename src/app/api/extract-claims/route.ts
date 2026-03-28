import { NextRequest, NextResponse } from "next/server";
import { extractClaims } from "../../../../lib/gemini";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text } = body;

    if (!text) {
      return NextResponse.json({ error: "No text provided" }, { status: 400 });
    }

    const claims = await extractClaims(text);
    return NextResponse.json({ claims });
  } catch (error: any) {
    console.error("Extract claims error:", error);
    return NextResponse.json(
      { error: error.message || "Claim extraction failed" },
      { status: 500 }
    );
  }
}
