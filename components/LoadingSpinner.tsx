"use client";

export default function LoadingSpinner() {
  return (
    <div className="loading-container">
      <div className="scanner">
        <div className="scanner-ring ring-1" />
        <div className="scanner-ring ring-2" />
        <div className="scanner-ring ring-3" />
        <div className="scanner-core">
          <span className="scanner-icon">🔍</span>
        </div>
      </div>
      <div className="loading-text-container">
        <p className="loading-title">Analyzing Claim</p>
        <div className="loading-steps">
          <LoadingStep text="Scraping & extracting text" delay={0} />
          <LoadingStep text="Detecting language" delay={800} />
          <LoadingStep text="Extracting claims" delay={1600} />
          <LoadingStep text="Querying fact-check databases" delay={2400} />
          <LoadingStep text="Searching news sources" delay={3200} />
          <LoadingStep text="AI synthesizing verdict" delay={4000} />
        </div>
      </div>
    </div>
  );
}

function LoadingStep({ text, delay }: { text: string; delay: number }) {
  return (
    <div
      className="loading-step"
      style={{ animationDelay: `${delay}ms` }}
    >
      <span className="step-dot" />
      <span>{text}</span>
    </div>
  );
}
