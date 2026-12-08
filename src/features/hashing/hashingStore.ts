import type { HashTableState } from './engine/table';
// @ts-check

import { create } from 'zustand';
import {
  DEFAULT_TABLE_SIZE,
  HASH_OPS,
  clear,
  createTable,
  formatHashFormula,
  getMetrics,
  insert,
  loadSample,
  remove,
  resetTable,
  resize,
  search,
  snapshotBuckets,
} from './engine/index';

/**
 * @typedef {import('./engine/table').HashTableState} HashTableState
 * @typedef {import('./engine/table').HashStep} HashStep
 * @typedef {{ type: 'error' | 'success', key: string }} HashingNotice
 */

const LANG_STORAGE_KEY = 'fcai_visualizer_lang';
const VALID_LANGS = Object.freeze(['js', 'python', 'cpp', 'java', 'csharp']);

/** Playback multipliers offered by the shared dock. */
export const SPEED_OPTIONS = Object.freeze([0.5, 1, 2]);

/** Milliseconds between steps at each multiplier (legacy hashing timing). */
export const SPEED_DELAYS = Object.freeze({ 0.5: 1050, 1: 680, 2: 360 });

export const DEFAULT_SPEED = 1;

/**
 * @returns {string}
 */
function readStoredCodeLang() {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored && VALID_LANGS.includes(stored)) return stored;
  } catch {
    /* localStorage can be blocked */
  }
  return 'js';
}

/**
 * @param {string} lang
 */
function persistCodeLang(lang: string): void {
  if (!VALID_LANGS.includes(lang)) return;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* ignore blocked storage */
  }
}

/**
 * @typedef {Object} HashingStore
 * @property {string} strategy
 * @property {number} tableSize Current capacity (grows on rehash).
 * @property {HashTableState} table
 * @property {HashStep[]} steps
 * @property {number} stepIdx
 * @property {boolean} playing
 * @property {number} speed
 * @property {string} lang
 * @property {string} inputDraft
 * @property {string} operation
 * @property {string} lastOp
 * @property {boolean} codeOpen
 * @property {HashingNotice | null} notice
 * @property {(strategy: string) => void} setStrategy
 * @property {(size: number) => void} setTableSize
 * @property {(operation: string) => void} setOperation
 * @property {(value: string) => void} setDraft
 * @property {(operation?: string) => void} runKeyOperation
 * @property {() => void} runRehash
 * @property {() => void} runSample
 * @property {() => void} clearTable
 * @property {() => void} togglePlay
 * @property {() => void} prev
 * @property {() => void} next
 * @property {(index: number) => void} seek
 * @property {() => void} resetPlayback
 * @property {(speed: number) => void} setSpeed
 * @property {(lang: string) => void} setLang
 * @property {(open: boolean) => void} setCodeOpen
 */

/**
 * @returns {HashTableState}
 */
function seedTable() {
  return createTable(DEFAULT_TABLE_SIZE, 'linear');
}

export interface HashingStoreState {
  strategy: string;
  tableSize: number;
  table: HashTableState;
  steps: Array<Record<string, unknown>>;
  stepIdx: number;
  playing: boolean;
  speed: number;
  lang: string;
  inputDraft: string;
  operation: string;
  lastOp: string;
  codeOpen: boolean;
  notice: { type?: string; key?: string; params?: Record<string, unknown>; msg?: string } | null;
  setStrategy: (strategy: string) => void;
  setTableSize: (size: number) => void;
  setOperation: (operation: string) => void;
  setDraft: (value: string) => void;
  runKeyOperation: (operation?: string, rawKey?: string | number) => unknown;
  runResize?: () => unknown;
  randomize?: () => void;
  clear?: () => void;
  play?: () => void;
  pause?: () => void;
  togglePlay: () => void;
  nextStep?: () => void;
  prevStep?: () => void;
  seek: (idx: number) => void;
  resetPlayback: () => void;
  setSpeed: (speed: number) => void;
  setLang: (lang: string) => void;
  setCodeOpen: (open: boolean) => void;
  initialize?: (strategy?: string) => void;
  clearTable: (...args: unknown[]) => unknown;
  next: (...args: unknown[]) => unknown;
  prev: (...args: unknown[]) => unknown;
  runRehash: (...args: unknown[]) => unknown;
  runSample: (...args: unknown[]) => unknown;
  [key: string]: unknown;
}

