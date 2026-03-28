// AsliCheck Extension Popup Script
// Replace with your deployed Vercel/production URL
const API_BASE = "https://aslicheck.vercel.app";

const claimInput = document.getElementById("claim");
const checkBtn = document.getElementById("checkBtn");
const resultDiv = document.getElementById("result");

const verdictColors = {
  TRUE: "#10b981",
  FALSE: "#ef4444",
  MISLEADING: "#f59e0b",
  UNVERIFIED: "#6b7280",
};

const verdictIcons = {
  TRUE: "✅",
  FALSE: "❌",
  MISLEADING: "⚠️",
  UNVERIFIED: "❓",
};

checkBtn.addEventListener("click", async () => {
  const text = claimInput.value.trim();
  if (!text) return;

  checkBtn.disabled = true;
  resultDiv.innerHTML = '<p class="loading">🔍 Analyzing claim…</p>';

  try {
    const res = await fetch(`${API_BASE}/api/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    const data = await res.json();

    if (!res.ok) {
      resultDiv.innerHTML = `<p class="error">⚠️ ${data.error || "Something went wrong"}</p>`;
      return;
    }

    const v = data.verdicts[0];
    if (!v) {
      resultDiv.innerHTML = '<p class="error">No verdict returned.</p>';
      return;
    }

    resultDiv.innerHTML = `
      <div>
        <span class="verdict-badge" style="background:${verdictColors[v.verdict]}">
          ${verdictIcons[v.verdict]} ${v.verdict}
        </span>
        <p class="confidence">Confidence: ${v.confidence}%</p>
        <p class="explanation">${v.explanation}</p>
      </div>
    `;
  } catch (err) {
    resultDiv.innerHTML = `<p class="error">⚠️ Network error: ${err.message}</p>`;
  } finally {
    checkBtn.disabled = false;
  }
});

// Auto-populate if text was sent via background script
chrome.storage?.local?.get("selectedText", (data) => {
  if (data.selectedText) {
    claimInput.value = data.selectedText;
    chrome.storage.local.remove("selectedText");
  }
});
