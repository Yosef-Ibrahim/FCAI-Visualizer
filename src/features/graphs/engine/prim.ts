import type { EngineInput } from '../utils/graphModel';
// @ts-check

// ── Prim's minimum spanning tree ────────────────────────────────────────────
// Grows the tree from a start node by always adding the cheapest edge that
// leaves the visited set.

import { totalWeight } from '../utils/graphModel';
import { adjacency, makeStep, resolveStart } from './steps';

/** @typedef {import('../utils/graphModel').EngineInput} EngineInput */
/** @typedef {import('./steps').GraphStep} GraphStep */
/** @typedef {{ from: number, to: number, weight: number }} TreeEdge */

/**
 * @param {EngineInput} input
 * @param {{ start?: number }} [options]
 * @returns {GraphStep[]}
 */
export function prim(input: EngineInput, options: { nodes?: number[]; edges?: Array<[number, number, number]>; start?: number; [key: string]: unknown } = {}) {
  const graph = adjacency(input);
  const start = resolveStart(input, options.start);
  /** @type {GraphStep[]} */
  const steps = [];
  const visited = new Set([start]);
  /** @type {TreeEdge[]} */
  const mstEdges: Array<{ from: number; to: number; weight: number }> = [];

  /** @returns {Record<string, unknown>} */
  const state = () => ({
    visited: [...visited],
    current: null,
    mstEdges: mstEdges.map((edge) => ({ ...edge })),
    mstNodes: [...visited],
    totalWeight: totalWeight(mstEdges),
  });

  steps.push(makeStep(input, { ...state(), visited: [], mstNodes: [] }, {
    msg: `Start Prim's MST from node ${start}`,
    msgKey: 'steps:graphs.prim.start',
    msgParams: { start },
    codeLine: 0,
  }));

  while (visited.size < input.nodes.length) {
    /** @type {TreeEdge | null} */
    let best: { from: number; to: number; weight: number } | null = null;
    let bestWeight = Infinity;

    for (const node of [...visited].sort((a, b) => a - b)) {
      for (const { to, weight } of (graph.get(node) as Array<{ to: number; weight: number }> | undefined) ?? []) {
        if (visited.has(to) || weight >= bestWeight) continue;
        bestWeight = weight;
        best = { from: node, to, weight };
      }
    }

    if (!best) break;

    mstEdges.push(best);
    visited.add(best.to);

    steps.push(makeStep(input, { ...state(), current: best.to }, {
      msg: `Add edge ${best.from}—${best.to} (weight: ${best.weight})`,
      msgKey: 'steps:graphs.prim.add',
      msgParams: { from: best.from, to: best.to, w: best.weight },
      codeLine: 1,
    }));
  }

  steps.push(makeStep(input, { ...state(), current: null }, {
    msg: `MST complete: ${mstEdges.map((edge) => `${edge.from}—${edge.to}`).join(', ')}`,
    msgKey: 'steps:graphs.prim.done',
    msgParams: { list: mstEdges.map((edge) => `${edge.from}—${edge.to}`).join(', ') },
  }));

  return steps;
}

export default prim;
