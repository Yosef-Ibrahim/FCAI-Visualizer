// @ts-check

import { create } from 'zustand';
import { GRAPH_VISUALIZER_ALGOS, runGraphAlgorithm } from './engine/index';
import {
  DEFAULT_NODE_COUNT,
  DEFAULT_WEIGHT,
  addEdge,
  clearEdges,
  createGraph,
  randomGraph,
  resizeGraph,
  setDirected as applyDirected,
  toEngineInput,
} from './utils/graphModel';

/** @typedef {import('./engine/steps').GraphStep} GraphStep */
/** @typedef {import('./utils/graphModel').GraphModel} GraphModel */
/** @typedef {{ type: 'error' | 'info', key: string }} GraphNotice */

const LANG_STORAGE_KEY = 'fcai_visualizer_lang';
const VALID_LANGS = Object.freeze(['js', 'python', 'cpp', 'java', 'csharp']);

/** Playback multipliers offered by the shared dock. */
export const SPEED_OPTIONS = Object.freeze([0.5, 1, 2]);

/** Milliseconds between steps at each multiplier. */
export const SPEED_DELAYS = Object.freeze({ 0.5: 1050, 1: 680, 2: 360 });

export const DEFAULT_SPEED = 1;
export const DEFAULT_ALGO = 'bfs';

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

/** @param {string} algo */
export function resolveAlgo(algo) {
  return GRAPH_VISUALIZER_ALGOS.includes(algo) ? algo : DEFAULT_ALGO;
}

/**
 * @typedef {Object} GraphsStore
 * @property {string} algo
 * @property {GraphModel} graph
 * @property {number} nodeCount
 * @property {number} weight
 * @property {number} start
 * @property {number | null} pendingSource
 * @property {GraphStep[]} steps
 * @property {number} stepIdx
 * @property {boolean} playing
 * @property {number} speed
 * @property {string} lang
 * @property {boolean} codeOpen
 * @property {GraphNotice | null} notice
 * @property {(algo: string) => void} setAlgo
 * @property {(count: number) => void} setNodeCount
 * @property {(weight: number) => void} setWeight
 * @property {(start: number) => void} setStart
 * @property {(directed: boolean) => void} setDirected
 * @property {() => void} createNewGraph
 * @property {() => void} randomize
 * @property {() => void} clearAllEdges
 * @property {(id: number) => void} selectNode
 * @property {() => void} clearSelection
 * @property {() => void} run
 * @property {() => void} togglePlay
 * @property {() => void} prev
 * @property {() => void} next
 * @property {(index: number) => void} seek
 * @property {() => void} resetPlayback
 * @property {(speed: number) => void} setSpeed
 * @property {(lang: string) => void} setLang
 * @property {(open: boolean) => void} setCodeOpen
 * @property {() => void} resetAll
 */

/** @returns {GraphModel} */
function seedGraph() {
  return createGraph(DEFAULT_NODE_COUNT);
}

const INITIAL = {
  algo: DEFAULT_ALGO,
  graph: seedGraph(),
  nodeCount: DEFAULT_NODE_COUNT,
  weight: DEFAULT_WEIGHT,
  start: 0,
  pendingSource: null,
  steps: /** @type {GraphStep[]} */ ([]),
  stepIdx: -1,
  playing: false,
  speed: DEFAULT_SPEED,
  lang: 'js',
  codeOpen: false,
  notice: /** @type {GraphNotice | null} */ (null),
};

export interface GraphsStoreState {
  algo: string;
  graph: { nodes: Array<{ id: number; x?: number; y?: number; [key: string]: unknown }>; edges: Array<{ from: number; to: number; weight: number; [key: string]: unknown }>; directed: boolean; [key: string]: unknown };
  nodeCount: number;
  weight: number;
  start: number;
  pendingSource: number | null;
  steps: Array<{ order?: number[]; visited?: number[]; distances?: Record<string, number>; frontier?: unknown[]; mstEdges?: unknown[]; [key: string]: unknown }>;
  stepIdx: number;
  playing: boolean;
  speed: number;
  lang: string;
  codeOpen: boolean;
  notice: { type?: string; key?: string; params?: Record<string, unknown>; msg?: string } | null;
  setAlgo: (algo: string) => void;
  setNodeCount: (count: number) => void;
  setWeight: (weight: number) => void;
  setStart: (start: number) => void;
  setDirected: (directed: boolean) => void;
  toggleEdge?: (from: number, to: number) => void;
  clickNode?: (nodeId: number) => void;
  loadPreset?: (preset: string) => void;
  randomize?: () => void;
  clearEdges?: () => void;
  run: () => void;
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
  initialize?: (algo?: string) => void;
  clearAllEdges: (...args: unknown[]) => unknown;
  clearSelection: (...args: unknown[]) => unknown;
  createNewGraph: (...args: unknown[]) => unknown;
  next: (...args: unknown[]) => unknown;
  prev: (...args: unknown[]) => unknown;
  resetAll: (...args: unknown[]) => unknown;
  selectNode: (id: number) => void;
  [key: string]: unknown;
}

