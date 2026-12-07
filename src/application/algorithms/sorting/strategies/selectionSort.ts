import type { SortingStep } from './bubbleSort';

/** @typedef {import('./bubbleSort.js').SortingStep} SortingStep */

/**
 * Pure Selection Sort strategy.
 * Generates immutable playback frames without mutating the caller's array.
 *
 * @param {readonly number[]} input
 * @returns {SortingStep[]}
 */
export function selectionSortStrategy(input: readonly number[]): SortingStep[] {
  const a = [...input];
  const steps: SortingStep[] = [];
  const n = a.length;

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      steps.push({
        arr: [...a],
        compare: [minIdx, j],
        current: [i],
        sorted: Array.from({ length: i }, (_, k) => k),
        msg: `Comparing min(a[${minIdx}]=${a[minIdx]}) with a[${j}]=${a[j]}`,
        msgKey: 'steps:sorting.selection.compare',
        msgParams: { m: minIdx, mv: a[minIdx], j, a: a[j] },
        codeLine: 4,
        codeLines: { js: 5, python: 5, cpp: 4, java: 5, csharp: 5 },
      });
      if (a[j] < a[minIdx]) {
        minIdx = j;
      }
    }

    if (minIdx !== i) {
      [a[i], a[minIdx]] = [a[minIdx], a[i]];
      steps.push({
        arr: [...a],
        swap: [i, minIdx],
        sorted: Array.from({ length: i }, (_, k) => k),
        msg: `Swapping a[${i}]=${a[i]} to position ${i}`,
        msgKey: 'steps:sorting.selection.swap',
        msgParams: { i, a: a[i] },
        codeLine: 9,
        codeLines: { js: 10, python: 7, cpp: 5, java: 8, csharp: 8 },
      });
    }
  }

  steps.push({
    arr: [...a],
    sorted: Array.from({ length: n }, (_, k) => k),
    msg: 'Array sorted!',
    msgKey: 'steps:sorting.done',
    codeLine: -1,
  });

  return steps;
}
