import { activitySelectionStrategy } from './activitySelection';
import { fractionalKnapsackStrategy } from './fractionalKnapsack';
import { greedyCoinChangeStrategy } from './coinChange';

export const GREEDY_STRATEGIES = Object.freeze({
  'activity-selection': activitySelectionStrategy,
  'fractional-knapsack': fractionalKnapsackStrategy,
  'greedy-coin-change': greedyCoinChangeStrategy,
});

export const GREEDY_IDS: readonly string[] = Object.freeze(Object.keys(GREEDY_STRATEGIES));
