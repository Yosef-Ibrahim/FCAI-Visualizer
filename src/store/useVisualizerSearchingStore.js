// @ts-check

import { create } from 'zustand';
import {
  DEFAULT_ARRAY_SIZE,
  DEFAULT_SPEED_LEVEL,
  MAX_ARRAY_SIZE,
  MIN_ARRAY_SIZE,
  buildSearchingSteps,
  clampArraySize,
  createRandomSearchingArray,
  isSearchingStrategyKey,
  isValidCodeLang,
  normalizeArrayForStrategy,
  parseCustomInputValues,
  persistCodeLang,
  pickRandomSearchTarget,
  readStoredCodeLang,
  resolveActiveCodeLine,
  searchSpeedLevelToMs,
} from './searchingStoreUtils.js';

/** @typedef {import('../application/algorithms/searching/strategies/index.js').SearchingStep} SearchingStep */
/** @typedef {import('../application/algorithms/searching/strategies/index.js').SearchingStrategyKey} SearchingStrategyKey */

/**
 * @typedef {Object} VisualizerSearchingState
 * @property {SearchingStrategyKey} strategyName Active searching strategy key.
 * @property {number[]} initialArray Current input array.
 * @property {number} arraySize Target array length for random generation.
 * @property {string} target Raw target input value.
 * @property {SearchingStep[]} steps Pre-computed immutable playback frames.
 * @property {number} stepIndex Current frame index (-1 means initial state).
 * @property {boolean} isPlaying Whether the playback loop is running.
 * @property {number} speedLevel UI slider speed level (1-15).
 * @property {number} speedMs Delay in milliseconds between consecutive steps.
 * @property {string} customInput Controlled text for custom comma-separated input.
 * @property {string} codeLang Active code language key.
 * @property {number} activeCodeLine Highlighted 0-based line index.
 * @property {(name: string) => void} setStrategy Switches search strategy and rebuilds steps.
 * @property {(arr: number[]) => void} setArray Replaces the input array and rebuilds steps.
 * @property {(size?: number) => number[]} generateRandomArray Generates a random array and target.
 * @property {(size: number) => void} setArraySize Updates array size and regenerates input.
 * @property {(value: string) => void} setTarget Updates the raw target and rebuilds steps.
 * @property {(level: number) => void} setSpeed Updates speedLevel and derived speedMs.
 * @property {(lang: string) => void} setCodeLang Updates code language and active line.
 * @property {(value: string) => void} setCustomInput Updates customInput text.
 * @property {(raw: string) => boolean} applyCustomInput Validates and applies custom input.
 * @property {() => void} play Starts playback (restarts from -1 if at the end).
 * @property {() => void} pause Pauses playback.
 * @property {() => void} togglePlay Toggles play/pause.
 * @property {() => void} nextStep Advances one step or pauses at the end.
 * @property {() => void} prevStep Steps back one frame down to -1.
 * @property {() => void} reset Stops playback and returns to the initial frame.
 * @property {(strategyName?: string) => void} initialize Seeds fresh state for a page mount.
 * @property {() => void} resetAll Clears store state back to safe defaults.
 */

/** @type {SearchingStrategyKey} */
const DEFAULT_STRATEGY = 'linear-search';

const initialStrategy = DEFAULT_STRATEGY;
const initialArray = createRandomSearchingArray(DEFAULT_ARRAY_SIZE, initialStrategy);
const initialTarget = String(pickRandomSearchTarget(initialArray));

/**
 * Decoupled Zustand store for the Searching Visualizer module.
 * Owns playback state, target input, array generation, and code language.
 *
 * @type {import('zustand').UseBoundStore<import('zustand').StoreApi<VisualizerSearchingState>>}
 */
