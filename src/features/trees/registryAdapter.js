// @ts-check

// ── Registry adapters ───────────────────────────────────────────────────────
// `AlgorithmRegistry` and `Compare` expect plain objects. The tree engines are
// functional, so these adapters project them into that contract without any
// class being instantiated.

import { algoNames, codeSnippets, complexity, explanations } from '../../data/algorithmData.js';
import { buildInsertSteps } from './engine/index.js';
import { buildHeapSteps } from './engine/heap.js';

const DEFAULT_INPUT = Object.freeze([30, 20, 40, 10, 25, 35, 50]);

function insertDescription(type) {
  return (value, height, count) => ({
    msg: type === 'avl'
      ? `Insert ${value}: AVL rebalances when needed, height ${height} with ${count} node${count === 1 ? '' : 's'}.`
      : `Insert ${value}: plain BST keeps the insertion order, height ${height} with ${count} node${count === 1 ? '' : 's'}.`,
    msgKey: type === 'avl' ? 'steps:tree.insertAvl' : 'steps:tree.insertBst',
    msgParams: { v: value, height, count },
  });
}

/**
 * @param {string} id
 */
export function createTreeAlgorithm(id) {
  return {
    id,
    name: algoNames[id] ?? id,
    category: 'trees',
    complexity: complexity[id],
    codeSnippets: codeSnippets[id] ?? {},
    explanation: explanations[id] ?? null,

    getDefaultInput: () => [...DEFAULT_INPUT],

    generateSteps(input) {
      const values = Array.isArray(input) && input.length ? [...input] : [...DEFAULT_INPUT];
      if (id === 'heap-tree') return buildHeapSteps(values);
      return buildInsertSteps(id, values, insertDescription(id));
    },
  };
}

/** The three registry entries previously supplied by the class hierarchy. */
export const treeAlgorithms = Object.freeze(
  ['bst', 'avl', 'heap-tree'].map(createTreeAlgorithm),
);