export const useGraphsStore = create<GraphsStoreState>((set, get) => ({
  ...INITIAL,
  lang: readStoredCodeLang(),

  /** @param {string} algo */
  setAlgo: (algo) => {
    const next = resolveAlgo(algo);
    if (next === get().algo) return;
    set({ algo: next, steps: [], stepIdx: -1, playing: false, notice: null });
  },

  /** @param {number} count */
  setNodeCount: (count) => {
    const current = get();
    const graph = resizeGraph(current.graph, count);
    const start = graph.nodes.some((node) => node.id === current.start) ? current.start : 0;
    set({
      nodeCount: graph.nodes.length,
      graph,
      start,
      pendingSource: null,
      steps: [],
      stepIdx: -1,
      playing: false,
      notice: null,
    });
  },

  /** @param {number} weight */
  setWeight: (weight) => {
    set({ weight: Number.isFinite(weight) ? Math.max(1, Math.min(99, Math.round(weight))) : DEFAULT_WEIGHT });
  },

  /** @param {number} start */
  setStart: (start) => {
    const { graph } = get();
    if (!graph.nodes.some((node) => node.id === start)) return;
    set({ start, steps: [], stepIdx: -1, playing: false });
  },

  /** @param {boolean} directed */
  setDirected: (directed) => {
    const current = get();
    set({
      graph: applyDirected(current.graph, directed),
      pendingSource: null,
      steps: [],
      stepIdx: -1,
      playing: false,
      notice: null,
    });
  },

  createNewGraph: () => {
    const { nodeCount, graph } = get();
    set({
      graph: createGraph(nodeCount, { directed: graph.directed }),
      start: 0,
      pendingSource: null,
      steps: [],
      stepIdx: -1,
      playing: false,
      notice: null,
    });
  },

  randomize: () => {
    const { nodeCount, graph } = get();
    set({
      graph: { ...randomGraph(nodeCount), directed: graph.directed },
      start: 0,
      pendingSource: null,
      steps: [],
      stepIdx: -1,
      playing: false,
      notice: null,
    });
  },

  clearAllEdges: () => {
    const current = get();
    set({
      graph: clearEdges(current.graph),
      pendingSource: null,
      steps: [],
      stepIdx: -1,
      playing: false,
      notice: null,
    });
  },

  /** @param {number} id */
  selectNode: (id) => {
    const current = get();
    if (current.pendingSource === null) {
      set({ pendingSource: id, notice: null });
      return;
    }

    const { graph, error } = addEdge(current.graph, current.pendingSource, id, current.weight);
    if (error === 'self') {
      set({ pendingSource: null, notice: { type: 'error', key: 'graphs:errors.selfLoop' } });
      return;
    }
    if (error === 'duplicate') {
      set({ pendingSource: null, notice: { type: 'error', key: 'graphs:errors.duplicateEdge' } });
      return;
    }

    set({
      graph,
      pendingSource: null,
      steps: [],
      stepIdx: -1,
      playing: false,
      notice: error ? { type: 'error', key: 'graphs:errors.invalidEdge' } : null,
    });
  },

  clearSelection: () => {
    set({ pendingSource: null });
  },

  run: () => {
    const current = get();
    if (current.graph.nodes.length === 0) {
      set({ notice: { type: 'error', key: 'graphs:errors.emptyGraph' } });
      return;
    }

    const steps = runGraphAlgorithm(
      current.algo,
      toEngineInput(current.graph),
      { start: current.start },
    );
    if (steps.length === 0) {
      set({ notice: { type: 'error', key: 'graphs:errors.noSteps' } });
      return;
    }

    set({
      steps,
      stepIdx: steps.length - 1,
      playing: false,
      pendingSource: null,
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

  /** @param {number} index */
  seek: (index) => {
    const { steps } = get();
    if (steps.length === 0) return;
    set({ playing: false, stepIdx: Math.max(0, Math.min(steps.length - 1, index)) });
  },

  resetPlayback: () => {
    set({ playing: false, stepIdx: -1 });
  },

  /** @param {number} speed */
  setSpeed: (speed) => {
    set({ speed });
  },

  /** @param {string} lang */
  setLang: (lang) => {
    if (!VALID_LANGS.includes(lang)) return;
    persistCodeLang(lang);
    set({ lang });
  },

  /** @param {boolean} open */
  setCodeOpen: (open) => {
    set({ codeOpen: open });
  },

  resetAll: () => {
    set({ ...INITIAL, graph: seedGraph(), lang: get().lang, steps: [], notice: null });
  },
}));

/**
 * The step the stage should render, or the initial graph state.
 *
 * @param {GraphsStore} state
 * @returns {GraphStep | null}
 */
export function selectStep(state) {
  return state.stepIdx >= 0 && state.steps[state.stepIdx] ? state.steps[state.stepIdx] : null;
}
