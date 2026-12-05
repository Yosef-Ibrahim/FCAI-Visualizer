// @ts-check

// ── Registry adapters ───────────────────────────────────────────────────────
// `AlgorithmRegistry`, `Compare` and the Step-contract test expect plain
// objects with metadata and `generateSteps(input)`. These adapters keep that
// contract while the algorithm logic lives in the functional strategies.

import { FAMILY_IDS, FAMILY_STRATEGIES } from './engine/index.js';

/**
 * @param {'dp' | 'greedy'} family
 * @param {string} id
 * @returns {{
 *   id: string,
 *   name: string,
 *   category: 'dp' | 'greedy',
 *   complexity: Record<string, unknown>,
 *   codeSnippets: Record<string, string[]>,
 *   explanation: unknown,
 *   getDefaultInput: () => unknown,
 *   generateSteps: (input?: unknown) => import('../../domain/algorithms/Step.js').Step[],
 * }}
 */
export function createAlgorithmDesignAlgorithm(family, id) {
  const strategy = FAMILY_STRATEGIES[family][id];
  return {
    id,
    name: strategy.meta.name,
    category: family,
    complexity: strategy.meta.complexity,
    codeSnippets: strategy.meta.codeSnippets,
    explanation: strategy.meta.explanation,
    getDefaultInput: () => strategy.defaultInput(),
    generateSteps: (input) => strategy.generateSteps(input),
  };
}

/** The seven registry entries previously supplied by the class hierarchy. */
export const algorithmDesignAlgorithms = Object.freeze([
  ...FAMILY_IDS.dp.map((id) => createAlgorithmDesignAlgorithm('dp', id)),
  ...FAMILY_IDS.greedy.map((id) => createAlgorithmDesignAlgorithm('greedy', id)),
]);
