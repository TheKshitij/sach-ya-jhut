"use client";

interface PatternBadgeProps {
  pattern: string;
  explanation: string;
}

const patternColors: Record<string, string> = {
  "Fear-mongering": "#ef4444",
  "False statistics": "#f97316",
  "Out-of-context information": "#eab308",
  "Impersonation of authority": "#8b5cf6",
  "Emotional manipulation": "#ec4899",
  "Conspiracy framing": "#6366f1",
  "Selective omission": "#14b8a6",
  "Fabricated quote": "#f43f5e",
  "None detected": "#6b7280",
};

export default function PatternBadge({ pattern, explanation }: PatternBadgeProps) {
  const color = patternColors[pattern] || "#6b7280";

  return (
    <div className="pattern-badge-container">
      <h3 className="section-title">
        <span className="section-icon">🎭</span> Misinformation Pattern
      </h3>
      <div className="pattern-badge" style={{ borderColor: color }}>
        <span className="pattern-dot" style={{ background: color }} />
        <span className="pattern-name">{pattern}</span>
      </div>
      <p className="pattern-explanation">{explanation}</p>
    </div>
  );
}
