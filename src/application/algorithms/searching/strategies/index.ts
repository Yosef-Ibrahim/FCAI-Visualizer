export interface SearchingStep {
  arr: number[];
  target?: number;
  current?: number[] | number | null;
  scanned?: number[];
  found?: number | boolean | null;
  foundIdx?: number;
  low?: number;
  high?: number;
  mid?: number;
  blockStart?: number;
  blockEnd?: number;
  stepSize?: number;
  eliminated?: number[];
  msg?: string;
  msgKey?: string;
  msgParams?: Record<string, string | number>;
  codeLine?: number;
  codeLines?: Record<string, number> | null;
  [key: string]: unknown;
}

export type SearchingStrategyKey = keyof typeof SEARCHING_STRATEGIES;

// @ts-check

import { linearSearchStrategy } from './linearSearch';
import { binarySearchStrategy } from './binarySearch';
import { jumpSearchStrategy } from './jumpSearch';

/** @typedef {import('./linearSearch.js').SearchingStep} SearchingStep */
/** @typedef {'linear-search' | 'binary-search' | 'jump-search'} SearchingStrategyKey */
/** @typedef {(input: readonly number[], target: number) => SearchingStep[]} SearchingStrategyFn */

/**
 * Strategy lookup map linking searching strategy keys to pure step-generator functions.
 *
 * @type {Record<SearchingStrategyKey, SearchingStrategyFn>}
 */
export const SEARCHING_STRATEGIES = Object.freeze({
  'linear-search': linearSearchStrategy,
  'binary-search': binarySearchStrategy,
  'jump-search': jumpSearchStrategy,
});

export const SEARCH_STRATEGIES = SEARCHING_STRATEGIES;

/**
 * Returns true when `key` is a registered searching strategy key.
 *
 * @param {string} key
 * @returns {key is SearchingStrategyKey}
 */
export function isSearchingStrategyKey(key: string): key is keyof typeof SEARCHING_STRATEGIES {
  return Object.prototype.hasOwnProperty.call(SEARCHING_STRATEGIES, key);
}

/**
 * Resolves a searching strategy function by key, falling back to `linear-search`.
 *
 * @param {string} key
 * @returns {SearchingStrategyFn}
 */
export function getSearchingStrategy(key: string) {
  return isSearchingStrategyKey(key)
    ? (SEARCHING_STRATEGIES as Record<string, typeof SEARCHING_STRATEGIES[keyof typeof SEARCHING_STRATEGIES] | undefined>)[key]
    : SEARCHING_STRATEGIES['linear-search'];
}

export { linearSearchStrategy, binarySearchStrategy, jumpSearchStrategy };
