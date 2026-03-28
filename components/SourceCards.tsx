"use client";

import { FactCheckResult, NewsResult, SearchResult } from "../lib/types";

interface SourceCardsProps {
  factChecks: FactCheckResult[];
  news: NewsResult[];
  search: SearchResult[];
}

export default function SourceCards({ factChecks, news, search }: SourceCardsProps) {
  const hasAnySources = factChecks.length > 0 || news.length > 0 || search.length > 0;

  if (!hasAnySources) return null;

  return (
    <div className="source-cards-container">
      <h3 className="section-title">
        <span className="section-icon">📚</span> Sources
      </h3>

      {factChecks.length > 0 && (
        <div className="source-group">
          <h4 className="source-group-title">Fact Check Reviews</h4>
          {factChecks.map((fc, i) => (
            <a
              key={i}
              href={fc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="source-card"
            >
              <div className="source-card-header">
                <span className="source-tag fact-check-tag">Fact Check</span>
                <span className="source-publisher">{fc.publisher}</span>
              </div>
              <p className="source-claim">{fc.claimReviewed}</p>
              <span className="source-rating">{fc.textualRating}</span>
            </a>
          ))}
        </div>
      )}

      {news.length > 0 && (
        <div className="source-group">
          <h4 className="source-group-title">News Articles</h4>
          {news.map((n, i) => (
            <a
              key={i}
              href={n.url}
              target="_blank"
              rel="noopener noreferrer"
              className="source-card"
            >
              <div className="source-card-header">
                <span className="source-tag news-tag">News</span>
                <span className="source-publisher">{n.source}</span>
              </div>
              <p className="source-title">{n.title}</p>
              <p className="source-description">{n.description}</p>
            </a>
          ))}
        </div>
      )}

      {search.length > 0 && (
        <div className="source-group">
          <h4 className="source-group-title">Web Results</h4>
          {search.map((s, i) => (
            <a
              key={i}
              href={s.link}
              target="_blank"
              rel="noopener noreferrer"
              className="source-card"
            >
              <div className="source-card-header">
                <span className="source-tag search-tag">Web</span>
              </div>
              <p className="source-title">{s.title}</p>
              <p className="source-description">{s.snippet}</p>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
