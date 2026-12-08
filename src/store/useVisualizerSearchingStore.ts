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
} from './searchingStoreUtils';
import type {
  SearchingStep,
  SearchingStrategyKey,
} from '../application/algorithms/searching/strategies/index';

export interface VisualizerSearchingState {
  strategyName: SearchingStrategyKey;
  initialArray: number[];
  arraySize: number;
  target: string;
  steps: SearchingStep[];
  stepIndex: number;
  isPlaying: boolean;
  speedLevel: number;
  speedMs: number;
  customInput: string;
  codeLang: string;
  activeCodeLine: number;
  setStrategy: (name: string) => void;
  setArray: (arr: number[]) => void;
  generateRandomArray: (size?: number) => number[];
  setArraySize: (size: number) => void;
  setTarget: (value: string) => void;
  setSpeed: (level: number) => void;
  setCodeLang: (lang: string) => void;
  setCustomInput: (value: string) => void;
  applyCustomInput: (raw: string) => boolean;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  nextStep: () => void;
  prevStep: () => void;
  reset: () => void;
  initialize: (strategyName?: string) => void;
  resetAll: () => void;
}

const DEFAULT_STRATEGY: SearchingStrategyKey = 'linear-search';

const initialStrategy: SearchingStrategyKey = DEFAULT_STRATEGY;
const initialArray = createRandomSearchingArray(DEFAULT_ARRAY_SIZE, initialStrategy);
const initialTarget = String(pickRandomSearchTarget(initialArray));

/**
 * Decoupled Zustand store for the Searching Visualizer module.
 * Owns playback state, target input, array generation, and code language.
 */
export const useVisualizerSearchingStore = create<VisualizerSearchingState>((set, get) => ({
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
    const activeStrategy: SearchingStrategyKey = isSearchingStrategyKey(strategyName)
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
