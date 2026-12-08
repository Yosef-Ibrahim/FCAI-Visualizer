import {
  getSearchingStrategy,
  isSearchingStrategyKey,
} from '../application/algorithms/searching/strategies/index';
import type {
  SearchingStep,
  SearchingStrategyKey,
} from '../application/algorithms/searching/strategies/index';

const DEFAULT_ARRAY_SIZE = 16;
const DEFAULT_SPEED_LEVEL = 5;
const MIN_ARRAY_SIZE = 5;
const MAX_ARRAY_SIZE = 50;
const MIN_VALUE = 10;
const MAX_VALUE = 99;
const STORAGE_KEY = 'fcai_visualizer_lang';
const VALID_CODE_LANGS: readonly string[] = Object.freeze([
  'js',
  'python',
  'cpp',
  'java',
  'csharp',
]);

/**
 * Search strategies that require the input array to be sorted ascending.
 */
export const SORTED_SEARCH_STRATEGIES: ReadonlySet<SearchingStrategyKey> = new Set([
  'binary-search',
  'jump-search',
]);

export interface ParsedCustomInput {
  /** Parsed numeric values. */
  values: number[];
  /** Human-readable validation error, or null. */
  error: string | null;
}

/**
 * Returns true when the strategy requires a sorted array.
 */
export function needsSortedArray(strategyName: string): boolean {
  return SORTED_SEARCH_STRATEGIES.has(strategyName as SearchingStrategyKey);
}

/**
 * Sorts a copy of `arr` ascending.
 */
function sortedCopy(arr: readonly number[]): number[] {
  return [...arr].sort((a, b) => a - b);
}

/**
 * Normalizes an array for a strategy without mutating the input.
 * Binary and jump search receive an ascending copy.
 */
export function normalizeArrayForStrategy(
  strategyName: string,
  arr: readonly number[],
): number[] {
  const clean = arr
    .map((value) => Number(value))
    .filter((value) => Number.isFinite(value));
  return needsSortedArray(strategyName) ? sortedCopy(clean) : clean;
}

/**
 * Creates a random array of integers in the visualizer's 10-99 range.
 */
export function createRandomSearchingArray(
  size = DEFAULT_ARRAY_SIZE,
  strategyName = 'linear-search',
): number[] {
  const safeSize = Math.max(
    MIN_ARRAY_SIZE,
    Math.min(MAX_ARRAY_SIZE, Number.isInteger(size) ? size : DEFAULT_ARRAY_SIZE),
  );
  const arr = Array.from(
    { length: safeSize },
    () => Math.floor(Math.random() * (MAX_VALUE - MIN_VALUE + 1)) + MIN_VALUE,
  );
  return normalizeArrayForStrategy(strategyName, arr);
}

/**
 * Picks a target value: half the time it exists in the array, otherwise a
 * random value from the supported range.
 */
export function pickRandomSearchTarget(arr: readonly number[]): number {
  if (arr.length > 0 && Math.random() > 0.5) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  return Math.floor(Math.random() * (MAX_VALUE - MIN_VALUE + 1)) + MIN_VALUE;
}

/**
 * Resolves a raw target input into a finite number.
 * Blank or invalid input falls back to the first array value (or 0 when empty).
 */
export function resolveSearchingTarget(
  rawTarget: string | number | null | undefined,
  arr: readonly number[] = [],
): number {
  if (typeof rawTarget === 'string' && rawTarget.trim() === '') {
    return arr.length > 0 ? Number(arr[0]) : 0;
  }
  const numeric = Number(rawTarget);
  if (Number.isFinite(numeric)) return numeric;
  return arr.length > 0 ? Number(arr[0]) : 0;
}

/**
 * Executes the selected pure searching strategy.
 */
export function buildSearchingSteps(
  strategyName: string,
  arr: readonly number[],
  rawTarget: string | number | null | undefined,
): SearchingStep[] {
  if (arr.length === 0) return [];
  const strategy = getSearchingStrategy(strategyName);
  if (!strategy) return [];
  const target = resolveSearchingTarget(rawTarget, arr);
  return strategy([...arr], target) as unknown as SearchingStep[];
}

/**
 * Resolves the active 0-based code line for a step and language.
 */
export function resolveActiveCodeLine(
  steps: readonly SearchingStep[],
  stepIndex: number,
  codeLang: string,
): number {
  if (stepIndex < 0 || !steps[stepIndex]) return -1;
  const step = steps[stepIndex];
  return step.codeLines?.[codeLang] ?? step.codeLine ?? -1;
}

/**
 * Converts the 1-15 speed slider level into a playback delay in milliseconds.
 * Mirrors the legacy canvas timing formula.
 */
export function searchSpeedLevelToMs(level: number): number {
  const clamped = Math.max(1, Math.min(15, Number(level) || DEFAULT_SPEED_LEVEL));
  return Math.round(1200 / (clamped * clamped * 0.8 + 1));
}

/**
 * Clamps an array-size request to the supported range.
 */
export function clampArraySize(size: number): number {
  const numeric = Number(size);
  if (!Number.isFinite(numeric)) return DEFAULT_ARRAY_SIZE;
  return Math.max(MIN_ARRAY_SIZE, Math.min(MAX_ARRAY_SIZE, Math.round(numeric)));
}

/**
 * Parses comma-separated custom input using `Number` so decimals are preserved.
 * Requires at least two finite values.
 */
export function parseCustomInputValues(raw: string): ParsedCustomInput {
  const trimmed = String(raw ?? '').trim();
  if (trimmed === '') {
    return { values: [], error: 'empty' };
  }
  const tokens = trimmed.split(',').map((token) => token.trim());
  const values = tokens.map((token) => Number(token));
  if (values.some((value) => !Number.isFinite(value))) {
    return { values: [], error: 'not-a-number' };
  }
  if (values.length < 2) {
    return { values: [], error: 'too-short' };
  }
  return { values, error: null };
}

/**
 * Returns true when `lang` is a supported code language key.
 */
export function isValidCodeLang(lang: string): boolean {
  return VALID_CODE_LANGS.includes(lang);
}

/**
 * Reads the persisted code language safely.
 */
export function readStoredCodeLang(): string {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && isValidCodeLang(stored)) return stored;
  } catch {
    /* localStorage can be blocked */
  }
  return 'js';
}

/**
 * Persists the selected code language safely.
 */
export function persistCodeLang(lang: string): void {
  if (!isValidCodeLang(lang)) return;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* ignore blocked storage */
  }
}

export { DEFAULT_ARRAY_SIZE, DEFAULT_SPEED_LEVEL, MIN_ARRAY_SIZE, MAX_ARRAY_SIZE };
export { isSearchingStrategyKey };
