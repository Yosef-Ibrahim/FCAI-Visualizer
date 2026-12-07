// @ts-check

import { fibonacciStrategy } from './fibonacci';
import { knapsack01Strategy } from './knapsack01';
import { lcsStrategy } from './lcs';
import { coinChangeDPStrategy } from './coinChange';

/**
 * Functional DP strategies keyed by algorithm id.
 *
 * @typedef {{
 *   id: string,
 *   defaultInput: () => unknown,
 *   generateSteps: (input?: unknown) => import('../../../../domain/algorithms/Step').Step[],
 *   meta: { name: string, complexity: Record<string, unknown>, explanation: unknown, codeSnippets: Record<string, string[]> },
 * }} AlgorithmStrategy
 */

/** @type {Record<string, AlgorithmStrategy>} */
export const DP_STRATEGIES = Object.freeze({
  [fibonacciStrategy.id]: fibonacciStrategy,
  [knapsack01Strategy.id]: knapsack01Strategy,
  [lcsStrategy.id]: lcsStrategy,
  [coinChangeDPStrategy.id]: coinChangeDPStrategy,
});

export const DP_IDS = Object.freeze(Object.keys(DP_STRATEGIES));
