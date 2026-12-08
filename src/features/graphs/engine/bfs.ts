import type { EngineInput } from '../utils/graphModel';
// @ts-check

// ── Breadth-first search ────────────────────────────────────────────────────
// Pure step generator: queue-driven traversal from a start node.

import { adjacency, makeStep, resolveStart, sortedNeighbours } from './steps';

/** @typedef {import('../utils/graphModel').EngineInput} EngineInput */
/** @typedef {import('./steps').GraphStep} GraphStep */

/**
 * @param {EngineInput} input
 * @param {{ start?: number }} [options]
 * @returns {GraphStep[]}
 */
export function bfs(input: EngineInput, options: { nodes?: number[]; edges?: Array<[number, number, number]>; start?: number; [key: string]: unknown } = {}) {
  const graph = adjacency(input);
  const start = resolveStart(input, options.start);
  /** @type {GraphStep[]} */
  const steps = [];
  const visited = new Set([start]);
  const queue = [start];
  const order: number[] = [];

  steps.push(makeStep(input, { visited: [...visited], queue: [...queue], current: start, order: [...order] }, {
    msg: `Start BFS from node ${start}`,
    msgKey: 'steps:graphs.bfs.start',
    msgParams: { start },
    codeLine: 1,
  }));

  while (queue.length > 0) {
    const node = queue.shift();
    if (node === undefined) break;
    order.push(node);

    steps.push(makeStep(input, {
      visited: [...visited],
      queue: [...queue],
      current: node,
      order: [...order],
    }, {
      msg: `Visit ${node}, queue: [${queue.join(', ')}]`,
      msgKey: 'steps:graphs.bfs.visit',
      msgParams: { node, queue: queue.join(', ') },
      codeLine: 5,
    }));

    for (const { to } of sortedNeighbours(graph.get(node))) {
      if (visited.has(to)) continue;
      visited.add(to);
      queue.push(to);
      steps.push(makeStep(input, {
        visited: [...visited],
        queue: [...queue],
        current: to,
        order: [...order],
        discoveredFrom: node,
      }, {
        msg: `Discovered ${to} from ${node}`,
        msgKey: 'steps:graphs.bfs.discover',
        msgParams: { nb: to, node },
        codeLine: 9,
      }));
    }
  }

  steps.push(makeStep(input, {
    visited: [...visited],
    queue: [],
    order: [...order],
    current: null,
  }, {
    msg: `BFS complete: ${order.join(' → ')}`,
    msgKey: 'steps:graphs.bfs.done',
    msgParams: { order: order.join(' → ') },
  }));

  return steps;
}

export default bfs;