export const useVisualizerSearchingStore = create((set, get) => ({
  strategyName: initialStrategy,
  initialArray,
  arraySize: initialArray.length,
  target: initialTarget,
  steps: buildSearchingSteps(initialStrategy, initialArray, initialTarget),
  stepIndex: -1,
  isPlaying: false,
  speedLevel: DEFAULT_SPEED_LEVEL,
  speedMs: searchSpeedLevelToMs(DEFAULT_SPEED_LEVEL),
  customInput: '',
  codeLang: readStoredCodeLang(),
  activeCodeLine: -1,

  setStrategy: (name) => {
    if (!isSearchingStrategyKey(name)) return;
    const { initialArray: currentArray, target } = get();
    const nextArray = normalizeArrayForStrategy(name, currentArray);
    const nextSteps = buildSearchingSteps(name, nextArray, target);
    set({
      strategyName: name,
      initialArray: nextArray,
      steps: nextSteps,
      stepIndex: -1,
      isPlaying: false,
      activeCodeLine: -1,
    });
  },

  setArray: (arr) => {
    const { strategyName, target, codeLang } = get();
    const nextArray = normalizeArrayForStrategy(strategyName, arr);
    const nextSteps = buildSearchingSteps(strategyName, nextArray, target);
    set({
      initialArray: nextArray,
      arraySize: nextArray.length,
      steps: nextSteps,
      stepIndex: -1,
      isPlaying: false,
      activeCodeLine: resolveActiveCodeLine(nextSteps, -1, codeLang),
    });
  },

  generateRandomArray: (size) => {
    const { strategyName, arraySize } = get();
    const nextSize = clampArraySize(size ?? arraySize);
    const nextArray = createRandomSearchingArray(nextSize, strategyName);
    const nextTarget = String(pickRandomSearchTarget(nextArray));
    set({
      arraySize: nextSize,
      initialArray: nextArray,
      target: nextTarget,
      steps: buildSearchingSteps(strategyName, nextArray, nextTarget),
      stepIndex: -1,
      isPlaying: false,
      activeCodeLine: -1,
      customInput: '',
    });
    return nextArray;
  },

  setArraySize: (size) => {
    get().generateRandomArray(clampArraySize(size));
  },

  setTarget: (value) => {
    const { strategyName, initialArray: currentArray, codeLang } = get();
    const nextSteps = buildSearchingSteps(strategyName, currentArray, value);
    set({
      target: value,
      steps: nextSteps,
      stepIndex: -1,
      isPlaying: false,
      activeCodeLine: resolveActiveCodeLine(nextSteps, -1, codeLang),
    });
  },

  setSpeed: (level) => {
    const clamped = Math.max(1, Math.min(15, Number(level) || DEFAULT_SPEED_LEVEL));
    set({
      speedLevel: clamped,
      speedMs: searchSpeedLevelToMs(clamped),
    });
  },

  setCodeLang: (lang) => {
    if (!isValidCodeLang(lang)) return;
    const { steps, stepIndex } = get();
    persistCodeLang(lang);
    set({
      codeLang: lang,
      activeCodeLine: resolveActiveCodeLine(steps, stepIndex, lang),
    });
  },

  setCustomInput: (value) => set({ customInput: value }),

  applyCustomInput: (raw) => {
    const parsed = parseCustomInputValues(raw);
    if (parsed.error) return false;
    get().setArray(parsed.values);
    return true;
  },

  play: () => {
    const { stepIndex, steps } = get();
    if (steps.length === 0) return;
    if (stepIndex >= steps.length - 1) {
      set({ stepIndex: -1, activeCodeLine: -1, isPlaying: true });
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
    const { stepIndex, steps, codeLang } = get();
    if (stepIndex < steps.length - 1) {
      const nextIdx = stepIndex + 1;
      set({
        stepIndex: nextIdx,
        activeCodeLine: resolveActiveCodeLine(steps, nextIdx, codeLang),
      });
    } else {
      set({ isPlaying: false });
    }
  },

  prevStep: () => {
    const { stepIndex, steps, codeLang } = get();
    if (stepIndex >= 0) {
      const prevIdx = stepIndex - 1;
      set({
        stepIndex: prevIdx,
        activeCodeLine: resolveActiveCodeLine(steps, prevIdx, codeLang),
        isPlaying: false,
      });
    }
  },

  reset: () => {
    set({
      isPlaying: false,
      stepIndex: -1,
      activeCodeLine: -1,
    });
  },

  initialize: (strategyName = DEFAULT_STRATEGY) => {
    const activeStrategy = isSearchingStrategyKey(strategyName)
      ? strategyName
      : DEFAULT_STRATEGY;
    const nextArray = createRandomSearchingArray(DEFAULT_ARRAY_SIZE, activeStrategy);
    const nextTarget = String(pickRandomSearchTarget(nextArray));
    const nextSteps = buildSearchingSteps(activeStrategy, nextArray, nextTarget);
    set({
      strategyName: activeStrategy,
      initialArray: nextArray,
      arraySize: nextArray.length,
      target: nextTarget,
      steps: nextSteps,
      stepIndex: -1,
      isPlaying: false,
      speedLevel: DEFAULT_SPEED_LEVEL,
      speedMs: searchSpeedLevelToMs(DEFAULT_SPEED_LEVEL),
      customInput: '',
      activeCodeLine: -1,
    });
  },

  resetAll: () => {
    set({
      strategyName: DEFAULT_STRATEGY,
      initialArray: [],
      arraySize: DEFAULT_ARRAY_SIZE,
      target: '',
      steps: [],
      stepIndex: -1,
      isPlaying: false,
      speedLevel: DEFAULT_SPEED_LEVEL,
      speedMs: searchSpeedLevelToMs(DEFAULT_SPEED_LEVEL),
      customInput: '',
      activeCodeLine: -1,
    });
  },
}));

export { DEFAULT_ARRAY_SIZE, DEFAULT_SPEED_LEVEL, MAX_ARRAY_SIZE, MIN_ARRAY_SIZE };
