// @ts-check

// One store owns the Compare setup, the generated runs and playback. Parsing
// failures are stored as an i18n key so the page resolves them in the active
// locale; the hook only drives the timer.

import { create } from 'zustand';
import { getAlgorithm } from '../../application/AlgorithmRegistry';
import {
  GRAPH_PRESETS,
  GROUPS,
  INITIAL_GRAPH,
  INITIAL_INPUT,
  INITIAL_OPERATIONS,
  INITIAL_TREE,
  OPERATION_PRESETS,
  TREE_PRESETS,
} from './utils/config';
import {
  i18nError,
  parseGraph,
  parseOperations,
  parseTarget,
  parseValues,
  randomDistinctValues,
} from './utils/parsing';

/**
 * @typedef {{ key: string | null, params: Record<string, unknown> | null, message: string | null }} CompareError
 * @typedef {{ algorithm: any, steps: any[], input: any, target: number | null }} CompareRun
 */

/** @returns {any} */
export function initialCompareState() {
  return {
    groupKey: 'sorting',
    algoA: 'bubble',
    algoB: 'quick',
    input: INITIAL_INPUT,
    target: '35',
    graphInput: INITIAL_GRAPH,
    graphStart: 'A',
    operations: INITIAL_OPERATIONS,
    session: /** @type {CompareRun[] | null} */ (null),
    tick: 0,
    playing: false,
    speed: 3,
    error: /** @type {CompareError | null} */ (null),
  };
}

/** @param {unknown} problem @returns {CompareError} */
function errorPayload(problem) {
  const error = /** @type {any} */ (problem);
  return {
    key: typeof error?.i18nKey === 'string' ? error.i18nKey : null,
    params: error?.i18nParams ?? null,
    message: typeof error?.message === 'string' ? error.message : null,
  };
}

/** @param {any} group */
function isGraphGroup(group) {
  return group.input === 'graph';
}

/** @param {any} group */
function isOperationsGroup(group) {
  return group.input === 'operations';
}

/** @param {any} group */
function isTreeGroup(group) {
  return group.input === 'tree';
}

/** @param {string} groupKey */
function groupDefaults(groupKey) {
  const group = GROUPS[/** @type {keyof typeof GROUPS} */ (groupKey)];
  return { algoA: group.defaults[0], algoB: group.defaults[1] };
}

/** @param {any} state */
function totalOf(state) {
  return state.session ? Math.max(...state.session.map((/** @type {CompareRun} */ run) => run.steps.length)) : 0;
}

/** @param {string} id @param {any} engineInput @param {number | null} [target] @param {any} [recordInput] */
function generateRun(id, engineInput, target = null, recordInput = engineInput) {
  const algorithm = getAlgorithm(id);
  const steps = algorithm.generateSteps(engineInput);
  if (!steps.length) throw i18nError('errors.noSteps', { name: algorithm.name });
  return { algorithm, steps, input: recordInput, target };
}

export interface CompareStoreState {
  groupKey: string;
  algoA: string;
  algoB: string;
  input: string;
  target: string;
  graphInput: string;
  operations: string;
  playing: boolean;
  speed: number;
  tick: number;
  session: Array<{ algorithm: { id: string; name: string; [key: string]: unknown }; steps: Array<Record<string, unknown>>; input?: { nodes?: unknown[]; edges?: Array<[unknown, unknown, number]>; start?: unknown; join?: (sep?: string) => string; [key: string]: unknown }; target?: number | null; [key: string]: unknown }> | null;
  graphStart?: string;
  error: { key?: string; params?: Record<string, unknown>; msg?: string; message?: string; [key: string]: unknown } | null;
  invalidate: () => void;
  setGroup: (groupKey: string) => void;
  setAlgorithm: (side: 'A' | 'B', id: string) => void;
  setField: (field: string, value: string) => void;
  prepare: () => void;
  preset: (kind: string) => void;
  seek: (next: number) => void;
  togglePlay: () => void;
  advance: () => void;
  setSpeed: (speed: number) => void;
  reset: () => void;
  [key: string]: unknown;
}

