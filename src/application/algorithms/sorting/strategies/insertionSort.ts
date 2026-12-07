import type { SortingStep } from './bubbleSort';

/** @typedef {import('./bubbleSort.js').SortingStep} SortingStep */

/**
 * Pure Insertion Sort strategy.
 * Generates immutable playback frames without mutating the caller's array.
 *
 * @param {readonly number[]} input
 * @returns {SortingStep[]}
 */
export function insertionSortStrategy(input: readonly number[]): SortingStep[] {
  const a = [...input];
  const steps: SortingStep[] = [];
  const n = a.length;

  for (let i = 1; i < n; i++) {
    let j = i;
    steps.push({
      arr: [...a],
      current: [j],
      sorted: Array.from({ length: i }, (_, k) => k),
      msg: `Pick a[${j}] = ${a[j]} as the key`,
      msgKey: 'steps:sorting.insertion.pick',
      msgParams: { j, a: a[j] },
      codeLine: 2,
      codeLines: { js: 2, python: 2, cpp: 2, java: 2, csharp: 2 },
    });

    while (j > 0 && a[j] < a[j - 1]) {
      steps.push({
        arr: [...a],
        compare: [j, j - 1],
        sorted: Array.from({ length: i }, (_, k) => k),
        msg: `Compare a[${j}] = ${a[j]} and a[${j - 1}] = ${a[j - 1]}`,
        msgKey: 'steps:sorting.insertion.compare',
        msgParams: { j, a: a[j], j2: j - 1, a2: a[j - 1] },
        codeLine: 3,
        codeLines: { js: 3, python: 3, cpp: 3, java: 3, csharp: 3 },
      });

      [a[j], a[j - 1]] = [a[j - 1], a[j]];
      steps.push({
        arr: [...a],
        swap: [j, j - 1],
        sorted: Array.from({ length: i }, (_, k) => k),
        msg: `Swap: move ${a[j]} left to index ${j - 1}`,
        msgKey: 'steps:sorting.insertion.swap',
        msgParams: { x: a[j], to: j - 1 },
        codeLine: 4,
        codeLines: { js: 4, python: 4, cpp: 4, java: 4, csharp: 4 },
      });
      j--;
    }

    steps.push({
      arr: [...a],
      sorted: Array.from({ length: i + 1 }, (_, k) => k),
      msg: `Key ${a[j]} placed → first ${i + 1} elements sorted`,
      msgKey: 'steps:sorting.insertion.place',
      msgParams: { key: a[j], count: i + 1 },
      codeLine: -1,
    });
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
