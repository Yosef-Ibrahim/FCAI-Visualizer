// @ts-check

// ── Hash table primitives ───────────────────────────────────────────────────
// Framework-free math, validation and formula helpers shared by every strategy.

export const HASH_STRATEGIES = Object.freeze(['chaining', 'linear', 'quadratic', 'double']);

export const HASH_TABLE_SIZES = Object.freeze([7, 11, 13, 17, 19]);
export const DEFAULT_TABLE_SIZE = 7;
export const MAX_REHASH_CAPACITY = 37;

export const SLOT_STATE = Object.freeze({
  EMPTY: 'EMPTY',
  OCCUPIED: 'OCCUPIED',
  DELETED: 'DELETED',
});

export const HASH_OPS = Object.freeze(['insert', 'search', 'delete', 'rehash']);

/**
 * @param {number} n
 * @returns {boolean}
 */
export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let d = 3; d * d <= n; d += 2) {
    if (n % d === 0) return false;
  }
  return true;
}

/**
 * @param {number} m
 * @returns {number}
 */
export function prevPrime(m: number): number {
  for (let candidate = Math.floor(m) - 1; candidate >= 2; candidate -= 1) {
    if (isPrime(candidate)) return candidate;
  }
  return 1;
}

/**
 * @param {number} n
 * @returns {number}
 */
export function nextPrime(n: number): number {
  let candidate = Math.max(2, Math.ceil(n));
  while (!isPrime(candidate)) {
    candidate += 1;
  }
  return candidate;
}

/**
 * @param {number} capacity
 * @returns {number}
 */
export function getNextRehashCapacity(capacity: number): number {
  if (capacity >= MAX_REHASH_CAPACITY) return MAX_REHASH_CAPACITY;
  const candidate = nextPrime(capacity * 2);
  return candidate > MAX_REHASH_CAPACITY ? MAX_REHASH_CAPACITY : candidate;
}

/**
 * Division hash safe for negative keys: always in [0, m - 1].
 *
 * @param {number} key
 * @param {number} m
 * @returns {number}
 */
export function hash1(key: number, m: number): number {
  const result = ((key % m) + m) % m;
  return result === 0 ? 0 : result;
}

/**
 * Secondary hash for double hashing: always in [1, prevPrime(m)], never 0.
 *
 * @param {number} key
 * @param {number} m
 * @returns {number}
 */
export function hash2(key: number, m: number): number {
  const r = prevPrime(m);
  const mod = ((key % r) + r) % r;
  return r - (mod === 0 ? 0 : mod);
}

/**
 * Probe index at step i (0-based) for the chosen collision strategy.
 *
 * @param {string} strategy
 * @param {number} key
 * @param {number} m
 * @param {number} [step]
 * @returns {number}
 */
export function probeIndex(strategy: string, key: number, m: number, step = 0): number {
  const base = hash1(key, m);
  if (strategy === 'chaining' || step === 0) return base;
  if (strategy === 'linear') return (base + step) % m;
  if (strategy === 'quadratic') return (base + step * step) % m;
  if (strategy === 'double') {
    const stepSize = hash2(key, m);
    return (base + step * stepSize) % m;
  }
  return base;
}

/**
 * Human-readable mathematical hash equation for the live telemetry bar.
 *
 * @param {string} strategy
 * @param {number | null} key
 * @param {number} m
 * @param {number} [step]
 * @returns {string}
 */
export function formatHashFormula(strategy: string, key: number | null, m: number, step = 0): string {
  if (key === null || key === undefined) {
    if (strategy === 'double') {
      const r = prevPrime(m);
      return `h₁(k) = k mod ${m}, h₂(k) = ${r} - (k mod ${r})`;
    }
    return `h(k) = k mod ${m}`;
  }

  const h1Val = hash1(key, m);
  if (strategy === 'chaining') {
    return `h(${key}) = ${key} mod ${m} = ${h1Val}`;
  }

  if (strategy === 'double') {
    const r = prevPrime(m);
    const h2Val = hash2(key, m);
    if (step === 0) {
      return `h₁(${key}) = ${h1Val}, h₂(${key}) = ${r} - (${key} mod ${r}) = ${h2Val}`;
    }
    const idx = (h1Val + step * h2Val) % m;
    return `(${h1Val} + ${step} × ${h2Val}) mod ${m} = ${idx}`;
  }

  if (step === 0) {
    return `h(${key}) = ${key} mod ${m} = ${h1Val}`;
  }

  if (strategy === 'linear') {
    const idx = (h1Val + step) % m;
    return `(${h1Val} + ${step}) mod ${m} = ${idx}`;
  }

  const idx = (h1Val + step * step) % m;
  return `(${h1Val} + ${step}²) mod ${m} = ${idx}`;
}

/**
 * Strict integer key parser. Parses with `Number` (never `parseInt`) and
 * rejects empty/whitespace/null/undefined/NaN/Infinity/decimals, while
 * accepting explicit 0, "0" and negative integers.
 *
 * @param {unknown} raw
 * @returns {{ ok: true, value: number } | { ok: false, errorKey: string }}
 */
export function parseHashKey(raw: unknown): { ok: true; value: number } | { ok: false; errorKey: string } {
  if (raw === null || raw === undefined || typeof raw === 'boolean') {
    return { ok: false, errorKey: 'hashing:errors.invalidKey' };
  }

  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed === '') {
      return { ok: false, errorKey: 'hashing:errors.emptyKey' };
    }
    if (!/^[+-]?\d+$/.test(trimmed)) {
      return { ok: false, errorKey: 'hashing:errors.integerOnly' };
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || !Number.isSafeInteger(parsed)) {
      return { ok: false, errorKey: 'hashing:errors.integerOnly' };
    }
    return { ok: true, value: parsed === 0 ? 0 : parsed };
  }

  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || !Number.isInteger(raw) || !Number.isSafeInteger(raw)) {
      return { ok: false, errorKey: 'hashing:errors.integerOnly' };
    }
    return { ok: true, value: raw === 0 ? 0 : raw };
  }

  return { ok: false, errorKey: 'hashing:errors.invalidKey' };
}
