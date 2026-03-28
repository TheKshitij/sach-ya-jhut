"use client";

interface ExplanationBlockProps {
  explanation: string;
}

export default function ExplanationBlock({ explanation }: ExplanationBlockProps) {
  return (
    <div className="explanation-block">
      <h3 className="section-title">
        <span className="section-icon">💡</span> Explanation
      </h3>
      <p className="explanation-text">{explanation}</p>
    </div>
  );
}
