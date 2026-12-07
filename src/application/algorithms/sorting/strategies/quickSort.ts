import type { SortingStep } from './bubbleSort';

interface QuickRow {
  id: number;
  lo: number;
  hi: number;
  depth: number;
  values: number[];
  state: string;
}

/** @typedef {import('./bubbleSort.js').SortingStep} SortingStep */

/**
 * Pure Quick Sort strategy.
 * Generates immutable playback frames with pivot, scan pointers, and partition rows.
 *
 * @param {readonly number[]} input
 * @returns {SortingStep[]}
 */
export function quickSortStrategy(input: readonly number[]): SortingStep[] {
  const steps: SortingStep[] = [];
  const a = [...input];
  const n = a.length;
  /** @type {Set<number>} */
  const sortedSet = new Set<number>();
  /** @type {Array<{ id: number, lo: number, hi: number, depth: number, values: number[], state: string }>} */
  let rowList: QuickRow[] = [];
  let rowId = 0;

  /**
   * @param {number} lo
   * @param {number} hi
   * @param {number} pivotIdx
   * @param {number | null} pivotVal
   * @param {number} iPtr
   * @param {number} jPtr
   * @param {string} phase
   * @param {string} msg
   * @param {{ msgKey?: string, msgParams?: Record<string, string | number> }} [msgMeta]
   */
  function snap(lo: number, hi: number, pivotIdx: number, pivotVal: number | null, iPtr: number, jPtr: number, phase: string, msg: string, msgMeta: { msgKey?: string; msgParams?: Record<string, string | number> } = {}) {
    let codeLine;
    switch (phase) {
      case 'select':
        codeLine = 1;
        break;
      case 'scan':
        codeLine = 4;
        break;
      case 'swap':
        codeLine = 6;
        break;
      case 'place':
        codeLine = 9;
        break;
      default:
        codeLine = 0;
    }
    const codeLines = { cpp: codeLine, python: codeLine, java: codeLine, csharp: codeLine };
    steps.push({
      quickPartition: true,
      arr: [...a],
      rows: rowList.map((r) => ({ ...r, values: [...r.values] })),
      lo,
      hi,
      pivotIdx,
      pivotVal,
      leftPtr: iPtr,
      rightPtr: jPtr,
      phase,
      sorted: [...sortedSet],
      msg,
      msgKey: msgMeta.msgKey,
      msgParams: msgMeta.msgParams,
      codeLine,
      codeLines,
    });
  }

  /**
   * @param {number} lo
   * @param {number} hi
   * @param {number} depth
   * @returns {number}
   */
  function partition(lo: number, hi: number, depth: number): number {
    const pivotVal = a[lo];
    const rid = rowId++;
    rowList = [
      ...rowList,
      {
        id: rid,
        lo,
        hi,
        depth,
        values: a.slice(lo, hi + 1),
        state: 'active',
      },
    ];
    snap(
      lo,
      hi,
      lo,
      pivotVal,
      lo,
      lo + 1,
      'select',
      `Pivot = a[${lo}] = ${pivotVal}  Subarray: [${a.slice(lo, hi + 1).join(', ')}]`,
      { msgKey: 'steps:sorting.quick.pivot', msgParams: { pos: lo, pivot: pivotVal, list: a.slice(lo, hi + 1).join(', ') } },
    );

    let i = lo;
    let j = lo + 1;
    while (j <= hi) {
      snap(
        lo,
        hi,
        lo,
        pivotVal,
        i,
        j,
        'scan',
        `j=${j}: a[${j}]=${a[j]} ${a[j] <= pivotVal ? '≤' : '>'} pivot ${pivotVal}`,
        { msgKey: 'steps:sorting.quick.scan', msgParams: { j, a: a[j], op: a[j] <= pivotVal ? '≤' : '>', pivot: pivotVal } },
      );
      if (a[j] <= pivotVal) {
        i++;
        if (i !== j) {
          [a[i], a[j]] = [a[j], a[i]];
          rowList = rowList.map((r) => (r.id === rid ? { ...r, values: a.slice(lo, hi + 1) } : r));
          snap(
            lo,
            hi,
            lo,
            pivotVal,
            i,
            j,
            'swap',
            `a[${j}]=${a[j]} ≤ ${pivotVal} → i=${i}, swap a[${i}] ↔ a[${j}]`,
            { msgKey: 'steps:sorting.quick.swap', msgParams: { j, a: a[j], pivot: pivotVal, i } },
          );
        } else {
          snap(
            lo,
            hi,
            lo,
            pivotVal,
            i,
            j,
            'scan',
            `a[${j}]=${a[j]} ≤ ${pivotVal} → i=${i}, already in place`,
            { msgKey: 'steps:sorting.quick.inPlace', msgParams: { j, a: a[j], pivot: pivotVal, i } },
          );
        }
      }
      j++;
    }

    [a[lo], a[i]] = [a[i], a[lo]];
    sortedSet.add(i);
    rowList = rowList.map((r) =>
      r.id === rid ? { ...r, values: a.slice(lo, hi + 1), state: 'partitioned' } : r,
    );
    snap(
      lo,
      hi,
      i,
      pivotVal,
      i,
      hi,
      'place',
      `Pivot ${pivotVal} → placed at [${i}]  Left < ${pivotVal}: [${a.slice(lo, i).join(',')}]  Right ≥ ${pivotVal}: [${a.slice(i + 1, hi + 1).join(',')}]`,
      {
        msgKey: 'steps:sorting.quick.place',
        msgParams: {
          pivot: pivotVal,
          pos: i,
          left: a.slice(lo, i).join(','),
          right: a.slice(i + 1, hi + 1).join(','),
        },
      },
    );
    return i;
  }

  /**
   * @param {number} lo
   * @param {number} hi
   * @param {number} depth
   */
  function qs(lo: number, hi: number, depth: number): void {
    if (lo >= hi) {
      if (lo === hi) sortedSet.add(lo);
      return;
    }
    const p = partition(lo, hi, depth);
    qs(lo, p - 1, depth + 1);
    qs(p + 1, hi, depth + 1);
  }

  qs(0, n - 1, 0);
  sortedSet.clear();
  for (let k = 0; k < n; k++) sortedSet.add(k);
  rowList = rowList.map((r) => ({ ...r, state: 'sorted', values: a.slice(r.lo, r.hi + 1) }));

  steps.push({
    quickPartition: true,
    arr: [...a],
    rows: rowList.map((r) => ({ ...r, values: [...r.values] })),
    lo: 0,
    hi: n - 1,
    pivotIdx: -1,
    pivotVal: null,
    leftPtr: -1,
    rightPtr: -1,
    phase: 'done',
    sorted: Array.from({ length: n }, (_, k) => k),
    msg: '✅ Array fully sorted!',
    msgKey: 'steps:sorting.doneFull',
    codeLine: -1,
    codeLines: { cpp: -1, python: -1, java: -1, csharp: -1 },
  });

  return steps;
}
