// @ts-check

import { create } from 'zustand';
import { FAMILY_IDS, FAMILY_STRATEGIES } from '../engine/index';
import { DEFAULT_ALGO_BY_FAMILY } from '../routes';
import { formFromInput, parseForm } from '../utils/forms';

/** @typedef {'dp' | 'greedy'} AlgorithmFamily */
/** @typedef {import('../engine/index').AlgorithmStrategy} AlgorithmStrategy */
/** @typedef {import('../../../domain/algorithms/Step').Step} Step */
/** @typedef {{ [algoId: string]: Record<string, any> }} InputMap */
/** @typedef {{ [algoId: string]: Record<string, string> }} FormMap */

const LANG_STORAGE_KEY = 'fcai_visualizer_lang';
const VALID_LANGS = Object.freeze(['js', 'python', 'cpp', 'java', 'csharp']);

/** Playback multipliers offered by the shared dock. */
export const SPEED_OPTIONS = Object.freeze([0.5, 1, 2]);

/** Milliseconds between steps at each multiplier. */
export const SPEED_DELAYS = Object.freeze({ 0.5: 1200, 1: 650, 2: 260 });

export const DEFAULT_SPEED = 1;

/** @returns {string} */
function readStoredCodeLang() {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored && VALID_LANGS.includes(stored)) return stored;
  } catch {
    /* localStorage can be blocked */
  }
  return 'js';
}

/** @param {string} lang */
function persistCodeLang(lang) {
  if (!VALID_LANGS.includes(lang)) return;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* ignore blocked storage */
  }
}

/**
 * Builds the data slice for one family with every algorithm's default input,
 * its form projection and the trace of the requested/default algorithm.
 *
 * @param {AlgorithmFamily} family
 * @param {string | null | undefined} requestedId
 */
function createFamilyState(family, requestedId) {
  const strategies = FAMILY_STRATEGIES[family];
  const ids = FAMILY_IDS[family];

  /** @type {InputMap} */
  const inputByAlgo = {};
  /** @type {FormMap} */
  const formByAlgo = {};
  for (const id of ids) {
    const input = /** @type {Record<string, any>} */ (strategies[id].defaultInput());
    inputByAlgo[id] = input;
    formByAlgo[id] = formFromInput(id, input);
  }

  const algoId = requestedId && ids.includes(requestedId)
    ? requestedId
    : DEFAULT_ALGO_BY_FAMILY[family];

  return {
    family,
    algoId,
    inputByAlgo,
    formByAlgo,
    steps: /** @type {Step[]} */ (strategies[algoId].generateSteps(inputByAlgo[algoId])),
    stepIdx: 0,
    playing: false,
    error: '',
    inspectedCell: /** @type {{ row: number, col: number } | null} */ (null),
  };
}

/**
 * @returns {AlgorithmFamily}
 */
function initialFamily() {
  return 'dp';
}

/**
 * @typedef {Object} AlgorithmDesignStore
 * @property {AlgorithmFamily} family
 * @property {string} algoId
 * @property {InputMap} inputByAlgo
 * @property {FormMap} formByAlgo
 * @property {Step[]} steps
 * @property {number} stepIdx
 * @property {boolean} playing
 * @property {number} speed
 * @property {string} lang
 * @property {string} error
 * @property {boolean} codeOpen
 * @property {{ row: number, col: number } | null} inspectedCell
 */

