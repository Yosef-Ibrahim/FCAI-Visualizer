// @ts-check

// Plain registry entries for the three searching algorithms. Every field comes
// from `data/algorithmData`; the trace comes from the pure generators in
// `engine/`. No classes, mirroring data-structures / graphs / trees.

import { algoNames, codeSnippets, complexity, explanations } from '../../data/algorithmData';
import type {
  AlgorithmComplexity,
  AlgorithmExplanation,
  CodeSnippets,
} from '../../data/algorithmTypes';
import { SEARCHING_STRATEGIES } from './engine/index';
import type { SearchingStep, SearchingStrategyKey } from './engine/index';

const DEFAULT_SIZE = 20;
const MIN_VALUE = 10;
const MAX_VALUE = 99;

export interface SearchingInput {
  arr: number[];
  target: number;
}

export interface SearchingAlgorithmEntry {
  id: SearchingStrategyKey;
  name: string;
  category: 'searching';
  complexity: AlgorithmComplexity;
  codeSnippets: CodeSnippets;
  explanation: AlgorithmExplanation;
  getDefaultInput(): SearchingInput;
  generateSteps(input?: Partial<SearchingInput>): SearchingStep[];
}

/** Ascending default array plus a target, matching the previous default input. */
export function defaultSearchingInput(): SearchingInput {
  return {
    arr: Array.from(
      { length: DEFAULT_SIZE },
      () => Math.floor(Math.random() * (MAX_VALUE - MIN_VALUE + 1)) + MIN_VALUE,
    ).sort((a, b) => a - b),
    target: Math.floor(Math.random() * (MAX_VALUE - MIN_VALUE + 1)) + MIN_VALUE,
  };
}

function createSearchingAlgorithm(id: SearchingStrategyKey): SearchingAlgorithmEntry {
  const getDefaultInput = () => defaultSearchingInput();

  return {
    id,
    name: algoNames[id],
    category: 'searching',
    complexity: complexity[id] as AlgorithmComplexity,
    codeSnippets: codeSnippets[id] as unknown as CodeSnippets,
    explanation: explanations[id] as unknown as AlgorithmExplanation,
    getDefaultInput,
    generateSteps: (input) => {
      const { arr, target } = { ...getDefaultInput(), ...input };
      return SEARCHING_STRATEGIES[id]([...arr], target) as unknown as SearchingStep[];
    },
  };
}

export const searchingAlgorithms: readonly SearchingAlgorithmEntry[] = Object.freeze([
  createSearchingAlgorithm('linear-search'),
  createSearchingAlgorithm('binary-search'),
  createSearchingAlgorithm('jump-search'),
]);