export const useHashingStore = create<HashingStoreState>((set, get) => ({
  strategy: 'linear',
  tableSize: DEFAULT_TABLE_SIZE,
  table: seedTable(),
  steps: [],
  stepIdx: -1,
  playing: false,
  speed: DEFAULT_SPEED,
  lang: readStoredCodeLang(),
  inputDraft: '',
  operation: 'insert',
  lastOp: 'insert',
  codeOpen: false,
  notice: null,

  /**
   * Switching the strategy clears the table (same as the legacy `setConfig`).
   *
   * @param {string} strategy
   */
  setStrategy: (strategy) => {
    const current = get();
    if (strategy === current.strategy) return;
    const table = resetTable(current.table, { strategy });
    set({
      strategy,
      table,
      tableSize: table.capacity,
      steps: [],
      stepIdx: -1,
      playing: false,
      notice: null,
    });
  },

  /**
   * @param {number} size
   */
  setTableSize: (size) => {
    const current = get();
    if (size === current.table.capacity) return;
    const table = resetTable(current.table, { capacity: size });
    set({
      table,
      tableSize: table.capacity,
      steps: [],
      stepIdx: -1,
      playing: false,
      notice: null,
    });
  },

  /**
   * @param {string} operation
   */
  setOperation: (operation) => {
    set({ operation, notice: null });
  },

  /**
   * @param {string} value
   */
  setDraft: (value) => {
    set({ inputDraft: value, notice: null });
  },

  /**
   * Runs insert/search/delete against the current table and shows the final
   * trace step (the dock can replay from the beginning).
   *
   * @param {string} [operation]
   */
  runKeyOperation: (operation) => {
    const current = get();
    const op = operation ?? current.operation;
    const action = op === 'delete' ? remove : op === 'search' ? search : insert;
    const result = action(current.table, current.inputDraft);

    if (!result.ok && result.steps.length === 0) {
      set({
        steps: [],
        stepIdx: -1,
        playing: false,
        notice: { type: 'error', key: result.errorKey },
      });
      return;
    }

    set({
      table: result.table,
      tableSize: result.table.capacity,
      steps: result.steps,
      stepIdx: result.steps.length - 1,
      playing: false,
      inputDraft: '',
      lastOp: HASH_OPS.includes(op) ? op : 'insert',
      operation: op,
      notice: null,
    });
  },

  runRehash: () => {
    const current = get();
    const result = resize(current.table);
    set({
      table: result.table,
      tableSize: result.table.capacity,
      steps: result.steps,
      stepIdx: result.steps.length - 1,
      playing: false,
      lastOp: 'rehash',
      notice: null,
    });
  },

  runSample: () => {
    const current = get();
    const result = loadSample(current.table);
    set({
      table: result.table,
      tableSize: result.table.capacity,
      steps: result.steps,
      stepIdx: result.steps.length - 1,
      playing: false,
      lastOp: 'insert',
      notice: null,
    });
  },

  clearTable: () => {
    const current = get();
    const result = clear(current.table);
    set({
      table: result.table,
      tableSize: result.table.capacity,
      steps: result.steps,
      stepIdx: result.steps.length - 1,
      playing: false,
      inputDraft: '',
      lastOp: 'insert',
      notice: null,
    });
  },

  togglePlay: () => {
    const { steps, stepIdx, playing } = get();
    if (steps.length === 0) return;
    if (stepIdx >= steps.length - 1) {
      set({ stepIdx: 0, playing: true });
      return;
    }
    set({ playing: !playing });
  },

  prev: () => {
    const { steps, stepIdx } = get();
    if (steps.length === 0) return;
    set({ playing: false, stepIdx: Math.max(0, stepIdx - 1) });
  },

  next: () => {
    const { steps, stepIdx } = get();
    if (steps.length === 0) return;
    set({ playing: false, stepIdx: Math.min(steps.length - 1, stepIdx + 1) });
  },

  /**
   * @param {number} index
   */
  seek: (index) => {
    const { steps } = get();
    if (steps.length === 0) return;
    set({
      playing: false,
      stepIdx: Math.max(0, Math.min(steps.length - 1, index)),
    });
  },

  resetPlayback: () => {
    set({ playing: false, stepIdx: -1 });
  },

  /**
   * @param {number} speed
   */
  setSpeed: (speed) => {
    set({ speed });
  },

  /**
   * @param {string} lang
   */
  setLang: (lang) => {
    if (!VALID_LANGS.includes(lang)) return;
    persistCodeLang(lang);
    set({ lang });
  },

  /**
   * @param {boolean} open
   */
  setCodeOpen: (open) => {
    set({ codeOpen: open });
  },
}));

/**
 * Resolves what the stage should render for the current playback position.
 *
 * @param {HashingStore} state
 * @returns {{ buckets: import('./engine/table').StepSnapshotBucket[], metrics: import('./engine/table').HashMetrics, step: HashStep | null, formula: string, capacity: number }}
 */
export function selectViewState(state: HashingStoreState) {
  const step = state.stepIdx >= 0 && state.steps[state.stepIdx] ? state.steps[state.stepIdx] : null;
  if (step) {
    return {
      buckets: step.buckets,
      metrics: step.metrics,
      step,
      formula: step.formula,
      capacity: (step.metrics as { capacity?: number } | undefined)?.capacity,
    };
  }
  return {
    buckets: snapshotBuckets(state.table),
    metrics: getMetrics(state.table),
    step: null,
    formula: formatHashFormula(state.strategy, null, state.table.capacity, 0),
    capacity: state.table.capacity,
  };
}
