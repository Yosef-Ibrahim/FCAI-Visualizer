import type { EngineInput } from '../utils/graphModel';
// @ts-check

// ── Dijkstra's shortest paths ───────────────────────────────────────────────
// Greedy relaxation from one source over non-negative weights. Unreachable
// nodes keep Infinity and the closing step says so instead of inventing a path.

import { adjacency, displayDistance, makeStep, resolveStart, sortedNeighbours } from './steps';

/** @typedef {import('../utils/graphModel').EngineInput} EngineInput */
/** @typedef {import('./steps').GraphStep} GraphStep */

/**
 * @param {EngineInput} input
 * @param {{ start?: number }} [options]
 * @returns {GraphStep[]}
 */
export function dijkstra(input: EngineInput, options: { nodes?: number[]; edges?: Array<[number, number, number]>; start?: number; [key: string]: unknown } = {}) {
  const graph = adjacency(input);
  const start = resolveStart(input, options.start);
  const nodes = [...input.nodes];
  const last = nodes[nodes.length - 1] ?? start;

  /** @type {GraphStep[]} */
  const steps = [];
  /** @type {Map<number, number>} */
  const dist = new Map(nodes.map((node) => [node, Infinity]));
  /** @type {Map<number, number | null>} */
  const prev = new Map<number, number | null>(nodes.map((node) => [node, null]));
  const visited = new Set();
  dist.set(start, 0);

  /** @returns {Record<string, number>} */
  const distances = () => Object.fromEntries(dist);

  steps.push(makeStep(input, {
    visited: [],
    current: start,
    distances: distances(),
    source: start,
  }, {
    msg: `Initialize distances: ${start} = 0, all others = ∞`,
    msgKey: 'steps:graphs.dijkstra.init',
    msgParams: { start },
    codeLine: 3,
  }));

  while (visited.size < nodes.length) {
    /** @type {number | null} */
    let u = null;
    let minDist = Infinity;
    for (const node of nodes) {
      if (visited.has(node)) continue;
      const candidate = dist.get(node) ?? Infinity;
      if (candidate < minDist) {
        minDist = candidate;
        u = node;
      }
    }
    if (u === null || minDist === Infinity) break;

    visited.add(u);

    steps.push(makeStep(input, {
      visited: [...visited],
      current: u,
      distances: distances(),
      source: start,
    }, {
      msg: `Select ${u} (dist = ${displayDistance(minDist)}), mark visited`,
      msgKey: 'steps:graphs.dijkstra.select',
      msgParams: { node: u, dist: displayDistance(minDist) },
      codeLine: 9,
    }));

    for (const { to, weight } of sortedNeighbours(graph.get(u))) {
      if (visited.has(to)) continue;
      const next = (dist.get(u) ?? Infinity) + weight;
      if (next >= (dist.get(to) ?? Infinity)) continue;
      dist.set(to, next);
      prev.set(to, u);
      steps.push(makeStep(input, {
        visited: [...visited],
        current: to,
        distances: distances(),
        source: start,
        relaxedFrom: u,
      }, {
        msg: `Update ${to}: dist = ${displayDistance(dist.get(u) ?? 0)} + ${weight} = ${next}`,
        msgKey: 'steps:graphs.dijkstra.update',
        msgParams: { node: to, du: displayDistance(dist.get(u) ?? 0), w: weight, dv: next },
        codeLine: 12,
      }));
    }
  }

  const cost = dist.get(last) ?? Infinity;
  if (Number.isFinite(cost)) {
    /** @type {number[]} */
    const path = [];
    for (let at: number | null = last; at !== null; at = prev.get(at) ?? null) {
      path.push(at);
    }
    path.reverse();
    steps.push(makeStep(input, {
      visited: [...visited],
      current: null,
      distances: distances(),
      source: start,
      destination: last,
      path,
      pathCost: cost,
    }, {
      msg: `Shortest path from ${start} to ${last}: ${path.join(' → ')} (cost: ${cost})`,
      msgKey: 'steps:graphs.dijkstra.path',
      msgParams: { start, dest: last, path: path.join(' → '), cost },
    }));
  } else {
    steps.push(makeStep(input, {
      visited: [...visited],
      current: null,
      distances: distances(),
      source: start,
      destination: last,
      path: [],
      pathCost: Infinity,
    }, {
      msg: `${last} is unreachable from ${start}`,
      msgKey: 'steps:graphs.dijkstra.unreachable',
      msgParams: { start, dest: last },
    }));
  }

  return steps;
}

export default dijkstra;
