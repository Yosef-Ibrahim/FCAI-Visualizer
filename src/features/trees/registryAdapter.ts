// ── Registry adapters ───────────────────────────────────────────────────────
// `AlgorithmRegistry` and `Compare` expect plain objects. The tree engines are
// functional, so these adapters project them into that contract without any
// class being instantiated.

import { algoNames, codeSnippets, complexity, explanations } from '../../data/algorithmData';
import { buildInsertSteps } from './engine/index';
import type { CompareTreeStep, DescribeInsertStep } from './engine/index';
import { buildHeapSteps } from './engine/heap';
import type { HeapBuildStep } from './engine/heap';

export type TreeAlgorithmId = 'bst' | 'avl' | 'heap-tree';

const DEFAULT_INPUT = Object.freeze([30, 20, 40, 10, 25, 35, 50]);

const ALGO_NAMES = algoNames as Record<string, string | undefined>;
const COMPLEXITY = complexity as Record<string, unknown>;
const CODE_SNIPPETS = codeSnippets as Record<string, Record<string, unknown> | undefined>;
const EXPLANATIONS = explanations as Record<string, unknown>;

function insertDescription(type: 'bst' | 'avl'): DescribeInsertStep {
  return (value, height, count) => ({
    msg: type === 'avl'
      ? `Insert ${value}: AVL rebalances when needed, height ${height} with ${count} node${count === 1 ? '' : 's'}.`
      : `Insert ${value}: plain BST keeps the insertion order, height ${height} with ${count} node${count === 1 ? '' : 's'}.`,
    msgKey: type === 'avl' ? 'steps:tree.insertAvl' : 'steps:tree.insertBst',
    msgParams: { v: value, height, count },
  });
}

export interface TreeAlgorithmEntry {
  id: string;
  name: string;
  category: 'trees';
  complexity: unknown;
  codeSnippets: Record<string, unknown>;
  explanation: unknown;
  getDefaultInput: () => number[];
  generateSteps: (input?: number[] | null) => Array<HeapBuildStep | CompareTreeStep>;
}

export function createTreeAlgorithm(id: TreeAlgorithmId): TreeAlgorithmEntry {
  return {
    id,
    name: ALGO_NAMES[id] ?? id,
    category: 'trees',
    complexity: COMPLEXITY[id],
    codeSnippets: CODE_SNIPPETS[id] ?? {},
    explanation: EXPLANATIONS[id] ?? null,

    getDefaultInput: () => [...DEFAULT_INPUT],

    generateSteps(input?: number[] | null) {
      const values = Array.isArray(input) && input.length ? [...input] : [...DEFAULT_INPUT];
      if (id === 'heap-tree') return buildHeapSteps(values);
      return buildInsertSteps(id, values, insertDescription(id));
    },
  };
}

/** The three registry entries previously supplied by the class hierarchy. */
export const treeAlgorithms: readonly TreeAlgorithmEntry[] = Object.freeze(
  (['bst', 'avl', 'heap-tree'] as const).map(createTreeAlgorithm),
);