export interface AlgorithmDesignStoreState {
  family: string;
  inputByAlgo?: Record<string, { capacity?: number; amount?: number; [key: string]: unknown }>;
  algoId: string;
  formByAlgo: Record<string, Record<string, string>>;
  steps: Array<{ msg?: string; msgKey?: string; msgParams?: Record<string, unknown>; phase?: string; kind?: string; recurrenceText?: string; summary?: string; metrics?: { selectedCount?: number; totalCount?: number; lastEnd?: number | null; usedWeight?: number; capacity?: number; totalValue?: number; coinCount?: number; remaining?: number; [key: string]: unknown }; rowLabels?: unknown[]; colLabels?: unknown[]; dp?: { phase?: string; recurrenceText?: string; summary?: string; [key: string]: unknown }; greedy?: { kind?: string; phase?: string; optimalComparison?: { greedyCount?: number; optimalCount?: number; isOptimal?: boolean; [key: string]: unknown }; metrics?: { selectedCount?: number; totalCount?: number; lastEnd?: number | null; usedWeight?: number; capacity?: number; totalValue?: number; coinCount?: number; remaining?: number; totalWeight?: number; maxCapacity?: number; usedCoins?: number; target?: number; [key: string]: unknown }; [key: string]: unknown }; result?: Record<string, unknown>; optimalComparison?: { greedyCount?: number; optimalCount?: number; isOptimal?: boolean; [key: string]: unknown }; [key: string]: unknown }>;
  stepIdx: number;
  playing: boolean;
  speed: number;
  lang: string;
  codeOpen: boolean;
  error: string | { key?: string; params?: Record<string, unknown>; msg?: string } | null;
  inspectedCell: Record<string, unknown> | null;
  load: (family: string, requestedId?: string | null) => void;
  selectAlgo: (id: string) => boolean;
  setFormField: (field: string, value: string) => void;
  applyForm: () => boolean;
  resetDefaults: () => void;
  loadCoinPreset: (preset: string | { coins: readonly number[]; amount: number }) => void;
  togglePlay: () => void;
  prev: () => void;
  next: () => void;
  seek: (index: number) => void;
  resetPlayback: () => void;
  jumpToTraceback: () => void;
  setSpeed: (speed: number) => void;
  setLang: (lang: string) => void;
  setCodeOpen: (open: boolean) => void;
  setInspectedCell: (cell: Record<string, unknown> | null) => void;
  [key: string]: unknown;
}

