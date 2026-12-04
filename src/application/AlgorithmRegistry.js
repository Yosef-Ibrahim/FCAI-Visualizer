import { BubbleSort, SelectionSort, InsertionSort, MergeSort, QuickSort, HeapSort, CountingSort, RadixSort } from './algorithms/sorting';
import { LinearSearch, BinarySearch, JumpSearch } from './algorithms/searching';
import { treeAlgorithms } from '../features/trees/registryAdapter.js';
import { graphAlgorithms } from '../features/graphs/registryAdapter.js';
import { dataStructureAlgorithms } from '../features/data-structures/registryAdapter.js';
import { schedulingAlgorithms } from '../features/scheduling/registryAdapter.js';
import { FibonacciDP, Knapsack01, LCS, CoinChangeDP } from './algorithms/dp';
import { ActivitySelection, FractionalKnapsack, GreedyCoinChange } from './algorithms/greedy';

const _registry = new Map();

function register(algorithm) {
  _registry.set(algorithm.id, algorithm);
}

[BubbleSort, SelectionSort, InsertionSort, MergeSort, QuickSort, HeapSort, CountingSort, RadixSort,
 LinearSearch, BinarySearch, JumpSearch,
 FibonacciDP, Knapsack01, LCS, CoinChangeDP,
 ActivitySelection, FractionalKnapsack, GreedyCoinChange,
].forEach(Algo => register(new Algo()));

// Data structures, graphs and schedulers are plain functional engines now.
dataStructureAlgorithms.forEach(register);
treeAlgorithms.forEach(register);
graphAlgorithms.forEach(register);
schedulingAlgorithms.forEach(register);

export function getAlgorithm(id) {
  const algo = _registry.get(id);
  if (!algo) throw new Error(`Algorithm "${id}" not found in registry`);
  return algo;
}

export function getAllAlgorithms() {
  return [..._registry.values()];
}

export function getAlgorithmsByCategory(category) {
  return [..._registry.values()].filter(a => a.category === category);
}

export function getAlgorithmIds() {
  return [..._registry.keys()];
}
