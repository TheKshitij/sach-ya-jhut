"use client";

import { ClaudeVerdict } from "../lib/types";

interface VerdictCardProps {
  verdict: ClaudeVerdict;
  claim: string;
}

const verdictConfig = {
  TRUE: {
    color: "#10b981",
    bg: "rgba(16, 185, 129, 0.1)",
    border: "rgba(16, 185, 129, 0.3)",
    icon: "✅",
    label: "True",
  },
  FALSE: {
    color: "#ef4444",
    bg: "rgba(239, 68, 68, 0.1)",
    border: "rgba(239, 68, 68, 0.3)",
    icon: "❌",
    label: "False",
  },
  MISLEADING: {
    color: "#f59e0b",
    bg: "rgba(245, 158, 11, 0.1)",
    border: "rgba(245, 158, 11, 0.3)",
    icon: "⚠️",
    label: "Misleading",
  },
  UNVERIFIED: {
    color: "#6b7280",
    bg: "rgba(107, 114, 128, 0.1)",
    border: "rgba(107, 114, 128, 0.3)",
    icon: "❓",
    label: "Unverified",
  },
};

export default function VerdictCard({ verdict, claim }: VerdictCardProps) {
  const config = verdictConfig[verdict.verdict];

  return (
    <div
      className="verdict-card"
      style={{
        borderColor: config.border,
        background: config.bg,
      }}
    >
      <div className="verdict-header">
        <div className="verdict-badge" style={{ background: config.color }}>
          <span className="verdict-icon">{config.icon}</span>
          <span className="verdict-label">{config.label}</span>
        </div>
        <div className="confidence-meter">
          <div className="confidence-bar-track">
            <div
              className="confidence-bar-fill"
              style={{
                width: `${verdict.confidence}%`,
                background: config.color,
              }}
            />
          </div>
          <span className="confidence-value" style={{ color: config.color }}>
            {verdict.confidence}%
          </span>
        </div>
      </div>
      <p className="verdict-claim">&ldquo;{claim}&rdquo;</p>
    </div>
  );
}
