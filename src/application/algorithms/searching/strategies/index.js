// @ts-check

import { linearSearchStrategy } from './linearSearch.js';
import { binarySearchStrategy } from './binarySearch.js';
import { jumpSearchStrategy } from './jumpSearch.js';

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
export function isSearchingStrategyKey(key) {
  return Object.prototype.hasOwnProperty.call(SEARCHING_STRATEGIES, key);
}

/**
 * Resolves a searching strategy function by key, falling back to `linear-search`.
 *
 * @param {string} key
 * @returns {SearchingStrategyFn}
 */
export function getSearchingStrategy(key) {
  return isSearchingStrategyKey(key)
    ? SEARCHING_STRATEGIES[key]
    : SEARCHING_STRATEGIES['linear-search'];
}

export { linearSearchStrategy, binarySearchStrategy, jumpSearchStrategy };
