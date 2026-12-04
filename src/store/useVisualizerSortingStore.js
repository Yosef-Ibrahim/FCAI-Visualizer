// @ts-check

import { create } from 'zustand';
import { SORTING_STRATEGIES } from '../application/algorithms/sorting/strategies/index.js';

/** @typedef {import('../application/algorithms/sorting/strategies/index.js').SortingStep} SortingStep */
/** @typedef {import('../application/algorithms/sorting/strategies/index.js').SortingStrategyKey} SortingStrategyKey */

/**
 * @typedef {Object} VisualizerSortingState
 * @property {number[]} initialArray Initial unsorted input array.
 * @property {number} arraySize Target random array length.
 * @property {SortingStrategyKey} strategyName Active sorting strategy key.
 * @property {SortingStep[]} steps Pre-computed immutable playback frames.
 * @property {number} stepIndex Current frame index (-1 means initial unsorted state).
 * @property {string[]} elementIds Stable bar identities tracked across swaps for ECharts animation.
 * @property {string} codeLang Active code language key ('js' | 'python' | 'cpp' | 'java' | 'csharp').
 * @property {number} activeCodeLine Highlighted 0-based line index for the current step and language.
 * @property {boolean} isPlaying Whether the playback loop is running.
 * @property {number} speedMs Delay in milliseconds between consecutive steps.
 * @property {number} speedLevel UI slider speed level (1-15).
 * @property {string} customInput Controlled text for custom comma-separated input.
 * @property {(arr: number[]) => void} setArray Replaces initialArray and regenerates steps.
 * @property {(size?: number) => number[]} generateRandomArray Generates a random array and updates store.
 * @property {(name: SortingStrategyKey, options?: { regenerateArray?: boolean }) => void} setStrategy Switches sorting strategy.
 * @property {(size: number) => void} setArraySize Updates arraySize and generates a new random array.
 * @property {(level: number) => void} setSpeed Updates speedLevel (1-15) and derived speedMs.
 * @property {(ms: number) => void} setSpeedMs Sets speedMs directly.
 * @property {(lang: string) => void} setCodeLang Updates active code language and recomputes activeCodeLine.
 * @property {(value: string) => void} setCustomInput Updates customInput text.
 * @property {() => void} play Starts playback (restarts from -1 if already at the end).
 * @property {() => void} pause Pauses playback.
 * @property {() => void} togglePlay Toggles between play and pause.
 * @property {() => void} nextStep Advances stepIndex by 1 or pauses at the end.
 * @property {() => void} prevStep Steps back by 1 down to -1.
 * @property {() => void} reset Stops playback and resets stepIndex to -1.
 */

const DEFAULT_ARRAY_SIZE = 20;
const DEFAULT_NON_COMPARISON_SIZE = 10;
const DEFAULT_SPEED_LEVEL = 5;

/**
 * Converts a 1-15 slider level into a step delay in milliseconds.
 *
 * @param {number} level
 * @returns {number}
 */
export function speedLevelToMs(level) {
  const clamped = Math.max(1, Math.min(15, Number(level) || DEFAULT_SPEED_LEVEL));
  return Math.max(80, Math.round(1100 - clamped * 68));
}

/**
 * Returns the minimum allowed array size for a given strategy.
 *
 * @param {SortingStrategyKey} strategyName
 * @returns {number}
 */
export function getMinArraySizeForStrategy(strategyName) {
  if (strategyName === 'counting' || strategyName === 'radix') return 8;
  return 5;
}

/**
 * Returns the maximum allowed array size for a given strategy.
 *
 * @param {SortingStrategyKey} strategyName
 * @returns {number}
 */
export function getMaxArraySizeForStrategy(strategyName) {
  if (strategyName === 'counting' || strategyName === 'radix') return 15;
  if (strategyName === 'merge') return 25;
  return 50;
}

/**
 * Generates a random integer array in the valid value range for `strategyName`.
 * - Counting Sort: 0..9
 * - Radix Sort: 10..999
 * - Comparison Sorts: 10..99
 *
 * @param {number} [size]
 * @param {SortingStrategyKey} [strategyName]
 * @returns {number[]}
 */
export function createRandomSortingArray(size = DEFAULT_ARRAY_SIZE, strategyName = 'bubble') {
  if (strategyName === 'counting') {
    return Array.from({ length: size }, () => Math.floor(Math.random() * 10));
  }
  if (strategyName === 'radix') {
    return Array.from({ length: size }, () => Math.floor(Math.random() * 990) + 10);
  }
  return Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
}

