// @ts-check

import {
  dpGreedyAlgoNames,
  dpGreedyCodeSnippets,
  dpGreedyComplexity,
  dpGreedyExplanations,
} from '../../../../data/algorithmDesignData.js';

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
export function metaFor(id) {
  return {
    name: dpGreedyAlgoNames[id],
    complexity: dpGreedyComplexity[id],
    explanation: dpGreedyExplanations[id],
    codeSnippets: dpGreedyCodeSnippets[id],
  };
}
