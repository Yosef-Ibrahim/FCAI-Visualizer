// @ts-check

import { bubbleSortStrategy } from './bubbleSort';
import { selectionSortStrategy } from './selectionSort';
import { insertionSortStrategy } from './insertionSort';
import { mergeSortStrategy } from './mergeSort';
import { quickSortStrategy } from './quickSort';
import { heapSortStrategy } from './heapSort';
import { countingSortStrategy } from './countingSort';
import { radixSortStrategy } from './radixSort';

/** @typedef {import('./bubbleSort.js').SortingStep} SortingStep */

/**
 * @typedef {(input: readonly number[]) => SortingStep[]} SortingStrategyFn
 */

/**
 * @typedef {'bubble' | 'selection' | 'insertion' | 'merge' | 'quick' | 'heap' | 'counting' | 'radix'} SortingStrategyKey
 */

/**
 * Strategy lookup map linking sorting strategy keys to pure step-generator functions.
 *
 * @type {Record<SortingStrategyKey, SortingStrategyFn>}
 */
export const SORTING_STRATEGIES = Object.freeze({
  bubble: bubbleSortStrategy,
  selection: selectionSortStrategy,
  insertion: insertionSortStrategy,
  merge: mergeSortStrategy,
  quick: quickSortStrategy,
  heap: heapSortStrategy,
  counting: countingSortStrategy,
  radix: radixSortStrategy,
});

export {
  bubbleSortStrategy,
  selectionSortStrategy,
  insertionSortStrategy,
  mergeSortStrategy,
  quickSortStrategy,
  heapSortStrategy,
  countingSortStrategy,
  radixSortStrategy,
};

export type { SortingStep, HeapStepMeta } from './bubbleSort';
export type SortingStrategyKey = keyof typeof SORTING_STRATEGIES;
