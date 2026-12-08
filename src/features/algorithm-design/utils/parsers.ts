// @ts-check

// ── Shared text parsers ─────────────────────────────────────────────────────
// Both families accept the same compact "name:number:number" / "n, n, n" text
// formats. Their limits differ, so the parser owns the format and the caller
// passes the limits that belong to its algorithm.

/**
 * @typedef {{ name: string, weight: number, value: number }} ParsedItem
 * @typedef {{ name: string, start: number, end: number }} ParsedActivity
 */

/**
 * @param {ParsedItem[]} items
 * @returns {string}
 */
export function formatItemsText(items: Array<{ name: string; weight: number; value: number }>) {
  return items.map((it) => `${it.name}:${it.weight}:${it.value}`).join(', ');
}

/**
 * @param {ParsedActivity[]} activities
 * @returns {string}
 */
export function formatActivitiesText(activities: Array<{ name: string; start: number; end: number }>) {
  return activities.map((a) => `${a.name}:${a.start}:${a.end}`).join(', ');
}

/**
 * @param {number[]} coins
 * @returns {string}
 */
export function formatCoinsText(coins: number[]) {
  return coins.join(', ');
}

/**
 * Parses `name:weight:value, ...`.
 *
 * @param {string} raw
 * @param {{ maxItems?: number, integerWeights?: boolean }} [options]
 * @returns {ParsedItem[] | null}
 */
export function parseItemsText(raw: string, options: { maxItems?: number; integerWeights?: boolean; maxCoins?: number; [key: string]: unknown } = {}) {
  const { maxItems = 6, integerWeights = true } = options;
  const parts = String(raw ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0 || parts.length > maxItems) return null;

  /** @type {ParsedItem[]} */
  const parsed = [];
  for (const part of parts) {
    const segs = part.split(':').map((s) => s.trim());
    if (segs.length !== 3) return null;
    const [name, wtStr, valStr] = segs;
    const weight = Number(wtStr);
    const value = Number(valStr);
    const weightOk = integerWeights ? Number.isInteger(weight) : Number.isFinite(weight);
    if (!name || !weightOk || weight <= 0 || !Number.isFinite(value) || value < 0) {
      return null;
    }
    parsed.push({ name, weight, value });
  }
  return parsed;
}

/**
 * Parses a comma-separated list of positive integer coin denominations and
 * removes duplicates (first occurrence wins, as before).
 *
 * @param {string} raw
 * @param {{ maxCoins?: number }} [options]
 * @returns {number[] | null}
 */
export function parseCoinsText(raw: string, options: { maxItems?: number; integerWeights?: boolean; maxCoins?: number; [key: string]: unknown } = {}) {
  const { maxCoins = 6 } = options;
  const parts = String(raw ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0 || parts.length > maxCoins) return null;

  /** @type {number[]} */
  const coins: number[] = [];
  for (const part of parts) {
    const num = Number(part);
    if (!Number.isInteger(num) || num <= 0) return null;
    if (!coins.includes(num)) coins.push(num);
  }
  return coins;
}

/**
 * Parses `name:start:end, ...` activities with finite start < end.
 *
 * @param {string} raw
 * @returns {ParsedActivity[] | null}
 */
export function parseActivitiesText(raw: string) {
  const parts = String(raw ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0 || parts.length > 12) return null;

  /** @type {ParsedActivity[]} */
  const parsed = [];
  for (const part of parts) {
    const segs = part.split(':').map((s) => s.trim());
    if (segs.length !== 3) return null;
    const [name, startStr, endStr] = segs;
    const start = Number(startStr);
    const end = Number(endStr);
    if (!name || !Number.isFinite(start) || !Number.isFinite(end) || start >= end) return null;
    parsed.push({ name, start, end });
  }
  return parsed;
}