export const useAlgorithmDesignStore = create<AlgorithmDesignStoreState>((set, get) => ({
  ...createFamilyState(initialFamily(), undefined),
  speed: DEFAULT_SPEED,
  lang: readStoredCodeLang(),
  codeOpen: false,

  /**
   * Mount/route-family hydration. Invalid deep-link ids fall back to the
   * family default without rewriting the URL (legacy behaviour).
   *
   * @param {AlgorithmFamily} family
   * @param {string | null} [requestedId]
   */
  load: (family, requestedId = null) => {
    if (!FAMILY_STRATEGIES[family]) return;
    set({ ...createFamilyState(family, requestedId), speed: DEFAULT_SPEED, codeOpen: false });
  },

  /**
   * @param {string} id
   * @returns {boolean}
   */
  selectAlgo: (id) => {
    const state = get();
    const strategy = FAMILY_STRATEGIES[state.family]?.[id];
    if (!strategy) return false;
    set({
      algoId: id,
      steps: /** @type {Step[]} */ (strategy.generateSteps(state.inputByAlgo[id])),
      stepIdx: 0,
      playing: false,
      error: '',
      inspectedCell: null,
    });
    return true;
  },

  /**
   * @param {string} field
   * @param {string} value
   */
  setFormField: (field, value) => set((state) => ({
    formByAlgo: {
      ...state.formByAlgo,
      [state.algoId]: { ...state.formByAlgo[state.algoId], [field]: value },
    },
  })),

  /**
   * Validates the active form, regenerates the trace and restarts playback.
   *
   * @returns {boolean}
   */
  applyForm: () => {
    const state = get();
    const parsed = parseForm(state.algoId, state.formByAlgo[state.algoId] ?? {});
    if ('errorKey' in parsed) {
      set({ error: parsed.errorKey });
      return false;
    }

    try {
      const steps = FAMILY_STRATEGIES[state.family][state.algoId].generateSteps(parsed.input);
      set({
        inputByAlgo: { ...((state.inputByAlgo ?? {}) as Record<string, { capacity?: number; amount?: number; [key: string]: unknown }>), [state.algoId]: parsed.input },
        steps,
        stepIdx: 0,
        playing: false,
        error: '',
        inspectedCell: null,
      });
      return true;
    } catch {
      set({ error: 'errors.invalidInput' });
      return false;
    }
  },

  /** Restores the active algorithm's default input and trace. */
  resetDefaults: () => {
    const state = get();
    const strategy = FAMILY_STRATEGIES[state.family][state.algoId];
    const input = /** @type {Record<string, any>} */ (strategy.defaultInput());
    set({
      inputByAlgo: { ...((state.inputByAlgo ?? {}) as Record<string, { capacity?: number; amount?: number; [key: string]: unknown }>), [state.algoId]: input },
      formByAlgo: { ...state.formByAlgo, [state.algoId]: formFromInput(state.algoId, input) },
      steps: /** @type {Step[]} */ (strategy.generateSteps(input)),
      stepIdx: 0,
      playing: false,
      error: '',
      inspectedCell: null,
    });
  },

  /**
   * Loads a coin preset. Only the active greedy coin algorithm re-traces.
   *
   * @param {{ coins: number[], amount: number }} preset
   */
  loadCoinPreset: (preset) => {
    const state = get();
    const input = { coins: [...(typeof preset === "string" ? [] : preset.coins)], amount: (typeof preset === "string" ? 0 : preset.amount) };
    const next = {
      inputByAlgo: { ...((state.inputByAlgo ?? {}) as Record<string, { capacity?: number; amount?: number; [key: string]: unknown }>), 'greedy-coin-change': input },
      formByAlgo: {
        ...state.formByAlgo,
        'greedy-coin-change': formFromInput('greedy-coin-change', input),
      },
      error: '',
      stepIdx: 0,
      playing: false,
    };

    if (state.algoId === 'greedy-coin-change') {
      set({
        ...next,
        steps: /** @type {Step[]} */ (
          FAMILY_STRATEGIES.greedy['greedy-coin-change'].generateSteps(input)
        ),
        inspectedCell: null,
      });
      return;
    }
    set(next);
  },

  togglePlay: () => {
    const { playing, stepIdx, steps } = get();
    if (!steps.length) return;
    if (!playing && stepIdx >= steps.length - 1) {
      set({ stepIdx: 0, playing: true });
      return;
    }
    set({ playing: !playing });
  },

  prev: () => {
    const { stepIdx } = get();
    set({ playing: false, stepIdx: Math.max(0, stepIdx - 1) });
  },

  next: () => {
    const { stepIdx, steps } = get();
    set({ playing: false, stepIdx: Math.min(steps.length - 1, stepIdx + 1) });
  },

  /** @param {number} index */
  seek: (index) => {
    const { steps } = get();
    if (!steps.length) return;
    set({ stepIdx: Math.min(steps.length - 1, Math.max(0, index)), playing: false });
  },

  resetPlayback: () => set({ playing: false, stepIdx: 0 }),

  /** Jumps to the first traceback step when the active trace has one. */
  jumpToTraceback: () => {
    const index = get().steps.findIndex((step) => step.dp?.phase === 'traceback');
    if (index < 0) return;
    set({ stepIdx: index, playing: false });
  },

  /** @param {number} speed */
  setSpeed: (speed) => {
    if (!SPEED_OPTIONS.includes(speed)) return;
    set({ speed });
  },

  /** @param {string} lang */
  setLang: (lang) => {
    if (!VALID_LANGS.includes(lang)) return;
    persistCodeLang(lang);
    set({ lang });
  },

  /** @param {boolean} open */
  setCodeOpen: (open) => set({ codeOpen: Boolean(open) }),

  /** @param {{ row: number, col: number } | null} cell */
  setInspectedCell: (cell) => set({ inspectedCell: cell }),
}));

/** @returns {AlgorithmStrategy} */
export function activeStrategy() {
  const { family, algoId } = useAlgorithmDesignStore.getState();
  return FAMILY_STRATEGIES[family][algoId];
}

export default useAlgorithmDesignStore;
