import type { EngineInput } from '../utils/graphModel';
// @ts-check

// ── Kruskal's minimum spanning tree ─────────────────────────────────────────
// Sorts every edge by weight and keeps the ones that join two components,
// using a functional union-find (path compression + union by rank).

import { totalWeight } from '../utils/graphModel';
import { makeStep } from './steps';

/** @typedef {import('../utils/graphModel').EngineInput} EngineInput */
/** @typedef {import('./steps').GraphStep} GraphStep */
/** @typedef {{ from: number, to: number, weight: number }} TreeEdge */

/**
 * @param {number[]} nodes
 * @returns {{ find: (node: number) => number, union: (a: number, b: number) => boolean }}
 */
export function createUnionFind(nodes: number[]) {
  const parent = new Map(nodes.map((node) => [node, node]));
  const rank = new Map<number, number>(nodes.map((node) => [node, 0]));

  /** @param {number} node */
  function find(node: number): number {
    const current = parent.get(node) ?? node;
    if (current === node) return node;
    const root = find(current);
    parent.set(node, root);
    return root;
  }

  /**
   * @param {number} a
   * @param {number} b
   * @returns {boolean} True when the two components were merged.
   */
  function union(a: number, b: number) {
    let rootA = find(a);
    let rootB = find(b);
    if (rootA === rootB) return false;
    if ((rank.get(rootA) ?? 0) < (rank.get(rootB) ?? 0)) {
      const swap = rootA;
      rootA = rootB;
      rootB = swap;
    }
    parent.set(rootB, rootA);
    if (rank.get(rootA) === rank.get(rootB)) {
      rank.set(rootA, (rank.get(rootA) ?? 0) + 1);
    }
    return true;
  }

  return { find, union };
}

/**
 * @param {EngineInput} input
 * @returns {GraphStep[]}
 */
export function kruskal(input: EngineInput) {
  const weighted = input.edges
    .map(([from, to, weight], order) => ({ from, to, weight: weight ?? 1, order }))
    .sort((a, b) => (a.weight - b.weight) || (a.order - b.order));

  const unionFind = createUnionFind(input.nodes);
  /** @type {TreeEdge[]} */
  const mstEdges: Array<{ from: number; to: number; weight: number }> = [];
  /** @type {GraphStep[]} */
  const steps = [];

  /** @returns {Record<string, unknown>} */
  const state = () => ({
    visited: [...new Set(mstEdges.flatMap((edge) => [edge.from, edge.to]))].sort((a, b) => a - b),
    mstEdges: mstEdges.map((edge) => ({ ...edge })),
    mstNodes: [...new Set(mstEdges.flatMap((edge) => [edge.from, edge.to]))].sort((a, b) => a - b),
    totalWeight: totalWeight(mstEdges),
  });

  steps.push(makeStep(input, { ...state(), current: null }, {
    msg: `Start Kruskal's MST — sorted ${weighted.length} edges by weight`,
    msgKey: 'steps:graphs.kruskal.start',
    msgParams: { count: weighted.length },
    codeLine: 0,
  }));

  for (const edge of weighted) {
    if (unionFind.union(edge.from, edge.to)) {
      mstEdges.push({ from: edge.from, to: edge.to, weight: edge.weight });
      steps.push(makeStep(input, { ...state(), current: edge.to }, {
        msg: `Add edge ${edge.from}—${edge.to} (weight: ${edge.weight})`,
        msgKey: 'steps:graphs.kruskal.add',
        msgParams: { from: edge.from, to: edge.to, w: edge.weight },
        codeLine: 1,
      }));
    } else {
      steps.push(makeStep(input, { ...state(), current: null, examined: edge }, {
        msg: `Skip edge ${edge.from}—${edge.to} (would create cycle)`,
        msgKey: 'steps:graphs.kruskal.skip',
        msgParams: { from: edge.from, to: edge.to },
        codeLine: 2,
      }));
    }
  }

  steps.push(makeStep(input, { ...state(), current: null }, {
    msg: `MST complete: ${mstEdges.map((edge) => `${edge.from}—${edge.to}`).join(', ')}`,
    msgKey: 'steps:graphs.kruskal.done',
    msgParams: { list: mstEdges.map((edge) => `${edge.from}—${edge.to}`).join(', ') },
  }));

  return steps;
}

export default kruskal;
