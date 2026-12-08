// @ts-check

import {
  dpGreedyAlgoNames,
  dpGreedyCodeSnippets,
  dpGreedyComplexity,
  dpGreedyExplanations,
} from '../../../../data/algorithmDesignData';

/**
 * Builds the read-only presentation metadata for one DP/greedy algorithm id.
 *
 * @param {string} id
 * @returns {{
 *   name: string,
 *   complexity: Record<string, unknown>,
 *   explanation: unknown,
 *   codeSnippets: Record<string, string[]>,
 * }}
 */
export function metaFor(id: string) {
  const key = id as keyof typeof dpGreedyAlgoNames;
  return {
    name: dpGreedyAlgoNames[key],
    complexity: dpGreedyComplexity[key],
    explanation: dpGreedyExplanations[key],
    codeSnippets: dpGreedyCodeSnippets[key],
  };
}
