// @ts-check

import { activitySelectionStrategy } from './activitySelection.js';
import { fractionalKnapsackStrategy } from './fractionalKnapsack.js';
import { greedyCoinChangeStrategy } from './coinChange.js';

/** @typedef {import('../dp/index.js').AlgorithmStrategy} AlgorithmStrategy */

/** @type {Record<string, AlgorithmStrategy>} */
export const GREEDY_STRATEGIES = Object.freeze({
  [activitySelectionStrategy.id]: activitySelectionStrategy,
  [fractionalKnapsackStrategy.id]: fractionalKnapsackStrategy,
  [greedyCoinChangeStrategy.id]: greedyCoinChangeStrategy,
});

export const GREEDY_IDS = Object.freeze(Object.keys(GREEDY_STRATEGIES));
