import type { EngineInput } from '../utils/graphModel';
// @ts-check

// ── Graph engine surface ────────────────────────────────────────────────────
// A strategy map in the style of `application/algorithms/searching/strategies`:
// every entry is `(input, options) => Step[]`, no classes.

import { bfs } from './bfs';
import { dfs } from './dfs';
import { dijkstra } from './dijkstra';
import { kruskal } from './kruskal';
import { prim } from './prim';

/** @typedef {import('../utils/graphModel').EngineInput} EngineInput */
/** @typedef {import('./steps').GraphStep} GraphStep */
/** @typedef {(input: EngineInput, options?: { start?: number }) => GraphStep[]} GraphStrategyFn */

/** Every graph algorithm id the app knows about. */
export const GRAPH_ALGO_IDS = Object.freeze(['bfs', 'dfs', 'dijkstra', 'prim', 'kruskal']);

/** Algorithms with a dedicated visualizer page (the MST pair is registry-only). */
export const GRAPH_VISUALIZER_ALGOS = Object.freeze(['bfs', 'dfs', 'dijkstra']);

/**
 * Strategy lookup map linking graph ids to pure step-generator functions.
 *
 * @type {Record<string, GraphStrategyFn>}
 */
export const GRAPH_STRATEGIES = Object.freeze({
  bfs,
  dfs,
  dijkstra,
  prim,
  kruskal,
});

/**
 * @param {string} key
 * @returns {key is keyof typeof GRAPH_STRATEGIES}
 */
export function isGraphStrategy(key: string) {
  return Object.prototype.hasOwnProperty.call(GRAPH_STRATEGIES, key);
}

/**
 * Resolves a graph strategy, falling back to BFS.
 *
 * @param {string} key
 * @returns {GraphStrategyFn}
 */
export function getGraphStrategy(key: string) {
  return isGraphStrategy(key) ? (GRAPH_STRATEGIES as Record<string, typeof GRAPH_STRATEGIES.bfs>)[key] : GRAPH_STRATEGIES.bfs;
}

/**
 * Runs one graph algorithm over a prepared input.
 *
 * @param {string} key
 * @param {EngineInput} input
 * @param {{ start?: number }} [options]
 * @returns {GraphStep[]}
 */
export function runGraphAlgorithm(key: string, input: EngineInput, options = {}) {
  return getGraphStrategy(key)(input, options);
}

export { bfs, dfs, dijkstra, kruskal, prim };
export { adjacency, makeStep, resolveStart } from './steps';
