import type { EngineInput } from '../utils/graphModel';
// @ts-check

// ── Depth-first search ──────────────────────────────────────────────────────
// Recursive traversal that also classifies every edge it examines as a tree,
// back, forward or cross edge (discovery/finish timestamps), which the old DFS
// visualizer drew but its class-based registry entry did not.

import { adjacency, makeStep, resolveStart, sortedNeighbours } from './steps';

/** @typedef {import('../utils/graphModel').EngineInput} EngineInput */
/** @typedef {import('./steps').GraphStep} GraphStep */
/** @typedef {'tree' | 'back' | 'forward' | 'cross'} EdgeType */

/**
 * @param {EngineInput} input
 * @param {{ start?: number }} [options]
 * @returns {GraphStep[]}
 */
export function dfs(input: EngineInput, options: { nodes?: number[]; edges?: Array<[number, number, number]>; start?: number; [key: string]: unknown } = {}) {
  const graph = adjacency(input);
  const start = resolveStart(input, options.start);

  /** @type {GraphStep[]} */
  const steps = [];
  /** @type {Set<number>} */
  const visited = new Set();
  /** @type {number[]} */
  const stack: number[] = [];
  /** @type {number[]} */
  const order: number[] = [];
  /** @type {Map<number, number>} */
  const discovery = new Map();
  /** @type {Map<number, number>} */
  const finish = new Map();
  /** @type {Record<string, EdgeType>} */
  const edgeTypes: { nodes?: number[]; edges?: Array<[number, number, number]>; start?: number; [key: string]: unknown } = {};
  let time = 0;

  /**
   * @param {number} from
   * @param {number} to
   * @returns {EdgeType}
   */
  function classify(from: number, to: number) {
    if (!visited.has(to)) return 'tree';
    if (!finish.has(to)) return 'back';
    if ((discovery.get(from) ?? 0) < (discovery.get(to) ?? 0)) return 'forward';
    return 'cross';
  }

  /**
   * @param {number} node
   */
  function walk(node: number) {
    visited.add(node);
    discovery.set(node, (time += 1));
    stack.push(node);
    order.push(node);

    steps.push(makeStep(input, {
      visited: [...visited],
      stack: [...stack],
      current: node,
      order: [...order],
      edgeTypes: { ...edgeTypes },
    }, {
      msg: `Visit ${node}, visited: [${[...visited].join(', ')}]`,
      msgKey: 'steps:graphs.dfs.visit',
      msgParams: { node, visited: [...visited].join(', ') },
      codeLine: 3,
    }));

    for (const { to } of sortedNeighbours(graph.get(node))) {
      const type = classify(node, to);
      edgeTypes[`${node}-${to}`] = type;

      if (type !== 'tree') {
        steps.push(makeStep(input, {
          visited: [...visited],
          stack: [...stack],
          current: to,
          order: [...order],
          edgeTypes: { ...edgeTypes },
        }, {
          msg: `${to} already reached from ${node} via a ${type} edge`,
          msgKey: 'steps:graphs.dfs.edge',
          msgParams: { node, nb: to, type },
          codeLine: 5,
        }));
        continue;
      }

      steps.push(makeStep(input, {
        visited: [...visited],
        stack: [...stack],
        current: to,
        order: [...order],
        edgeTypes: { ...edgeTypes },
      }, {
        msg: `Explore ${to} from ${node} via a tree edge`,
        msgKey: 'steps:graphs.dfs.discover',
        msgParams: { node, nb: to },
        codeLine: 5,
      }));

      walk(to);
    }

    stack.pop();
    finish.set(node, (time += 1));
    steps.push(makeStep(input, {
      visited: [...visited],
      stack: [...stack],
      current: node,
      order: [...order],
      edgeTypes: { ...edgeTypes },
      finished: [...finish.keys()],
    }, {
      msg: `Backtrack from ${node}; finish time ${finish.get(node)}`,
      msgKey: 'steps:graphs.dfs.backtrack',
      msgParams: { node, time: finish.get(node) ?? 0 },
      codeLine: 5,
    }));
  }

  steps.push(makeStep(input, { visited: [], stack: [start], current: start, order: [], edgeTypes: {} }, {
    msg: `Start DFS from node ${start}`,
    msgKey: 'steps:graphs.dfs.start',
    msgParams: { start },
    codeLine: 1,
  }));

  walk(start);

  steps.push(makeStep(input, {
    visited: [...visited],
    stack: [],
    current: null,
    order: [...order],
    edgeTypes: { ...edgeTypes },
    finished: [...finish.keys()],
  }, {
    msg: `DFS complete: ${order.join(' → ')}`,
    msgKey: 'steps:graphs.dfs.done',
    msgParams: { order: order.join(' → ') },
  }));

  return steps;
}

export default dfs;