/**
 * Creates initial stable bar IDs for positional swap animations.
 *
 * @param {number} length
 * @returns {string[]}
 */
function createElementIds(length) {
  return Array.from({ length }, (_, idx) => `bar-${idx}`);
}

/**
 * Computes the deterministic bar ID permutation at `stepIndex` by replaying swaps.
 *
 * @param {readonly SortingStep[]} steps
 * @param {number} stepIndex
 * @param {number} initialLength
 * @returns {string[]}
 */
function computeElementIdsAtStep(steps, stepIndex, initialLength) {
  const ids = createElementIds(initialLength);
  if (stepIndex < 0 || steps.length === 0) return ids;

  const limit = Math.min(stepIndex, steps.length - 1);
  for (let k = 0; k <= limit; k++) {
    const step = steps[k];
    if (step && Array.isArray(step.swap) && step.swap.length === 2) {
      const [i, j] = step.swap;
      if (i >= 0 && j >= 0 && i < ids.length && j < ids.length) {
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
    }
  }
  return ids;
}

/**
 * Resolves the active 0-based code line for a step and language.
 *
 * @param {readonly SortingStep[]} steps
 * @param {number} stepIndex
 * @param {string} codeLang
 * @returns {number}
 */
function resolveActiveCodeLine(steps, stepIndex, codeLang) {
  if (stepIndex < 0 || !steps[stepIndex]) return -1;
  const step = steps[stepIndex];
  return step.codeLines?.[codeLang] ?? step.codeLine ?? -1;
}

/**
 * Executes the registered pure sorting strategy for an array.
 *
 * @param {SortingStrategyKey} strategyName
 * @param {readonly number[]} arr
 * @returns {SortingStep[]}
 */
function buildSteps(strategyName, arr) {
  const strategy = SORTING_STRATEGIES[strategyName] ?? SORTING_STRATEGIES.bubble;
  return arr.length > 0 ? strategy([...arr]) : [];
}

/**
 * Normalizes custom input values for non-comparison algorithms.
 *
 * @param {SortingStrategyKey} strategyName
 * @param {readonly number[]} arr
 * @returns {number[]}
 */
function normalizeArrayForStrategy(strategyName, arr) {
  if (strategyName === 'counting') {
    return arr.map((n) => Math.max(0, Math.min(15, Math.trunc(n))));
  }
  if (strategyName === 'radix') {
    return arr.map((n) => Math.max(0, Math.min(9999, Math.trunc(n))));
  }
  return [...arr];
}

const initialSeedArray = createRandomSortingArray(DEFAULT_ARRAY_SIZE, 'bubble');

/**
 * Decoupled Zustand store for the Sorting Visualizer module.
 *
 * @type {import('zustand').UseBoundStore<import('zustand').StoreApi<VisualizerSortingState>>}
 */
export const useVisualizerSortingStore = create((set, get) => ({
  initialArray: initialSeedArray,
  arraySize: DEFAULT_ARRAY_SIZE,
  strategyName: 'bubble',
  steps: buildSteps('bubble', initialSeedArray),
  stepIndex: -1,
  elementIds: createElementIds(initialSeedArray.length),
  codeLang: 'js',
  activeCodeLine: -1,
  isPlaying: false,
  speedLevel: DEFAULT_SPEED_LEVEL,
  speedMs: speedLevelToMs(DEFAULT_SPEED_LEVEL),
  customInput: '',

  setArray: (arr) => {
    const { strategyName } = get();
    const clean = normalizeArrayForStrategy(strategyName, arr);
    set({
      initialArray: clean,
      arraySize: clean.length,
      steps: buildSteps(strategyName, clean),
      stepIndex: -1,
      elementIds: createElementIds(clean.length),
      activeCodeLine: -1,
      isPlaying: false,
    });
  },

  generateRandomArray: (size) => {
    const { strategyName, arraySize } = get();
    const minAllowed = getMinArraySizeForStrategy(strategyName);
    const maxAllowed = getMaxArraySizeForStrategy(strategyName);
    const targetSize = Math.max(minAllowed, Math.min(maxAllowed, size ?? arraySize));
    const nextArr = createRandomSortingArray(targetSize, strategyName);
    set({
      arraySize: targetSize,
      initialArray: nextArr,
      steps: buildSteps(strategyName, nextArr),
      stepIndex: -1,
      elementIds: createElementIds(nextArr.length),
      activeCodeLine: -1,
      isPlaying: false,
      customInput: '',
    });
    return nextArr;
  },

  setStrategy: (name, options = {}) => {
    if (!SORTING_STRATEGIES[name]) return;
    const { initialArray, arraySize } = get();
    const minAllowed = getMinArraySizeForStrategy(name);
    const maxAllowed = getMaxArraySizeForStrategy(name);
    const isNonComparison = name === 'counting' || name === 'radix';
    const nextSize =
      isNonComparison && (arraySize < minAllowed || arraySize > maxAllowed)
        ? DEFAULT_NON_COMPARISON_SIZE
        : Math.max(minAllowed, Math.min(maxAllowed, arraySize));
    const shouldRegen =
      Boolean(options.regenerateArray) || isNonComparison || nextSize !== arraySize;
    const nextArray = shouldRegen
      ? createRandomSortingArray(nextSize, name)
      : initialArray;

    set({
      strategyName: name,
      arraySize: nextSize,
      initialArray: nextArray,
      steps: buildSteps(name, nextArray),
      stepIndex: -1,
      elementIds: createElementIds(nextArray.length),
      activeCodeLine: -1,
      isPlaying: false,
      ...(shouldRegen ? { customInput: '' } : {}),
    });
  },

  setArraySize: (size) => {
    const { strategyName } = get();
    const minAllowed = getMinArraySizeForStrategy(strategyName);
    const maxAllowed = getMaxArraySizeForStrategy(strategyName);
    const clampedSize = Math.max(
      minAllowed,
      Math.min(maxAllowed, Number(size) || DEFAULT_ARRAY_SIZE),
    );
    const nextArr = createRandomSortingArray(clampedSize, strategyName);
    set({
      arraySize: clampedSize,
      initialArray: nextArr,
      steps: buildSteps(strategyName, nextArr),
      stepIndex: -1,
      elementIds: createElementIds(nextArr.length),
      activeCodeLine: -1,
      isPlaying: false,
      customInput: '',
    });
  },

  setSpeed: (level) => {
    const clamped = Math.max(1, Math.min(15, Number(level) || DEFAULT_SPEED_LEVEL));
    set({
      speedLevel: clamped,
      speedMs: speedLevelToMs(clamped),
    });
  },

  setSpeedMs: (ms) => {
    set({ speedMs: Math.max(40, Number(ms) || 500) });
  },

  setCodeLang: (lang) => {
    const { steps, stepIndex } = get();
    set({
      codeLang: lang,
      activeCodeLine: resolveActiveCodeLine(steps, stepIndex, lang),
    });
  },

  setCustomInput: (value) => set({ customInput: value }),

  play: () => {
    const { stepIndex, steps, initialArray } = get();
    if (steps.length === 0) return;
    if (stepIndex >= steps.length - 1) {
      set({
        stepIndex: -1,
        elementIds: createElementIds(initialArray.length),
        activeCodeLine: -1,
        isPlaying: true,
      });
    } else {
      set({ isPlaying: true });
    }
  },

  pause: () => set({ isPlaying: false }),

  togglePlay: () => {
    const { isPlaying, play, pause } = get();
    if (isPlaying) pause();
    else play();
  },

  nextStep: () => {
    const { stepIndex, steps, initialArray, codeLang } = get();
    if (stepIndex < steps.length - 1) {
      const nextIdx = stepIndex + 1;
      set({
        stepIndex: nextIdx,
        elementIds: computeElementIdsAtStep(steps, nextIdx, initialArray.length),
        activeCodeLine: resolveActiveCodeLine(steps, nextIdx, codeLang),
      });
    } else {
      set({ isPlaying: false });
    }
  },

  prevStep: () => {
    const { stepIndex, steps, initialArray, codeLang } = get();
    if (stepIndex >= 0) {
      const prevIdx = stepIndex - 1;
      set({
        stepIndex: prevIdx,
        elementIds: computeElementIdsAtStep(steps, prevIdx, initialArray.length),
        activeCodeLine: resolveActiveCodeLine(steps, prevIdx, codeLang),
        isPlaying: false,
      });
    }
  },

  reset: () => {
    const { initialArray } = get();
    set({
      isPlaying: false,
      stepIndex: -1,
      elementIds: createElementIds(initialArray.length),
      activeCodeLine: -1,
    });
  },
}));
