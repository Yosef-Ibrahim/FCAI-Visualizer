// @ts-check

import { DP_STRATEGIES, DP_IDS } from './dp/index.js';
import { GREEDY_STRATEGIES, GREEDY_IDS } from './greedy/index.js';

/** @typedef {'dp' | 'greedy'} AlgorithmFamily */
/** @typedef {import('./dp/index.js').AlgorithmStrategy} AlgorithmStrategy */

/** @type {Record<AlgorithmFamily, Record<string, AlgorithmStrategy>>} */
export const FAMILY_STRATEGIES = Object.freeze({
  dp: DP_STRATEGIES,
  greedy: GREEDY_STRATEGIES,
});

/** @type {Record<AlgorithmFamily, readonly string[]>} */
export const FAMILY_IDS = Object.freeze({
  dp: DP_IDS,
  greedy: GREEDY_IDS,
});

/**
 * @param {string} id
 * @returns {AlgorithmFamily | null}
 */
export function familyOf(id) {
  if (DP_STRATEGIES[id]) return 'dp';
  if (GREEDY_STRATEGIES[id]) return 'greedy';
  return null;
}

/**
 * @param {AlgorithmFamily} family
 * @param {string} id
 * @returns {AlgorithmStrategy | null}
 */
export function getStrategy(family, id) {
  return FAMILY_STRATEGIES[family]?.[id] ?? null;
}

export { DP_STRATEGIES, DP_IDS, GREEDY_STRATEGIES, GREEDY_IDS };
