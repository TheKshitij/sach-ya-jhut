"use client";

import { useState, useEffect } from "react";
import { HistoryEntry } from "../lib/types";

interface HistoryPanelProps {
  onSelect: (entry: HistoryEntry) => void;
}

export default function HistoryPanel({ onSelect }: HistoryPanelProps) {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("aslicheck_history");
    if (stored) {
      try {
        setEntries(JSON.parse(stored));
      } catch {
        setEntries([]);
      }
    }
  }, []);

  const clearHistory = () => {
    sessionStorage.removeItem("aslicheck_history");
    setEntries([]);
  };

  const verdictColors: Record<string, string> = {
    TRUE: "#10b981",
    FALSE: "#ef4444",
    MISLEADING: "#f59e0b",
    UNVERIFIED: "#6b7280",
  };

  if (entries.length === 0) return null;

  return (
    <div className="history-panel">
      <button
        className="history-toggle"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>🕐</span>
        <span>History ({entries.length})</span>
        <span className={`history-chevron ${isOpen ? "open" : ""}`}>▾</span>
      </button>

      {isOpen && (
        <div className="history-list">
          {entries.map((entry) => {
            const primaryVerdict = entry.response.verdicts[0]?.verdict || "UNVERIFIED";
            return (
              <button
                key={entry.id}
                className="history-item"
                onClick={() => onSelect(entry)}
              >
                <span
                  className="history-dot"
                  style={{
                    background: verdictColors[primaryVerdict],
                  }}
                />
                <div className="history-item-content">
                  <p className="history-input">
                    {entry.input.slice(0, 80)}
                    {entry.input.length > 80 ? "…" : ""}
                  </p>
                  <p className="history-time">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </button>
            );
          })}
          <button className="history-clear" onClick={clearHistory}>
            🗑️ Clear History
          </button>
        </div>
      )}
    </div>
  );
}
