/**
 * In-memory cache for fact-check verdicts.
 * Prevents redundant AI + search API calls when multiple users submit
 * the same viral claim within the TTL window.
 *
 * TTL: 1 hour  |  Max entries: 500 (oldest evicted first)
 */

interface CacheEntry {
  result: any;
  timestamp: number;
}

const TTL_MS = 60 * 60 * 1000; // 1 hour
const MAX_ENTRIES = 500;

// Module-level singleton — persists across requests within the same Node process
const store = new Map<string, CacheEntry>();

function normalizeKey(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

export function getCached(claim: string): any | null {
  const key = normalizeKey(claim);
  const entry = store.get(key);
  if (!entry) return null;

  if (Date.now() - entry.timestamp > TTL_MS) {
    store.delete(key);
    return null;
  }

  console.log(`[cache] HIT for claim: "${claim.substring(0, 60)}..."`);
  return entry.result;
}

export function setCached(claim: string, result: any): void {
  // Evict oldest entry if at capacity
  if (store.size >= MAX_ENTRIES) {
    const oldestKey = store.keys().next().value;
    if (oldestKey) {
      store.delete(oldestKey);
      console.log("[cache] Evicted oldest entry (capacity reached)");
    }
  }

  store.set(normalizeKey(claim), {
    result,
    timestamp: Date.now(),
  });

  console.log(`[cache] STORED verdict for: "${claim.substring(0, 60)}..."`);
}

export function getCacheStats(): { size: number; maxSize: number; ttlHours: number } {
  return {
    size: store.size,
    maxSize: MAX_ENTRIES,
    ttlHours: TTL_MS / 3600000,
  };
}
