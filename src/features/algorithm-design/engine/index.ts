import { DP_STRATEGIES, DP_IDS } from './dp/index';
import type { AlgorithmStrategy } from './dp/index';
import { GREEDY_STRATEGIES, GREEDY_IDS } from './greedy/index';

export type AlgorithmFamily = 'dp' | 'greedy';
export type { AlgorithmStrategy };

export const FAMILY_STRATEGIES: Readonly<Record<AlgorithmFamily, Readonly<Record<string, AlgorithmStrategy>>>> = Object.freeze({
  dp: DP_STRATEGIES as unknown as Record<string, AlgorithmStrategy>,
  greedy: GREEDY_STRATEGIES as unknown as Record<string, AlgorithmStrategy>,
});

export const FAMILY_IDS: Readonly<Record<AlgorithmFamily, readonly string[]>> = Object.freeze({
  dp: DP_IDS,
  greedy: GREEDY_IDS,
});

export function familyOf(id: string): AlgorithmFamily | null {
  if (id in DP_STRATEGIES) return 'dp';
  if (id in GREEDY_STRATEGIES) return 'greedy';
  return null;
}

export function getStrategy(family: AlgorithmFamily, id: string): AlgorithmStrategy | null {
  return FAMILY_STRATEGIES[family]?.[id] ?? null;
}

export { DP_STRATEGIES, DP_IDS, GREEDY_STRATEGIES, GREEDY_IDS };
