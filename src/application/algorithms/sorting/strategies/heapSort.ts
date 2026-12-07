import type { HeapStepMeta, SortingStep } from './bubbleSort';

/** @typedef {import('./bubbleSort.js').SortingStep} SortingStep */
/** @typedef {import('./bubbleSort.js').HeapStepMeta} HeapStepMeta */

/**
 * Pure Heap Sort strategy.
 * Emits granular frames for initial structure, build-heap, sift-down comparisons,
 * swaps, and max extraction with shrinking `heapSize`.
 *
 * @param {readonly number[]} input
 * @returns {SortingStep[]}
 */
export function heapSortStrategy(input: readonly number[]): SortingStep[] {
  const steps: SortingStep[] = [];
  const a = [...input];
  const n = a.length;

  /**
   * @param {Object} params
   * @param {number} params.heapSize
   * @param {number | null} params.parentIndex
   * @param {number[]} params.childrenIndices
   * @param {HeapStepMeta['phase']} params.phase
   * @param {number[] | null} [params.compare]
   * @param {number[] | null} [params.swap]
   * @param {number[] | null} [params.current]
   * @param {number[]} [params.sorted]
   * @param {string} params.msg
   * @param {string} params.msgKey
   * @param {Record<string, string | number>} [params.msgParams]
   * @param {number} params.codeLine
   */
  function pushFrame({
    heapSize,
    parentIndex,
    childrenIndices,
    phase,
    compare = null,
    swap = null,
    current = null,
    sorted = [],
    msg,
    msgKey,
    msgParams,
    codeLine,
  }: {
    heapSize: number;
    parentIndex: number | null;
    childrenIndices: number[];
    phase: HeapStepMeta['phase'];
    compare?: number[] | null;
    swap?: number[] | null;
    current?: number[] | null;
    sorted?: number[];
    msg: string;
    msgKey: string;
    msgParams?: Record<string, string | number>;
    codeLine: number;
  }) {
    /** @type {HeapStepMeta} */
    const heapMeta = {
      heapSize,
      parentIndex,
      childrenIndices: [...childrenIndices],
      phase,
    };

    steps.push({
      arr: [...a],
      array: [...a],
      compare,
      comparing: compare ?? undefined,
      swap,
      swapping: swap ?? undefined,
      current,
      sorted: [...sorted],
      phase,
      heap: heapMeta,
      heapSize,
      parentIndex,
      childrenIndices: [...childrenIndices],
      msg,
      msgKey,
      msgParams,
      codeLine,
    });
  }

  if (n === 0) {
    pushFrame({
      heapSize: 0,
      parentIndex: null,
      childrenIndices: [],
      phase: 'complete',
      sorted: [],
      msg: 'Array sorted!',
      msgKey: 'steps:sorting.done',
      codeLine: -1,
    });
    return steps;
  }

  // 1. Initial heap structure frame
  pushFrame({
    heapSize: n,
    parentIndex: null,
    childrenIndices: [],
    phase: 'build-heap',
    msg: `Initialize binary heap with ${n} elements.`,
    msgKey: 'steps:sorting.heap.heapify',
    msgParams: { i: 0 },
    codeLine: 2,
  });

  /**
   * @param {number} heapSize
   * @param {number} i
   * @param {HeapStepMeta['phase']} phase
   * @param {number[]} sorted
   */
  function heapify(heapSize: number, i: number, phase: HeapStepMeta['phase'], sorted: number[]) {
    let lg = i;
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    const children = [l < heapSize ? l : -1, r < heapSize ? r : -1].filter((x) => x >= 0);

    pushFrame({
      heapSize,
      parentIndex: i,
      childrenIndices: children,
      phase,
      compare: children,
      current: [i],
      sorted,
      msg: `Heapify at ${i}`,
      msgKey: 'steps:sorting.heap.heapify',
      msgParams: { i },
      codeLine: 8,
    });

    if (l < heapSize && a[l] > a[lg]) lg = l;
    if (r < heapSize && a[r] > a[lg]) lg = r;

    if (lg !== i) {
      [a[i], a[lg]] = [a[lg], a[i]];
      pushFrame({
        heapSize,
        parentIndex: i,
        childrenIndices: [lg],
        phase,
        swap: [i, lg],
        sorted,
        msg: `Swap ${a[lg]} and ${a[i]}`,
        msgKey: 'steps:sorting.heap.swap',
        msgParams: { x: a[lg], y: a[i] },
        codeLine: 13,
      });
      heapify(heapSize, lg, phase, sorted);
    }
  }

  // 2. Build Max-Heap phase
  for (let i = (n / 2 - 1) | 0; i >= 0; i--) {
    heapify(n, i, 'build-heap', []);
  }

  // 3. Extract-Max & Sift-Down phase
  for (let i = n - 1; i > 0; i--) {
    [a[0], a[i]] = [a[i], a[0]];
    const sorted = Array.from({ length: n - i }, (_, k) => n - 1 - k);
    pushFrame({
      heapSize: i,
      parentIndex: 0,
      childrenIndices: [],
      phase: 'extract-max',
      swap: [0, i],
      sorted,
      msg: `Move max ${a[i]} to position ${i}`,
      msgKey: 'steps:sorting.heap.moveMax',
      msgParams: { v: a[i], i },
      codeLine: 4,
    });
    heapify(i, 0, 'heapify', sorted);
  }

  // 4. Final sorted frame
  pushFrame({
    heapSize: 0,
    parentIndex: null,
    childrenIndices: [],
    phase: 'complete',
    sorted: Array.from({ length: n }, (_, k) => k),
    msg: 'Array sorted!',
    msgKey: 'steps:sorting.done',
    codeLine: -1,
  });

  return steps;
}
