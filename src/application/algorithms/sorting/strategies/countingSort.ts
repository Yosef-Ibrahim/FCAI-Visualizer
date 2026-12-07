import type { SortingStep } from './bubbleSort';

/** @typedef {import('./bubbleSort.js').SortingStep} SortingStep */

/**
 * Pure Counting Sort strategy (3-phase: Frequency -> Prefix Sum -> Stable Output).
 * Generates immutable playback frames tracking input, count, and output arrays.
 *
 * @param {readonly number[]} input
 * @returns {SortingStep[]}
 */
export function countingSortStrategy(input: readonly number[]): SortingStep[] {
  const steps: SortingStep[] = [];
  const orig = [...input];
  const n = orig.length;
  const max = n === 0 ? 0 : Math.max(...orig);
  const count: number[] = new Array<number>(max + 1).fill(0);
  const output: Array<number | null> = new Array<number | null>(n).fill(null);

  /**
   * @param {Object} params
   * @param {string} params.msg
   * @param {string} params.phaseDescription
   * @param {number} params.codeLine
   * @param {number} [params.activeOrig]
   * @param {number} [params.activeCount]
   * @param {number[]} [params.compareCountIndices]
   * @param {number} [params.activeOutput]
   * @param {number[]} [params.sorted]
   * @param {string} params.msgKey
   * @param {Record<string, string | number>} params.msgParams
   */
  function snap({
    msg,
    phaseDescription,
    codeLine,
    activeOrig = -1,
    activeCount = -1,
    compareCountIndices = [],
    activeOutput = -1,
    sorted,
    msgKey,
    msgParams,
  }: {
    msg: string;
    phaseDescription: string;
    codeLine: number;
    activeOrig?: number;
    activeCount?: number;
    compareCountIndices?: number[];
    activeOutput?: number;
    sorted?: number[];
    msgKey: string;
    msgParams: Record<string, string | number>;
  }) {
    steps.push({
      multiArray: true,
      arr: [...orig],
      array: [...orig],
      origArr: [...orig],
      countArr: [...count],
      countArray: [...count],
      outputArr: [...output],
      outputArray: [...output],
      activeIndex: activeOrig,
      activeOrig,
      activeCount,
      activeCountIndex: activeCount,
      compareCountIndices,
      activeOutput,
      activeOutputIndex: activeOutput,
      phaseDescription,
      ...(sorted ? { sorted } : {}),
      msg,
      msgKey,
      msgParams,
      codeLine: codeLine ?? 0,
      codeLines: {
        js: codeLine ?? 0,
        cpp: codeLine ?? 0,
        python: codeLine ?? 0,
        java: codeLine ?? 0,
        csharp: codeLine ?? 0,
      },
    });
  }

  if (n === 0) {
    snap({
      msg: 'Array sorted!',
      phaseDescription: 'Completed (empty array)',
      codeLine: -1,
      sorted: [],
      msgKey: 'steps:sorting.doneOut',
      msgParams: {},
    });
    return steps;
  }

  snap({
    msg: `Max value = ${max}. Create count array of size ${max + 1}, all zeros.`,
    phaseDescription: 'Phase A: Initialize Count Array',
    codeLine: 0,
    msgKey: 'steps:sorting.counting.init',
    msgParams: { max, size: max + 1 },
  });

  // Phase A: Frequency Counting
  for (let i = 0; i < n; i++) {
    const val = orig[i];
    snap({
      msg: `Reading orig[${i}] = ${val}. Incrementing count[${val}].`,
      phaseDescription: 'Phase A: Counting Frequencies',
      codeLine: 2,
      activeOrig: i,
      activeCount: val,
      msgKey: 'steps:sorting.counting.reading',
      msgParams: { i, val },
    });
    count[val]++;
    snap({
      msg: `count[${val}] is now ${count[val]}.`,
      phaseDescription: 'Phase A: Counting Frequencies',
      codeLine: 2,
      activeOrig: i,
      activeCount: val,
      msgKey: 'steps:sorting.counting.updated',
      msgParams: { val, count: count[val] },
    });
  }

  // Phase B: Cumulative Prefix Sum
  for (let i = 1; i <= max; i++) {
    snap({
      msg: `Prefix sum: count[${i}] (${count[i]}) + count[${i - 1}] (${count[i - 1]})`,
      phaseDescription: 'Phase B: Cumulative Prefix Sum',
      codeLine: 4,
      activeCount: i,
      compareCountIndices: [i - 1, i],
      msgKey: 'steps:sorting.counting.buildOutput',
      msgParams: {},
    });
    count[i] += count[i - 1];
    snap({
      msg: `Cumulative count[${i}] = ${count[i]}.`,
      phaseDescription: 'Phase B: Cumulative Prefix Sum',
      codeLine: 4,
      activeCount: i,
      compareCountIndices: [i - 1, i],
      msgKey: 'steps:sorting.counting.buildOutput',
      msgParams: {},
    });
  }

  // Phase C: Stable Output Placement (right-to-left)
  /** @type {number[]} */
  const placedIndices = [];
  for (let i = n - 1; i >= 0; i--) {
    const val = orig[i];
    const targetIdx = count[val] - 1;
    count[val]--;
    output[targetIdx] = val;
    placedIndices.push(targetIdx);

    snap({
      msg: `Placed ${val} at output[${targetIdx}].`,
      phaseDescription: 'Phase C: Placing Stable Output',
      codeLine: 5,
      activeOrig: i,
      activeCount: val,
      activeOutput: targetIdx,
      sorted: [...placedIndices],
      msgKey: 'steps:sorting.counting.placedOut',
      msgParams: { v: val, out: targetIdx },
    });
  }

  steps.push({
    multiArray: true,
    arr: [.../** @type {number[]} */ (output)],
    array: [.../** @type {number[]} */ (output)],
    origArr: [...orig],
    countArr: [...count],
    countArray: [...count],
    outputArr: [...output],
    outputArray: [...output],
    activeIndex: -1,
    activeOrig: -1,
    activeCount: -1,
    activeCountIndex: -1,
    compareCountIndices: [],
    activeOutput: -1,
    activeOutputIndex: -1,
    phaseDescription: 'Sorting Complete',
    sorted: Array.from({ length: n }, (_, k) => k),
    msg: 'OUTPUT complete — array is sorted!',
    msgKey: 'steps:sorting.doneOut',
    msgParams: {},
    codeLine: -1,
    codeLines: { js: -1, cpp: -1, python: -1, java: -1, csharp: -1 },
  });

  return steps;
}
