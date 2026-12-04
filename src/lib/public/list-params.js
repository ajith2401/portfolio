// Shared, defensive parsing for public list APIs. Bad input never reaches Mongo as NaN, a negative
// skip, an unbounded limit or a raw regular expression.

export function parsePage(raw, max = 10000) {
  const n = Number.parseInt(raw ?? '1', 10);
  return Number.isFinite(n) && n >= 1 ? Math.min(n, max) : 1;
}

export function parseLimit(raw, fallback = 9, max = 50) {
  const n = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(n) && n >= 1 ? Math.min(n, max) : fallback;
}

/** Escape user text so it matches literally inside a RegExp (and cannot throw or backtrack badly). */
export function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Trimmed, length-capped search text, or '' */
export function parseSearch(raw, max = 100) {
  return String(raw ?? '').trim().slice(0, max);
}
