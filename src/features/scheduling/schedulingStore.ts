// @ts-check

// ── Scheduling store ────────────────────────────────────────────────────────
// Owns every piece of data and playback state for the CPU scheduling page:
// per-algorithm inputs and drafts, generated traces, playback, the selected
// process, the code language and the 2D/3D choice. Components only select.

import { create } from 'zustand';
import {
  SCHEDULERS,
  SCHEDULER_IDS,
  cloneInput,
  generateRandomWorkload,
} from './engine/index';
import {
  MAX_PROCESSES,
  PROCESS_COUNTS,
  inputToDraft,
  nextPid,
  validateDraft,
  validateOptions,
} from './utils/input';
import { readStoredViewMode, storeViewMode } from './utils/capabilities';

/** Playback multipliers offered by the shared dock. */
export const SPEED_OPTIONS = Object.freeze([0.5, 1, 2]);

/** Milliseconds between steps for each multiplier. */
export const SPEED_DELAYS = Object.freeze({ 0.5: 1100, 1: 650, 2: 320 });

/** Step delay used with `prefers-reduced-motion`. */
export const REDUCED_MOTION_DELAY = 260;

const LANG_STORAGE_KEY = 'fcai_visualizer_lang';
const VALID_LANGS = Object.freeze(['js', 'python', 'cpp', 'java', 'csharp']);

/** @typedef {import('./utils/input').Draft} Draft */
/** @typedef {import('./utils/input').InputError} InputError */
/** @typedef {'2d'|'3d'} ViewMode */

/** @returns {Record<string, any>} */
function initialInputs() {
  return Object.fromEntries(SCHEDULER_IDS.map((id) => [id, SCHEDULERS[id].defaultInput()]));
}

/** @param {Record<string, any>} inputs */
function initialDrafts(inputs) {
  return Object.fromEntries(SCHEDULER_IDS.map((id) => [id, inputToDraft(inputs[id])]));
}

/** @param {Record<string, any>} inputs */
function initialSteps(inputs) {
  return Object.fromEntries(SCHEDULER_IDS.map((id) => [id, SCHEDULERS[id].generateSteps(inputs[id])]));
}

function readStoredLang() {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored && VALID_LANGS.includes(stored)) return stored;
  } catch { /* storage disabled */ }
  return 'js';
}

const startInputs = initialInputs();

export interface SchedulingStoreState {
  algoId: string;
  inputsByAlgo: Record<string, { processes: Array<Record<string, unknown>>; [key: string]: unknown }>;
  draftsByAlgo: Record<string, { rows: Array<Record<string, unknown>>; processes?: Array<Record<string, unknown>>; [key: string]: unknown }>;
  stepsByAlgo: Record<string, Array<Record<string, unknown>>>;
  processCount: number;
  processCounts: readonly number[];
  maxProcesses: number;
  editorOpen: boolean;
  inputError: { key?: string; params?: Record<string, unknown>; msg?: string } | null;
  stepIdx: number;
  playing: boolean;
  speed: number;
  viewMode: string;
  selectedPid: string | null;
  lang: string;
  infoTab: string;
  threeDNotice: string | { key: string; retry?: boolean; [key: string]: unknown } | null;
  setAlgo: (id: string) => void;
  setProcessCount: (count: number) => void;
  randomize: (count?: number) => void;
  toggleEditor: () => void;
  setRowField: (rowIdx: number, field: string, value: string | number) => void;
  addProcess: () => void;
  removeProcess: (rowIdx: number) => void;
  setDraftOption: (field: string, raw: string | number) => void;
  setPreemptive: (preemptive: boolean) => void;
  applyDraft: () => boolean;
  setInputError: (error: { key?: string; params?: Record<string, unknown>; msg?: string } | null) => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seek: (index: number) => void;
  resetPlayback: () => void;
  jumpToEnd: () => void;
  setSpeed: (speed: number) => void;
  advanceTo: (index: number) => void;
  selectPid: (pid: string | null) => void;
  setLang: (lang: string) => void;
  setInfoTab: (tab: string) => void;
  setViewMode: (mode: string) => void;
  setThreeDNotice: (notice: string | { key: string; retry?: boolean; [key: string]: unknown } | null) => void;
  [key: string]: unknown;
}

