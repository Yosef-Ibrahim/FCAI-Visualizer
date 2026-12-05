// @ts-check

/** @typedef {'dp' | 'greedy'} AlgorithmFamily */

export const DP_ROUTE_PREFIX = '/courses/algorithms/dynamic-programming';
export const GREEDY_ROUTE_PREFIX = '/courses/algorithms/greedy';

/** Cross-family link used by the greedy coin counterexample. */
export const DP_COIN_ROUTE = `${DP_ROUTE_PREFIX}/coin-change-dp`;

/** @type {Record<AlgorithmFamily, string>} */
export const FAMILY_PATHS = Object.freeze({
  dp: DP_ROUTE_PREFIX,
  greedy: GREEDY_ROUTE_PREFIX,
});

/** @type {Record<AlgorithmFamily, string>} */
export const DEFAULT_ALGO_BY_FAMILY = Object.freeze({
  dp: 'knapsack-01',
  greedy: 'activity-selection',
});

/** Routes consumed by `App.jsx` and the layout smoke script. */
export const ALGORITHM_DESIGN_ROUTES = Object.freeze([
  { family: 'dp', path: DP_ROUTE_PREFIX },
  { family: 'dp', path: `${DP_ROUTE_PREFIX}/:algo` },
  { family: 'greedy', path: GREEDY_ROUTE_PREFIX },
  { family: 'greedy', path: `${GREEDY_ROUTE_PREFIX}/:algo` },
]);
