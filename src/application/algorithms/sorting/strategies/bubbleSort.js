// @ts-check

/**
 * @typedef {Object} SortingStep
 * @property {number[]} [arr] Current array snapshot for bar/cell rendering.
 * @property {number[]} [array] Alias for primary array state at the current frame.
 * @property {number[] | null} [compare] Indices currently being compared.
 * @property {number[]} [comparing] Alias for indices currently being compared.
 * @property {number[] | null} [swap] Indices currently being swapped.
 * @property {number[]} [swapping] Alias for indices currently being swapped.
 * @property {number[] | null} [sorted] Indices known to be in final sorted position.
 * @property {number[] | null} [current] Active pointer/key/heapify indices.
 * @property {number[] | null} [found] Highlighted/found indices.
 * @property {number} [activeIndex] Current element index being read or placed.
 * @property {string} [phaseDescription] Human-readable status of the current step.
 * @property {number[]} [countArray] (Counting Sort) Frequency/cumulative count array indexed by value.
 * @property {number} [activeCountIndex] (Counting Sort) Active bucket index in countArray.
 * @property {number[]} [compareCountIndices] (Counting Sort) Adjacent indices (i-1, i) during prefix sum.
 * @property {Array<number | null>} [outputArray] (Counting Sort) Output array populated right-to-left.
 * @property {number} [activeOutputIndex] (Counting Sort) Active output index being placed.
 * @property {number} [digitPlace] (Radix Sort) Current place value divisor (1, 10, 100, ...).
 * @property {number} [activeBucket] (Radix Sort) Bucket index (0-9) receiving or releasing an element.
 * @property {number} [pivotIdx] Active pivot index (Quick Sort).
 * @property {number | null} [pivotVal] Active pivot value (Quick Sort).
 * @property {number} [leftPtr] Left scan pointer (Quick Sort).
 * @property {number} [rightPtr] Right scan pointer (Quick Sort).
 * @property {string} [phase] Current algorithm phase.
 * @property {boolean} [mergeTree] Whether this step carries Merge Sort tree rows.
 * @property {boolean} [quickPartition] Whether this step carries Quick Sort partition rows.
 * @property {boolean} [multiArray] Whether this step carries Counting Sort arrays.
 * @property {boolean} [radixStep] Whether this step carries Radix Sort buckets.
 * @property {Array<Record<string, any>>} [rows] Subarray rows for Merge/Quick Sort.
 * @property {number} [compareL] Left comparison index in Merge Sort.
 * @property {number} [compareR] Right comparison index in Merge Sort.
 * @property {number} [placedParentIdx] Placed target index in Merge Sort.
 * @property {number} [placedSourceIdx] Source index in Merge Sort.
 * @property {number} [activeId] Active row id in Merge Sort.
 * @property {number} [lo] Subarray lower bound in Quick Sort.
 * @property {number} [hi] Subarray upper bound in Quick Sort.
 * @property {number[]} [origArr] Original input array in Counting Sort.
 * @property {number[]} [countArr] Frequency count array in Counting Sort.
 * @property {Array<number | null>} [outputArr] Output array in Counting Sort.
 * @property {number} [activeOrig] Active original index in Counting Sort.
 * @property {number} [activeCount] Active count index in Counting Sort.
 * @property {number} [activeOutput] Active output index in Counting Sort.
 * @property {Array<number[]> | null} [buckets] Digit buckets (0-9) in Radix Sort.
 * @property {number[]} [comp] Active extracted index in Radix Sort.
 * @property {string} [label] Legacy label in Radix Sort.
 * @property {HeapStepMeta} [heap] (Heap Sort) Structured heap partition & node telemetry.
 * @property {number} [heapSize] (Heap Sort) Number of elements currently in the active heap.
 * @property {number | null} [parentIndex] (Heap Sort) Current parent node index during heapify.
 * @property {number[]} [childrenIndices] (Heap Sort) Active child indices (2i+1, 2i+2) being compared.
 * @property {string} [msg] Human-readable narration string.
 * @property {string} [msgKey] i18n translation key for step narration.
 * @property {Record<string, string | number>} [msgParams] i18n interpolation parameters.
 * @property {number} [codeLine] Legacy 0-based active code line index.
 * @property {Record<string, number> | null} [codeLines] Language-keyed 0-based active code line indices.
 */

/**
 * @typedef {Object} HeapStepMeta
 * @property {number} heapSize Number of elements currently in the active heap.
 * @property {number | null} parentIndex Current parent node index during heapify.
 * @property {number[]} childrenIndices Active child indices (2i+1, 2i+2) being compared.
 * @property {'build-heap' | 'heapify' | 'extract-max' | 'complete'} phase Current Heap Sort phase.
 */

/**
 * Pure Bubble Sort strategy.
 * Generates immutable playback frames without mutating the caller's array.
 *
 * @param {readonly number[]} input
 * @returns {SortingStep[]}
 */
export function bubbleSortStrategy(input) {
  const a = [...input];
  /** @type {SortingStep[]} */
  const steps = [];
  const n = a.length;

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      steps.push({
        arr: [...a],
        compare: [j, j + 1],
        swap: null,
        sorted: Array.from({ length: i }, (_, k) => n - 1 - k),
        msg: `Comparing a[${j}]=${a[j]} and a[${j + 1}]=${a[j + 1]}`,
        msgKey: 'steps:sorting.bubble.compare',
        msgParams: { j, a: a[j], jj: j + 1, ajj: a[j + 1] },
        codeLine: 4,
        codeLines: { js: 4, python: 4, cpp: 3, java: 4, csharp: 4 },
      });

      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        steps.push({
          arr: [...a],
          compare: null,
          swap: [j, j + 1],
          sorted: Array.from({ length: i }, (_, k) => n - 1 - k),
          msg: `Swapping ${a[j + 1]} and ${a[j]} (left > right)`,
          msgKey: 'steps:sorting.bubble.swap',
          msgParams: { x: a[j + 1], y: a[j] },
          codeLine: 5,
          codeLines: { js: 5, python: 5, cpp: 4, java: 5, csharp: 5 },
        });
      }
    }
  }

  steps.push({
    arr: [...a],
    compare: null,
    swap: null,
    sorted: Array.from({ length: n }, (_, k) => k),
    msg: 'Array sorted!',
    msgKey: 'steps:sorting.done',
    codeLine: -1,
  });

  return steps;
}
