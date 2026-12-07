import type {
  AlgorithmComplexity,
  AlgorithmExplanation,
  CodeSnippets,
} from '../domain/algorithms/Algorithm';
import type { Step } from '../domain/algorithms/Step';
import { BubbleSort, SelectionSort, InsertionSort, MergeSort, QuickSort, HeapSort, CountingSort, RadixSort } from './algorithms/sorting';
import { LinearSearch, BinarySearch, JumpSearch } from './algorithms/searching';
import { treeAlgorithms } from '../features/trees/registryAdapter';
import { graphAlgorithms } from '../features/graphs/registryAdapter';
import { dataStructureAlgorithms } from '../features/data-structures/registryAdapter';
import { schedulingAlgorithms } from '../features/scheduling/registryAdapter';
import { algorithmDesignAlgorithms } from '../features/algorithm-design/registryAdapter';

export interface RegisteredAlgorithm {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly complexity?: AlgorithmComplexity;
  readonly codeSnippets?: CodeSnippets;
  readonly explanation?: AlgorithmExplanation;
  generateSteps(input?: unknown): Step[] | Record<string, unknown>[];
  getDefaultInput(...args: unknown[]): unknown;
  [key: string]: unknown;
}

const _registry = new Map<string, RegisteredAlgorithm>();

function register(algorithm: RegisteredAlgorithm): void {
  _registry.set(algorithm.id, algorithm);
}

const classAlgorithms = [
  BubbleSort, SelectionSort, InsertionSort, MergeSort, QuickSort, HeapSort, CountingSort, RadixSort,
  LinearSearch, BinarySearch, JumpSearch,
];

classAlgorithms.forEach((Algo) => register(new Algo() as unknown as RegisteredAlgorithm));

// Everything else is a plain functional engine now.
(dataStructureAlgorithms as unknown as RegisteredAlgorithm[]).forEach(register);
(treeAlgorithms as unknown as RegisteredAlgorithm[]).forEach(register);
(graphAlgorithms as unknown as RegisteredAlgorithm[]).forEach(register);
(schedulingAlgorithms as unknown as RegisteredAlgorithm[]).forEach(register);
(algorithmDesignAlgorithms as unknown as RegisteredAlgorithm[]).forEach(register);

export function getAlgorithm(id: string): RegisteredAlgorithm {
  const algo = _registry.get(id);
  if (!algo) throw new Error(`Algorithm "${id}" not found in registry`);
  return algo;
}

export function getAllAlgorithms(): RegisteredAlgorithm[] {
  return [..._registry.values()];
}

export function getAlgorithmsByCategory(category: string): RegisteredAlgorithm[] {
  return [..._registry.values()].filter((a) => a.category === category);
}

export function getAlgorithmIds(): string[] {
  return [..._registry.keys()];
}
