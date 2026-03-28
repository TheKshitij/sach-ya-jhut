"use client";

interface CorrectionBlockProps {
  correction: string | null;
}

export default function CorrectionBlock({ correction }: CorrectionBlockProps) {
  if (!correction) return null;

  return (
    <div className="correction-block">
      <h3 className="section-title">
        <span className="section-icon">📝</span> What&apos;s Actually True
      </h3>
      <p className="correction-text">{correction}</p>
    </div>
  );
}