export const useSchedulingStore = create<SchedulingStoreState>((set, get) => {
  /**
   * Commits an input for one algorithm: it becomes the new engine input, its
   * draft is rebuilt and its trace regenerated, and playback resets when that
   * algorithm is the visible one.
   * @param {string} algoId
   * @param {any} input
   */
  const commitInput = (algoId, input) => {
    const clean = cloneInput(input);
    const steps = SCHEDULERS[algoId].generateSteps(clean);
    const isActive = get().algoId === algoId;
    set((state) => ({
      inputsByAlgo: { ...state.inputsByAlgo, [algoId]: clean },
      draftsByAlgo: { ...state.draftsByAlgo, [algoId]: inputToDraft(clean) },
      stepsByAlgo: { ...state.stepsByAlgo, [algoId]: steps },
      ...(isActive ? { stepIdx: 0, playing: false, selectedPid: null } : {}),
      inputError: null,
    }));
  };

  /** @param {any} updater */
  const updateDraft = (updater) => {
    const { algoId, draftsByAlgo } = get();
    const current = draftsByAlgo[algoId];
    set({
      draftsByAlgo: { ...draftsByAlgo, [algoId]: updater(current) },
      inputError: null,
    });
  };

  return {
    // ── Data ────────────────────────────────────────────────────────────────
    /** @type {string} */
    algoId: 'fcfs',
    inputsByAlgo: startInputs,
    draftsByAlgo: initialDrafts(startInputs),
    stepsByAlgo: initialSteps(startInputs),
    processCount: 4,
    processCounts: PROCESS_COUNTS,
    maxProcesses: MAX_PROCESSES,
    editorOpen: false,
    /** @type {InputError|null} */
    inputError: null,

    // ── Playback / view ─────────────────────────────────────────────────────
    stepIdx: 0,
    playing: false,
    speed: 1,
    /** @type {ViewMode} */
    viewMode: readStoredViewMode(),
    /** @type {string|null} */
    selectedPid: null,
    lang: readStoredLang(),
    infoTab: 'overview',
    /** @type {{ key: string }|null} */
    threeDNotice: null,

    // ── Algorithm / workload ────────────────────────────────────────────────
    /** @param {string} id */
    setAlgo: (id) => {
      if (!SCHEDULERS[id] || id === get().algoId) return;
      set({ algoId: id, stepIdx: 0, playing: false, inputError: null, selectedPid: null });
    },

    /** @param {number} count */
    setProcessCount: (count) => {
      set({ processCount: count });
      get().randomize(count);
    },

    /** @param {number} [count] */
    randomize: (count) => {
      const { algoId, inputsByAlgo, processCount } = get();
      const current = inputsByAlgo[algoId];
      const generated = generateRandomWorkload(algoId, count ?? processCount, {
        quantum: current.quantum,
        preemptive: current.preemptive,
        mlfqQuanta: current.mlfqQuanta,
      });
      commitInput(algoId, generated);
    },

    toggleEditor: () => set((state) => ({ editorOpen: !state.editorOpen })),

    /** @param {number} rowIdx @param {string} field @param {any} value */
    setRowField: (rowIdx, field, value) => {
      updateDraft((draft) => ({
        ...draft,
        rows: draft.rows.map((row, i) => (i === rowIdx ? { ...row, [field]: value } : row)),
      }));
    },

    addProcess: () => {
      const { algoId, draftsByAlgo, maxProcesses } = get();
      const draft = draftsByAlgo[algoId];
      if (draft.rows.length >= maxProcesses) {
        set({ inputError: { key: 'errors.maxProcesses' } });
        return;
      }
      const lastArrival = Number.parseInt(String(draft.rows[draft.rows.length - 1]?.arrival ?? '0'), 10);
      const newRow = {
        pid: nextPid(draft.rows),
        arrival: String((Number.isFinite(lastArrival) ? lastArrival : 0) + 1),
        burst: '4',
        priority: String(Math.min(5, draft.rows.length + 1)),
        queue: draft.rows.length % 2,
      };
      updateDraft((current) => ({ ...current, rows: [...current.rows, newRow] }));
    },

    /** @param {number} rowIdx */
    removeProcess: (rowIdx) => {
      const { algoId, draftsByAlgo } = get();
      const draft = draftsByAlgo[algoId];
      if (draft.rows.length <= 1) {
        set({ inputError: { key: 'errors.minProcesses' } });
        return;
      }
      updateDraft((current) => ({
        ...current,
        rows: current.rows.filter((_, i) => i !== rowIdx),
      }));
    },

    /** @param {'quantum'|'mlfqQ0'|'mlfqQ1'} field @param {string} raw */
    setDraftOption: (field, raw) => {
      const { algoId, draftsByAlgo, inputsByAlgo } = get();
      const draft = { ...draftsByAlgo[algoId], [field]: raw };
      set({
        draftsByAlgo: { ...draftsByAlgo, [algoId]: draft },
        inputError: null,
      });

      const optionError = validateOptions(draft, algoId);
      if (optionError) return;

      const input = inputsByAlgo[algoId];
      if (field === 'quantum') {
        commitInput(algoId, { ...input, quantum: Number(raw) });
        return;
      }
      const q0 = field === 'mlfqQ0' ? Number(raw) : Number(draft.mlfqQ0);
      const q1 = field === 'mlfqQ1' ? Number(raw) : Number(draft.mlfqQ1);
      commitInput(algoId, { ...input, mlfqQuanta: [q0, q1] });
    },

    /** @param {boolean} preemptive */
    setPreemptive: (preemptive) => {
      const { algoId, inputsByAlgo } = get();
      commitInput(algoId, { ...inputsByAlgo[algoId], preemptive });
    },

    /** Validates and applies the visible draft. @returns {boolean} */
    applyDraft: () => {
      const { algoId, draftsByAlgo } = get();
      const draft = draftsByAlgo[algoId];
      const optionError = validateOptions(draft, algoId);
      if (optionError) {
        set({ inputError: optionError });
        return false;
      }
      const result = validateDraft(draft, algoId);
      if (!result.ok) {
        set({ inputError: result.error });
        return false;
      }
      commitInput(algoId, result.input);
      return true;
    },

    /** @param {InputError|null} error */
    setInputError: (error) => set({ inputError: error }),

    // ── Playback ────────────────────────────────────────────────────────────
    togglePlay: () => {
      const { algoId, stepsByAlgo, stepIdx, playing } = get();
      const total = stepsByAlgo[algoId].length;
      if (stepIdx >= total - 1) {
        set({ stepIdx: 0, playing: true, selectedPid: null });
        return;
      }
      set({ playing: !playing });
    },

    next: () => {
      const { algoId, stepsByAlgo, stepIdx } = get();
      const total = stepsByAlgo[algoId].length;
      set({ playing: false, stepIdx: Math.min(total - 1, stepIdx + 1) });
    },

    prev: () => {
      const { stepIdx } = get();
      set({ playing: false, stepIdx: Math.max(0, stepIdx - 1) });
    },

    /** @param {number} index */
    seek: (index) => {
      const { algoId, stepsByAlgo } = get();
      const total = stepsByAlgo[algoId].length;
      set({ playing: false, stepIdx: Math.max(0, Math.min(total - 1, index)) });
    },

    resetPlayback: () => set({ playing: false, stepIdx: 0, selectedPid: null }),

    jumpToEnd: () => {
      const { algoId, stepsByAlgo } = get();
      set({ playing: false, stepIdx: Math.max(0, stepsByAlgo[algoId].length - 1) });
    },

    /** @param {number} speed */
    setSpeed: (speed) => set({ speed }),

    /** @param {number} index Called by the playback timer. */
    advanceTo: (index) => {
      const { algoId, stepsByAlgo } = get();
      const total = stepsByAlgo[algoId].length;
      const nextIndex = Math.min(index, total - 1);
      set({ stepIdx: nextIndex, playing: nextIndex < total - 1 });
    },

    // ── Selection, language, view ───────────────────────────────────────────
    /** @param {string|null} pid */
    selectPid: (pid) => set((state) => ({ selectedPid: state.selectedPid === pid ? null : pid })),

    /** @param {string} lang */
    setLang: (lang) => {
      if (!VALID_LANGS.includes(lang)) return;
      try {
        localStorage.setItem(LANG_STORAGE_KEY, lang);
      } catch { /* storage disabled */ }
      set({ lang });
    },

    /** @param {'overview'|'compare'} tab */
    setInfoTab: (tab) => set({ infoTab: tab }),

    /** @param {ViewMode} mode */
    setViewMode: (mode) => {
      if (mode !== '2d' && mode !== '3d') return;
      storeViewMode(mode);
      set({ viewMode: mode, threeDNotice: null });
    },

    /** @param {{ key: string }|null} notice */
    setThreeDNotice: (notice) => set({ threeDNotice: notice }),
  };
});

/** @param {ReturnType<typeof useSchedulingStore.getState>} state */
export const selectActiveInput = (state) => state.inputsByAlgo[state.algoId];

/** @param {ReturnType<typeof useSchedulingStore.getState>} state */
export const selectActiveDraft = (state) => state.draftsByAlgo[state.algoId];

/** @param {ReturnType<typeof useSchedulingStore.getState>} state */
export const selectSteps = (state) => state.stepsByAlgo[state.algoId];

/**
 * The visible step, clamped to the trace.
 * @param {ReturnType<typeof useSchedulingStore.getState>} state
 */
export function selectStep(state) {
  const steps = state.stepsByAlgo[state.algoId];
  const index = Math.min(Math.max(0, state.stepIdx), Math.max(0, steps.length - 1));
  return steps[index] ?? steps[0] ?? null;
}
