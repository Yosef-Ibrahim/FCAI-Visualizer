import { fibonacciStrategy } from './fibonacci';
import { knapsack01Strategy } from './knapsack01';
import { lcsStrategy } from './lcs';
import { coinChangeDPStrategy } from './coinChange';
import type { AlgorithmDesignStep } from '../types';

export interface AlgorithmStrategy {
  id: string;
  defaultInput: () => Record<string, unknown>;
  generateSteps: (input?: Record<string, unknown>) => AlgorithmDesignStep[];
  meta: {
    name: string;
    complexity: Record<string, unknown>;
    explanation: unknown;
    codeSnippets: Record<string, string[]>;
  };
}

/** Functional DP strategies keyed by algorithm id. */
export const DP_STRATEGIES = Object.freeze({
  'fibonacci-dp': fibonacciStrategy,
  'knapsack-01': knapsack01Strategy,
  lcs: lcsStrategy,
  'coin-change-dp': coinChangeDPStrategy,
});

export const DP_IDS: readonly string[] = Object.freeze(Object.keys(DP_STRATEGIES));
