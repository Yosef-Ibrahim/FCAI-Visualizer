// @ts-check

import { activitySelectionStrategy } from './activitySelection';
import { fractionalKnapsackStrategy } from './fractionalKnapsack';
import { greedyCoinChangeStrategy } from './coinChange';

/** @typedef {import('../dp/index').AlgorithmStrategy} AlgorithmStrategy */

/** @type {Record<string, AlgorithmStrategy>} */
export const GREEDY_STRATEGIES = Object.freeze({
  [activitySelectionStrategy.id]: activitySelectionStrategy,
  [fractionalKnapsackStrategy.id]: fractionalKnapsackStrategy,
  [greedyCoinChangeStrategy.id]: greedyCoinChangeStrategy,
});

export const GREEDY_IDS = Object.freeze(Object.keys(GREEDY_STRATEGIES));
