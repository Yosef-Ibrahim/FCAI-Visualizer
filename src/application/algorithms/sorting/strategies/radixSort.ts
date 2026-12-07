import type { SortingStep } from './bubbleSort';

/** @typedef {import('./bubbleSort.js').SortingStep} SortingStep */

/**
 * Pure Radix Sort strategy (LSD base-10).
 * Generates immutable playback frames tracking digitPlace, activeIndex, activeBucket, and 10 buckets.
 *
 * @param {readonly number[]} input
 * @returns {SortingStep[]}
 */
export function radixSortStrategy(input: readonly number[]): SortingStep[] {
  const steps: SortingStep[] = [];
  /** @type {Array<number | null>} */
  const a: Array<number | null> = input.map((n) => Number(n) || 0);
  const max = a.length > 0 ? Math.max(...(a as number[])) : 0;
  let exp = 1;

  /**
   * @param {number} digitPlace
   * @returns {string}
   */
  function placeLabel(digitPlace: number): string {
    if (digitPlace === 1) return '1s place';
    if (digitPlace === 10) return '10s place';
    if (digitPlace === 100) return '100s place';
    return `${digitPlace}s place`;
  }

  /**
   * @param {Object} params
   * @param {string} params.label
   * @param {string} params.phaseDescription
   * @param {number} [params.compIndex]
   * @param {number} [params.swapIndex]
   * @param {number} [params.activeBucket]
   * @param {number} [params.digitPlace]
   * @param {number[][] | null} [params.buckets]
   * @param {number[]} [params.sorted]
   * @param {string} [params.msgKey]
   * @param {Record<string, string | number>} [params.msgParams]
   */
  function snap({
    label,
    phaseDescription,
    compIndex = -1,
    swapIndex = -1,
    activeBucket = -1,
    digitPlace = 1,
    buckets = null,
    sorted,
    msgKey,
    msgParams,
  }: {
    label: string;
    phaseDescription: string;
    compIndex?: number;
    swapIndex?: number;
    activeBucket?: number;
    digitPlace?: number;
    buckets?: number[][] | null;
    sorted?: number[];
    msgKey?: string;
    msgParams?: Record<string, string | number>;
  }) {
    const activeIndex = compIndex !== -1 ? compIndex : swapIndex;
    const clonedBuckets = buckets
      ? buckets.map((b) => [...b])
      : Array.from({ length: 10 }, (): number[] => []);

    steps.push({
      radixStep: true,
      arr: ([...a] as number[]),
      array: ([...a] as number[]),
      buckets: clonedBuckets,
      comp: compIndex !== -1 ? [compIndex] : [],
      swap: swapIndex !== -1 ? [swapIndex] : [],
      activeIndex,
      activeBucket,
      digitPlace,
      phaseDescription,
      ...(sorted ? { sorted } : {}),
      label: label || '',
      msg: label || '',
      msgKey,
      msgParams,
    });
  }

  if (max > 0) {
    while (Math.floor(max / exp) > 0) {
      const pLabel = placeLabel(exp);
      snap({
        label: `Pass for digit position ${exp} (${pLabel})`,
        phaseDescription: `Distributing by ${pLabel}`,
        digitPlace: exp,
        msgKey:
          exp === 1
            ? 'steps:sorting.radix.passOnes'
            : exp === 10
              ? 'steps:sorting.radix.passTens'
              : 'steps:sorting.radix.passHundreds',
        msgParams: { pos: exp },
      });

      /** @type {number[][]} */
      const buckets = Array.from({ length: 10 }, (): number[] => []);

      // Phase A: Distribution into 0-9 buckets
      for (let i = 0; i < a.length; i++) {
        const val = a[i];
        if (val === null) continue;
        const digit = Math.floor(val / exp) % 10;
        snap({
          label: `Extracting digit ${digit} from ${val}`,
          phaseDescription: `Distributing by ${pLabel}`,
          compIndex: i,
          activeBucket: digit,
          digitPlace: exp,
          buckets,
          msgKey: 'steps:sorting.radix.extract',
          msgParams: { digit, v: val },
        });
        buckets[digit].push(val);
        a[i] = null;
        snap({
          label: `Placed ${val} into bucket [${digit}]`,
          phaseDescription: `Distributing by ${pLabel}`,
          compIndex: i,
          activeBucket: digit,
          digitPlace: exp,
          buckets,
          msgKey: 'steps:sorting.radix.bucket',
          msgParams: { v: val, digit },
        });
      }

      // Phase B: Collection from buckets 0..9
      let idx = 0;
      for (let b = 0; b < 10; b++) {
        while (buckets[b].length) {
          const val = (buckets[b].shift() as number);
          a[idx] = val;
          snap({
            label: `Collecting ${val} from bucket [${b}]`,
            phaseDescription: `Collecting from buckets (${pLabel})`,
            swapIndex: idx,
            activeBucket: b,
            digitPlace: exp,
            buckets,
            msgKey: 'steps:sorting.radix.collect',
            msgParams: { v: val },
          });
          idx++;
        }
      }
      exp *= 10;
    }
  }

  snap({
    label: 'Array sorted!',
    phaseDescription: 'Sorting Complete',
    digitPlace: exp > 1 ? exp / 10 : 1,
    sorted: Array.from({ length: a.length }, (_, k) => k),
    msgKey: 'steps:sorting.done',
  });

  return steps;
}
