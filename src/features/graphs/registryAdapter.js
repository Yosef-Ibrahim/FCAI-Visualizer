// @ts-check

// ── Registry adapters ───────────────────────────────────────────────────────
// `AlgorithmRegistry` and `Compare` expect plain objects with metadata and a
// `generateSteps(input)`. These adapters keep that contract while the actual
// traversal logic lives in the functional engines.

import { algoNames, codeSnippets, complexity, explanations } from '../../data/algorithmData.js';
import { getGraphStrategy } from './engine/index.js';

/** Default weighted graph shared by every graph algorithm. */
const DEFAULT_INPUT = Object.freeze({
  nodes: ['A', 'B', 'C', 'D', 'E'],
  edges: [
    ['A', 'B', 4], ['A', 'C', 2], ['B', 'C', 1],
    ['B', 'D', 5], ['C', 'D', 8], ['C', 'E', 10], ['D', 'E', 2],
  ],
  start: 'A',
});

/**
 * Normalises the loose input Compare builds into the engine's input shape.
 *
 * @param {{
 *   nodes?: (string | number)[],
 *   edges?: (string | number)[][],
 *   start?: string | number,
 *   directed?: boolean,
 * } | null | undefined} input
 * @returns {import('./utils/graphModel.js').EngineInput}
 */
export function normalizeGraphInput(input) {
  const nodes = Array.isArray(input?.nodes) && input.nodes.length > 0
    ? [...input.nodes]
    : [...DEFAULT_INPUT.nodes];
  const rawEdges = Array.isArray(input?.edges) ? input.edges : DEFAULT_INPUT.edges;
  const edges = rawEdges
    .filter((edge) => Array.isArray(edge) && edge.length >= 2)
    .map(([from, to, weight]) => /** @type {[string | number, string | number, number]} */ ([
      from,
      to,
      typeof weight === 'number' && Number.isFinite(weight) ? weight : 1,
    ]));

  const requested = input?.start;
  return {
    nodes,
    edges,
    start: requested !== undefined && nodes.includes(requested) ? requested : nodes[0],
    directed: Boolean(input?.directed),
  };
}

/**
 * Builds one plain-object registry algorithm backed by a functional engine.
 *
 * @param {string} id
 * @returns {{
 *   id: string,
 *   name: string,
 *   category: 'graphs',
 *   complexity: Record<string, string>,
 *   codeSnippets: Record<string, string[]>,
 *   explanation: unknown,
 *   getDefaultInput: () => typeof DEFAULT_INPUT,
 *   generateSteps: (input?: ReturnType<typeof normalizeGraphInput>) => import('./engine/steps.js').GraphStep[],
 * }}
 */
export function createGraphAlgorithm(id) {
  return {
    id,
    name: algoNames[id] ?? id,
    category: 'graphs',
    complexity: complexity[id],
    codeSnippets: codeSnippets[id] ?? {},
    explanation: explanations[id] ?? null,

    getDefaultInput: () => ({
      nodes: [...DEFAULT_INPUT.nodes],
      edges: DEFAULT_INPUT.edges.map((edge) => [...edge]),
      start: DEFAULT_INPUT.start,
    }),

    generateSteps(input) {
      return getGraphStrategy(id)(normalizeGraphInput(input));
    },
  };
}

/** The five registry entries previously supplied by the class hierarchy. */
export const graphAlgorithms = Object.freeze(
  ['bfs', 'dfs', 'dijkstra', 'prim', 'kruskal'].map(createGraphAlgorithm),
);
