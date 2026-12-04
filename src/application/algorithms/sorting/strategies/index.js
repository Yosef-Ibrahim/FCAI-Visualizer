// @ts-check

import { bubbleSortStrategy } from './bubbleSort.js';
import { selectionSortStrategy } from './selectionSort.js';
import { insertionSortStrategy } from './insertionSort.js';
import { mergeSortStrategy } from './mergeSort.js';
import { quickSortStrategy } from './quickSort.js';
import { heapSortStrategy } from './heapSort.js';
import { countingSortStrategy } from './countingSort.js';
import { radixSortStrategy } from './radixSort.js';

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
