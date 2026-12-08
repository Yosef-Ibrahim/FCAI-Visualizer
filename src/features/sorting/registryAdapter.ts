// @ts-check

// Plain registry entries for the eight sorting algorithms. Every field comes
// from `data/algorithmData`; the trace comes from the pure generators in
// `engine/`. No classes, mirroring data-structures / graphs / trees.

import { algoNames, codeSnippets, complexity, explanations } from '../../data/algorithmData';
import type {
  AlgorithmComplexity,
  AlgorithmExplanation,
  CodeSnippets,
} from '../../data/algorithmTypes';
import { SORTING_STRATEGIES } from './engine/index';
import type { SortingStep, SortingStrategyKey } from './engine/index';

const DEFAULT_SIZE = 20;
const MIN_VALUE = 10;
const MAX_VALUE = 99;

export interface SortingAlgorithmEntry {
  id: SortingStrategyKey;
  name: string;
  category: 'sorting';
  complexity: AlgorithmComplexity;
  codeSnippets: CodeSnippets;
  explanation: AlgorithmExplanation;
  getDefaultInput(size?: number): number[];
  generateSteps(input?: readonly number[]): SortingStep[];
}

/** Random ascending-range array, matching the previous default input. */
export function randomSortingArray(size = DEFAULT_SIZE): number[] {
  return Array.from(
    { length: size },
    () => Math.floor(Math.random() * (MAX_VALUE - MIN_VALUE + 1)) + MIN_VALUE,
  );
}

function createSortingAlgorithm(id: SortingStrategyKey): SortingAlgorithmEntry {
  return {
    id,
    name: algoNames[id],
    category: 'sorting',
    complexity: complexity[id] as AlgorithmComplexity,
    codeSnippets: codeSnippets[id] as unknown as CodeSnippets,
    explanation: explanations[id] as unknown as AlgorithmExplanation,
    getDefaultInput: (size = DEFAULT_SIZE) => randomSortingArray(size),
    generateSteps: (input) => SORTING_STRATEGIES[id](input ?? randomSortingArray()),
  };
}

export const sortingAlgorithms: readonly SortingAlgorithmEntry[] = Object.freeze([
  createSortingAlgorithm('bubble'),
  createSortingAlgorithm('selection'),
  createSortingAlgorithm('insertion'),
  createSortingAlgorithm('merge'),
  createSortingAlgorithm('quick'),
  createSortingAlgorithm('heap'),
  createSortingAlgorithm('counting'),
  createSortingAlgorithm('radix'),
]);
