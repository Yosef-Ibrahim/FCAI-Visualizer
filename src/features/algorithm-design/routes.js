// @ts-check

import { Grid3x3, Zap } from 'lucide-react';
import { algorithmTitleKey } from '../../app/routeUtils.js';
import { DP_IDS, GREEDY_IDS } from './engine/index.js';

/** @typedef {'dp' | 'greedy'} AlgorithmFamily */

const load = () => import('./AlgorithmDesignPage.jsx');
const algoTitle = algorithmTitleKey([...DP_IDS, ...GREEDY_IDS]);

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

/**
 * Routes consumed by the app route table and the layout smoke script.
 *
 * @type {import('../../app/routeUtils').RouteEntry[]}
 */
export const ALGORITHM_DESIGN_ROUTES = Object.freeze([
  {
    id: 'algorithms-dp',
    path: DP_ROUTE_PREFIX,
    load,
    props: { family: 'dp' },
    titleKey: 'catalog:topic.dynamic-programming.title',
    nav: {
      group: 'courses',
      course: 'algorithms',
      topic: 'dynamic-programming',
      labelKey: 'catalog:topic.dynamic-programming.title',
      icon: Grid3x3,
      order: 11,
    },
  },
  {
    id: 'algorithms-dp-algo',
    path: `${DP_ROUTE_PREFIX}/:algo`,
    load,
    props: { family: 'dp' },
    titleKey: algoTitle,
    samples: { algo: 'knapsack-01' },
  },
  {
    id: 'algorithms-greedy',
    path: GREEDY_ROUTE_PREFIX,
    load,
    props: { family: 'greedy' },
    titleKey: 'catalog:topic.greedy.title',
    nav: {
      group: 'courses',
      course: 'algorithms',
      topic: 'greedy',
      labelKey: 'catalog:topic.greedy.title',
      icon: Zap,
      order: 12,
    },
  },
  {
    id: 'algorithms-greedy-algo',
    path: `${GREEDY_ROUTE_PREFIX}/:algo`,
    load,
    props: { family: 'greedy' },
    titleKey: algoTitle,
    samples: { algo: 'greedy-coin-change' },
  },
]);

export default ALGORITHM_DESIGN_ROUTES;