export const useCompareStore = create<CompareStoreState>((set, get) => ({
  ...initialCompareState(),

  invalidate: () => set({ playing: false, session: null, tick: 0, error: null }),

  /** @param {string} groupKey */
  setGroup: (groupKey) => {
    const group = GROUPS[/** @type {keyof typeof GROUPS} */ (groupKey)];
    const defaults = groupDefaults(groupKey);
    let patch;
    if (isGraphGroup(group)) patch = { graphInput: INITIAL_GRAPH, graphStart: 'A' };
    else if (isOperationsGroup(group)) patch = { operations: INITIAL_OPERATIONS };
    else if (isTreeGroup(group)) patch = { input: INITIAL_TREE };
    else if (groupKey === 'searching') patch = { input: INITIAL_INPUT, target: '35' };
    else patch = { input: INITIAL_INPUT };
    set({ groupKey, ...defaults, playing: false, session: null, tick: 0, error: null, ...patch });
  },

  /** @param {'A' | 'B'} side @param {string} id */
  setAlgorithm: (side, id) => {
    set({ playing: false, session: null, tick: 0, error: null, ...(side === 'A' ? { algoA: id } : { algoB: id }) });
  },

  /** @param {'input' | 'target' | 'graphInput' | 'graphStart' | 'operations'} field @param {string} value */
  setField: (field, value) => {
    set({ playing: false, session: null, tick: 0, error: null, [field]: value });
  },

  prepare: () => {
    const state = get();
    const group = GROUPS[/** @type {keyof typeof GROUPS} */ (state.groupKey)];
    set({ playing: false, session: null, tick: 0, error: null });
    try {
      const pair = /** @type {[string, string]} */ ([state.algoA, state.algoB]);
      if (state.algoA === state.algoB) throw i18nError('errors.sameAlgo');

      if (isGraphGroup(group)) {
        const graph = parseGraph(state.graphInput, state.graphStart);
        const runs = pair.map((id) => {
          const algorithm = getAlgorithm(id);
          const inputCopy = {
            nodes: [...graph.nodes],
            edges: graph.edges.map((edge) => [...edge]),
            start: graph.start,
          };
          const steps = algorithm.generateSteps(inputCopy);
          if (!steps.length) throw i18nError('errors.noSteps', { name: algorithm.name });
          return { algorithm, steps, input: inputCopy, target: null };
        });
        set({ session: runs as unknown as CompareStoreState["session"] });
        return;
      }

      if (isOperationsGroup(group)) {
        const sharedOperations = parseOperations(state.operations);
        const runs = pair.map((id) => {
          const algorithm = getAlgorithm(id);
          const input = sharedOperations.map((operation) => ({ ...operation }));
          const steps = algorithm.generateSteps(input);
          if (!steps.length) throw i18nError('errors.noSteps', { name: algorithm.name });
          return { algorithm, steps, input, target: null };
        });
        set({ session: runs as unknown as CompareStoreState["session"] });
        return;
      }

      if (isTreeGroup(group)) {
        const values = parseValues(state.input, {
          max: 10, errorKey: 'errors.treeRange', maxValue: 99, valueKey: 'errors.treeValues',
        });
        const runs = pair.map((id) => generateRun(id, [...values]));
        set({ session: runs as unknown as CompareStoreState["session"] });
        return;
      }

      const values = parseValues(state.input, {
        max: 32, errorKey: 'errors.arrayRange', maxValue: 99, valueKey: 'errors.arrayValues',
      });
      const isSearching = group.category === 'searching';
      const searchTarget = isSearching ? parseTarget(state.target) : null;
      const sharedInput = isSearching ? [...values].sort((a, b) => a - b) : values;
      const runs = pair.map((id) => generateRun(
        id,
        isSearching ? { arr: [...sharedInput], target: searchTarget } : [...sharedInput],
        searchTarget,
        [...sharedInput],
      ));
      set({ session: runs as unknown as CompareStoreState["session"] });
    } catch (problem) {
      set({ error: errorPayload(problem) });
    }
  },

  /** @param {string} kind */
  preset: (kind) => {
    const state = get();
    const group = GROUPS[/** @type {keyof typeof GROUPS} */ (state.groupKey)];
    set({ playing: false, session: null, tick: 0, error: null });
    if (isGraphGroup(group)) {
      set({ graphInput: GRAPH_PRESETS[/** @type {keyof typeof GRAPH_PRESETS} */ (kind)] });
      return;
    }
    if (isOperationsGroup(group)) {
      set({ operations: OPERATION_PRESETS[/** @type {keyof typeof OPERATION_PRESETS} */ (kind)] });
      return;
    }
    if (isTreeGroup(group)) {
      set({ input: kind === 'Random' ? randomDistinctValues(7) : TREE_PRESETS[/** @type {keyof typeof TREE_PRESETS} */ (kind)] });
      return;
    }
    const values = kind === 'Duplicates'
      ? [30, 10, 30, 20, 10, 20, 30, 10]
      : kind === 'Random'
        ? Array.from({ length: 10 }, () => Math.floor(Math.random() * 90) + 10)
        : Array.from({ length: 10 }, (_, i) => (kind === 'Reversed' ? 10 - i : i + 1) * 8);
    set({ input: values.join(', ') });
  },

  /** @param {number} next */
  seek: (next) => {
    const total = totalOf(get());
    set({ playing: false, tick: Math.max(0, Math.min(total, next)) });
  },

  togglePlay: () => {
    const { session, tick, playing } = get();
    if (!session) return;
    const total = totalOf(get());
    if (tick >= total) set({ tick: 0, playing: true });
    else set({ playing: !playing });
  },

  advance: () => {
    const state = get();
    const total = totalOf(state);
    if (!state.session) return;
    set({ tick: Math.min(state.tick + 1, total) });
  },

  /** @param {number} speed */
  setSpeed: (speed) => set({ speed }),

  reset: () => set(initialCompareState()),
}));
