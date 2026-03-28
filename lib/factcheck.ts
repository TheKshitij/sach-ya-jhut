import axios from "axios";
import { FactCheckResult } from "./types";

export async function queryFactCheck(claim: string): Promise<FactCheckResult[]> {
  const apiKey = process.env.GOOGLE_FACT_CHECK_API_KEY;
  if (!apiKey) return [];

  try {
    const response = await axios.get(
      "https://factchecktools.googleapis.com/v1alpha1/claims:search",
      {
        params: {
          query: claim,
          key: apiKey,
          languageCode: "en",
        },
        timeout: 10000,
      }
    );

    if (!response.data.claims) return [];

    return response.data.claims.slice(0, 5).map((c: any) => ({
      claimReviewed: c.text || "",
      textualRating: c.claimReview?.[0]?.textualRating || "Unknown",
      publisher: c.claimReview?.[0]?.publisher?.name || "Unknown",
      url: c.claimReview?.[0]?.url || "",
    }));
  } catch (error) {
    console.error("Fact Check API error:", error);
    return [];
  }
}
