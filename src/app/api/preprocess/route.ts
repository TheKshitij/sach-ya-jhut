import { NextRequest, NextResponse } from "next/server";
import { scrapeUrl } from "../../../../lib/scraper";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, image } = body;

    if (url) {
      const text = await scrapeUrl(url);
      return NextResponse.json({ text, source: "url" });
    }

    if (image) {
      // For image OCR, we'll use Tesseract.js on the client side
      // and send the extracted text directly
      return NextResponse.json({ text: image, source: "image" });
    }

    return NextResponse.json({ error: "No URL or image provided" }, { status: 400 });
  } catch (error: any) {
    console.error("Preprocess error:", error);
    return NextResponse.json(
      { error: error.message || "Preprocessing failed" },
      { status: 500 }
    );
  }
}
