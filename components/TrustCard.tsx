"use client";

import { useRef, useState } from "react";
import { ClaudeVerdict } from "../lib/types";

interface TrustCardProps {
  verdict: ClaudeVerdict;
  claim: string;
}

export default function TrustCard({ verdict, claim }: TrustCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [copying, setCopying] = useState(false);

  const verdictColors: Record<string, string> = {
    TRUE: "#10b981",
    FALSE: "#ef4444",
    MISLEADING: "#f59e0b",
    UNVERIFIED: "#6b7280",
  };

  const handleShare = async () => {
    setCopying(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      if (cardRef.current) {
        const canvas = await html2canvas(cardRef.current, {
          backgroundColor: "#0a0a0f",
          scale: 2,
        });
        canvas.toBlob(async (blob) => {
          if (blob) {
            try {
              await navigator.clipboard.write([
                new ClipboardItem({ "image/png": blob }),
              ]);
            } catch {
              // Fallback: download
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "aslicheck-verdict.png";
              a.click();
              URL.revokeObjectURL(url);
            }
          }
        });
      }
    } catch (err) {
      console.error("Share failed:", err);
    }
    setTimeout(() => setCopying(false), 2000);
  };

  const color = verdictColors[verdict.verdict] || "#6b7280";

  return (
    <div className="trust-card-wrapper">
      <h3 className="section-title">
        <span className="section-icon">📤</span> Share This Verdict
      </h3>
      <div ref={cardRef} className="trust-card" style={{ borderColor: color }}>
        <div className="trust-card-header">
          <span className="trust-logo">AsliCheck</span>
          <span className="trust-badge" style={{ background: color }}>
            {verdict.verdict}
          </span>
        </div>
        <p className="trust-claim">&ldquo;{claim}&rdquo;</p>
        <p className="trust-explanation">{verdict.explanation}</p>
        <div className="trust-footer">
          <span>Confidence: {verdict.confidence}%</span>
          <span>aslicheck.vercel.app</span>
        </div>
      </div>
      <button
        className="share-button"
        onClick={handleShare}
        disabled={copying}
      >
        {copying ? "✓ Copied!" : "📋 Copy as Image"}
      </button>
    </div>
  );
}
