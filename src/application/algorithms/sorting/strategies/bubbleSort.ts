export interface HeapStepMeta {
  /** Number of elements currently in the active heap. */
  heapSize: number;
  /** Current parent node index during heapify. */
  parentIndex: number | null;
  /** Active child indices (2i+1, 2i+2) being compared. */
  childrenIndices: number[];
  /** Current Heap Sort phase. */
  phase: 'build-heap' | 'heapify' | 'extract-max' | 'complete';
}

export interface SortingStep {
  arr?: number[];
  array?: number[];
  compare?: number[] | null;
  comparing?: number[];
  swap?: number[] | null;
  swapping?: number[];
  sorted?: number[] | null;
  current?: number[] | null;
  found?: number[] | null;
  activeIndex?: number;
  phaseDescription?: string;
  countArray?: number[];
  activeCountIndex?: number;
  compareCountIndices?: number[];
  outputArray?: Array<number | null>;
  activeOutputIndex?: number;
  digitPlace?: number;
  activeBucket?: number;
  pivotIdx?: number;
  pivotVal?: number | null;
  leftPtr?: number;
  rightPtr?: number;
  phase?: string;
  mergeTree?: boolean;
  quickPartition?: boolean;
  multiArray?: boolean;
  radixStep?: boolean;
  rows?: Array<Record<string, unknown>>;
  compareL?: number;
  compareR?: number;
  placedParentIdx?: number;
  placedSourceIdx?: number;
  activeId?: number;
  lo?: number;
  hi?: number;
  origArr?: number[];
  countArr?: number[];
  outputArr?: Array<number | null>;
  activeOrig?: number;
  activeCount?: number;
  activeOutput?: number;
  buckets?: Array<number[]> | null;
  comp?: number[];
  label?: string;
  heap?: HeapStepMeta;
  heapSize?: number;
  parentIndex?: number | null;
  childrenIndices?: number[];
  msg?: string;
  msgKey?: string;
  msgParams?: Record<string, string | number>;
  codeLine?: number;
  codeLines?: Record<string, number> | null;
  [key: string]: unknown;
}

/**
 * Pure Bubble Sort strategy.
 * Generates immutable playback frames without mutating the caller's array.
 */
export function bubbleSortStrategy(input: readonly number[]): SortingStep[] {
  const a = [...input];
  const steps: SortingStep[] = [];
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
