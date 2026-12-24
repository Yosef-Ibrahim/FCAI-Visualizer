import { create } from 'zustand';
import {
  buildTrace,
  compareRangeUpdate,
  createTreeFromTags,
  pointUpdateTrace,
  queryTrace,
  rangeUpdateTrace,
  tagsOf,
} from '../engine/segmentTree';
import type {
  CompareRangeResult,
  SegmentMode,
  SegmentOperation,
  SegmentSnapshot,
  SegmentStep,
  SegmentTag,
  SegmentUpdateType,
} from '../engine/segmentTree';
import { parseArgsInput, parseArrayInput } from '../utils/parsing';
import type { SegmentParseError } from '../utils/parsing';
import type {
  SegmentTreeLinkSpeed,
  SegmentTreeUrlState,
} from '../segmentTreeUrl';

export const SEGMENT_SPEED_OPTIONS = Object.freeze([0.5, 1, 2] as const);
export const SEGMENT_SPEED_DELAYS: Readonly<Record<number, number>> = Object.freeze({ 0.5: 900, 1: 620, 2: 320 });
export const DEFAULT_SEGMENT_SPEED = 1;

export const SAMPLE_ARRAY = Object.freeze([4, 2, 7, 1, 3, 6]);
export const SAMPLE_ARRAY_TEXT = '4, 2, 7, 1, 3, 6';
export const SAMPLE_ARGS_TEXT = '1, 4';
export const SAMPLE_DELTA_TEXT = '4';

export type SegmentCodeLang = 'js' | 'python' | 'cpp' | 'java' | 'csharp';

const LANG_STORAGE_KEY = 'fcai_visualizer_lang';
const VALID_LANGS: readonly SegmentCodeLang[] = Object.freeze(['js', 'python', 'cpp', 'java', 'csharp'] as const);

function isSegmentMode(value: string): value is SegmentMode {
  return value === 'sum' || value === 'min' || value === 'max';
}

function isSegmentOperation(value: string): value is SegmentOperation {
  return value === 'build' || value === 'query' || value === 'update';
}

function isSegmentUpdateType(value: string): value is SegmentUpdateType {
  return value === 'point' || value === 'range';
}

function isSegmentCodeLang(value: string): value is SegmentCodeLang {
  return (VALID_LANGS as readonly string[]).includes(value);
}

function readStoredCodeLang(): SegmentCodeLang {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored && isSegmentCodeLang(stored)) return stored;
  } catch {
    /* localStorage can be blocked */
  }
  return 'js';
}

function persistCodeLang(lang: SegmentCodeLang): void {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* ignore blocked storage */
  }
}

function speedFromLink(speed: SegmentTreeLinkSpeed): number {
  if (speed === 'slow') return 0.5;
  if (speed === 'fast') return 2;
  return 1;
}

export interface SegmentRunContext {
  baseValues: number[];
  baseTags: SegmentTag[];
  operation: SegmentOperation;
  updateType: SegmentUpdateType;
  query: { lo: number; hi: number } | null;
  point: { index: number; value: number } | null;
  range: { lo: number; hi: number; delta: number } | null;
}

export type SegmentNotice = SegmentParseError;

export interface SegmentTraceBundle {
  steps: SegmentStep[];
  tree: SegmentSnapshot;
  values: number[];
  compare: CompareRangeResult | null;
}

function executeContext(
  context: SegmentRunContext,
  mode: SegmentMode,
  lazyOn: boolean,
): SegmentTraceBundle {
  if (context.operation === 'build') {
    const result = buildTrace(context.baseValues, mode, lazyOn);
    return { steps: result.steps, tree: result.tree, values: result.values, compare: null };
  }
  const baseTree = createTreeFromTags(context.baseValues, context.baseTags, mode, lazyOn);
  if (context.operation === 'query' && context.query) {
    const result = queryTrace(baseTree, context.query.lo, context.query.hi, mode, lazyOn);
    return { steps: result.steps, tree: result.tree, values: result.values, compare: null };
  }
  if (context.operation === 'update' && context.updateType === 'point' && context.point) {
    const result = pointUpdateTrace(baseTree, context.point.index, context.point.value, mode, lazyOn);
    return { steps: result.steps, tree: result.tree, values: result.values, compare: null };
  }
  if (context.operation === 'update' && context.updateType === 'range' && context.range) {
    const result = rangeUpdateTrace(
      baseTree,
      context.range.lo,
      context.range.hi,
      context.range.delta,
      mode,
      lazyOn,
    );
    const compare = compareRangeUpdate(baseTree, context.range.lo, context.range.hi, context.range.delta, mode);
    return { steps: result.steps, tree: result.tree, values: result.values, compare };
  }
  const fallback = buildTrace(context.baseValues, mode, lazyOn);
  return { steps: fallback.steps, tree: fallback.tree, values: fallback.values, compare: null };
}

function initialBuild() {
  const values = [...SAMPLE_ARRAY];
  const result = buildTrace(values, 'sum', true);
  const context: SegmentRunContext = {
    baseValues: values,
    baseTags: [],
    operation: 'build',
    updateType: 'range',
    query: null,
    point: null,
    range: null,
  };
  return { values, result, context };
}

const INITIAL = initialBuild();

export interface SegmentTreeStoreState {
  arrayDraft: string;
  argsDraft: string;
  deltaDraft: string;
  values: number[];
  tree: SegmentSnapshot | null;
  steps: SegmentStep[];
  stepIdx: number;
  playing: boolean;
  speed: number;
  lang: SegmentCodeLang;
  operation: SegmentOperation;
  lastOp: SegmentOperation | '';
  updateType: SegmentUpdateType;
  mode: SegmentMode;
  lazyOn: boolean;
  compare: CompareRangeResult | null;
  runContext: SegmentRunContext | null;
  urlStateActive: boolean;
  notice: SegmentNotice | null;
  setArrayDraft: (text: string) => void;
  setArgsDraft: (text: string) => void;
  setDeltaDraft: (text: string) => void;
  setMode: (mode: string) => void;
  setOperation: (operation: string) => void;
  setUpdateType: (type: string) => void;
  setLazy: (on: boolean) => void;
  setSpeed: (speed: number) => void;
  setLang: (lang: string) => void;
  run: () => void;
  runSample: () => void;
  clearAll: () => void;
  restoreUrlState: (state: SegmentTreeUrlState) => void;
  togglePlay: () => void;
  prev: () => void;
  next: () => void;
  seek: (index: number) => void;
  resetPlayback: () => void;
}

export const useSegmentTreeStore = create<SegmentTreeStoreState>((set, get) => ({
  arrayDraft: SAMPLE_ARRAY_TEXT,
  argsDraft: SAMPLE_ARGS_TEXT,
  deltaDraft: SAMPLE_DELTA_TEXT,
  values: INITIAL.values,
  tree: INITIAL.result.tree,
  steps: INITIAL.result.steps,
  stepIdx: 0,
  playing: false,
  speed: DEFAULT_SEGMENT_SPEED,
  lang: readStoredCodeLang(),
  operation: 'build',
  lastOp: 'build',
  updateType: 'range',
  mode: 'sum',
  lazyOn: true,
  compare: null,
  runContext: INITIAL.context,
  urlStateActive: true,
  notice: null,

  setArrayDraft: (text) => {
    const parsed = parseArrayInput(text);
    if ('error' in parsed) {
      set({ arrayDraft: text, notice: parsed.error });
      return;
    }
    const { mode, lazyOn, updateType } = get();
    const result = buildTrace(parsed.values, mode, lazyOn);
    const context: SegmentRunContext = {
      baseValues: [...parsed.values],
      baseTags: [],
      operation: 'build',
      updateType,
      query: null,
      point: null,
      range: null,
    };
    set({
      arrayDraft: text,
      values: [...parsed.values],
      tree: result.tree,
      steps: result.steps,
      stepIdx: 0,
      playing: false,
      operation: 'build',
      lastOp: 'build',
      compare: null,
      runContext: context,
      urlStateActive: true,
      notice: null,
    });
  },

  setArgsDraft: (text) => set({ argsDraft: text, notice: null }),

  setDeltaDraft: (text) => set({ deltaDraft: text, notice: null }),

  setMode: (mode) => {
    if (!isSegmentMode(mode)) return;
    const state = get();
    if (mode === state.mode) return;
    if (!state.runContext) {
      set({ mode });
      return;
    }
    const bundle = executeContext(state.runContext, mode, state.lazyOn);
    set({
      mode,
      tree: bundle.tree,
      values: bundle.values,
      arrayDraft: bundle.values.length ? bundle.values.join(', ') : state.arrayDraft,
      steps: bundle.steps,
      stepIdx: bundle.steps.length ? 0 : -1,
      playing: false,
      compare: bundle.compare,
      lastOp: state.runContext.operation,
      notice: null,
    });
  },

  setLazy: (on) => {
    const state = get();
    const lazyOn = Boolean(on);
    if (lazyOn === state.lazyOn) return;
    if (!state.runContext) {
      set({ lazyOn });
      return;
    }
    const bundle = executeContext(state.runContext, state.mode, lazyOn);
    set({
      lazyOn,
      tree: bundle.tree,
      values: bundle.values,
      arrayDraft: bundle.values.length ? bundle.values.join(', ') : state.arrayDraft,
      steps: bundle.steps,
      stepIdx: bundle.steps.length ? 0 : -1,
      playing: false,
      compare: bundle.compare,
      lastOp: state.runContext.operation,
      notice: null,
    });
  },

  setOperation: (operation) => {
    if (!isSegmentOperation(operation)) return;
    const state = get();
    if (operation === state.operation) return;
    if (operation === 'build') {
      if (!state.values.length) {
        set({ operation, notice: null });
        return;
      }
      const result = buildTrace(state.values, state.mode, state.lazyOn);
      const context: SegmentRunContext = {
        baseValues: [...state.values],
        baseTags: [],
        operation: 'build',
        updateType: state.updateType,
        query: null,
        point: null,
        range: null,
      };
      set({
        operation,
        tree: result.tree,
        values: [...state.values],
        steps: result.steps,
        stepIdx: 0,
        playing: false,
        lastOp: 'build',
        compare: null,
        runContext: context,
        urlStateActive: true,
        notice: null,
      });
      return;
    }
    set({ operation, notice: null });
  },

  setUpdateType: (type) => {
    if (isSegmentUpdateType(type)) set({ updateType: type, notice: null });
  },

  setSpeed: (speed) => set({ speed }),

  setLang: (lang) => {
    if (!isSegmentCodeLang(lang)) return;
    persistCodeLang(lang);
    set({ lang });
  },

  run: () => {
    const state = get();
    if (!state.values.length || !state.tree) {
      set({ notice: { key: 'segmentTree:visualizer.notice.emptyInput' } });
      return;
    }
    if (state.operation === 'build') {
      const result = buildTrace(state.values, state.mode, state.lazyOn);
      const context: SegmentRunContext = {
        baseValues: [...state.values],
        baseTags: [],
        operation: 'build',
        updateType: state.updateType,
        query: null,
        point: null,
        range: null,
      };
      set({
        tree: result.tree,
        steps: result.steps,
        stepIdx: 0,
        playing: result.steps.length > 1,
        lastOp: 'build',
        compare: null,
        runContext: context,
        urlStateActive: true,
        notice: null,
      });
      return;
    }
    const parsed = parseArgsInput(
      state.operation,
      state.updateType,
      state.argsDraft,
      state.deltaDraft,
      state.values.length,
    );
    if ('error' in parsed) {
      set({ notice: parsed.error });
      return;
    }
    const baseValues = [...state.values];
    const baseTags = tagsOf(state.tree);
    let context: SegmentRunContext;
    if ('query' in parsed && parsed.query) {
      context = {
        baseValues,
        baseTags,
        operation: 'query',
        updateType: state.updateType,
        query: parsed.query,
        point: null,
        range: null,
      };
    } else if ('point' in parsed && parsed.point) {
      context = {
        baseValues,
        baseTags,
        operation: 'update',
        updateType: 'point',
        query: null,
        point: parsed.point,
        range: null,
      };
    } else if ('range' in parsed && parsed.range) {
      context = {
        baseValues,
        baseTags,
        operation: 'update',
        updateType: 'range',
        query: null,
        point: null,
        range: parsed.range,
      };
    } else {
      return;
    }
    const bundle = executeContext(context, state.mode, state.lazyOn);
    set({
      tree: bundle.tree,
      values: bundle.values,
      arrayDraft: bundle.values.join(', '),
      steps: bundle.steps,
      stepIdx: bundle.steps.length ? 0 : -1,
      playing: bundle.steps.length > 1,
      lastOp: context.operation,
      compare: bundle.compare,
      runContext: context,
      urlStateActive: true,
      notice: null,
    });
  },

  runSample: () => {
    const { mode, lazyOn, updateType } = get();
    const values = [...SAMPLE_ARRAY];
    const result = buildTrace(values, mode, lazyOn);
    const context: SegmentRunContext = {
      baseValues: values,
      baseTags: [],
      operation: 'build',
      updateType,
      query: null,
      point: null,
      range: null,
    };
    set({
      arrayDraft: SAMPLE_ARRAY_TEXT,
      argsDraft: SAMPLE_ARGS_TEXT,
      deltaDraft: SAMPLE_DELTA_TEXT,
      values,
      tree: result.tree,
      steps: result.steps,
      stepIdx: 0,
      playing: false,
      operation: 'build',
      lastOp: 'build',
      compare: null,
      runContext: context,
      urlStateActive: true,
      notice: null,
    });
  },

  clearAll: () => {
    set({
      arrayDraft: '',
      argsDraft: SAMPLE_ARGS_TEXT,
      deltaDraft: SAMPLE_DELTA_TEXT,
      values: [],
      tree: null,
      steps: [],
      stepIdx: -1,
      playing: false,
      compare: null,
      runContext: null,
      lastOp: '',
      urlStateActive: true,
      notice: null,
    });
  },

  restoreUrlState: (linkState) => {
    const baseValues = [...linkState.baseValues];
    const baseTags = linkState.baseTags.map((tag) => ({ ...tag }));
    let context: SegmentRunContext;
    if (linkState.runOperation === 'query' && linkState.query) {
      context = {
        baseValues,
        baseTags,
        operation: 'query',
        updateType: linkState.runUpdateType,
        query: { ...linkState.query },
        point: null,
        range: null,
      };
    } else if (linkState.runOperation === 'update' && linkState.runUpdateType === 'point' && linkState.point) {
      context = {
        baseValues,
        baseTags,
        operation: 'update',
        updateType: 'point',
        query: null,
        point: { ...linkState.point },
        range: null,
      };
    } else if (linkState.runOperation === 'update' && linkState.runUpdateType === 'range' && linkState.range) {
      context = {
        baseValues,
        baseTags,
        operation: 'update',
        updateType: 'range',
        query: null,
        point: null,
        range: { ...linkState.range },
      };
    } else {
      context = {
        baseValues,
        baseTags: [],
        operation: 'build',
        updateType: linkState.runUpdateType,
        query: null,
        point: null,
        range: null,
      };
    }
    const bundle = executeContext(context, linkState.mode, linkState.lazy);
    const reset = linkState.stepIndex === -1;
    const steps = reset ? [] : bundle.steps;
    const stepIdx = reset
      ? -1
      : bundle.steps.length
        ? Math.min(bundle.steps.length - 1, Math.max(0, linkState.stepIndex))
        : -1;
    set({
      arrayDraft: bundle.values.length ? bundle.values.join(', ') : baseValues.join(', '),
      argsDraft: linkState.argsDraft,
      deltaDraft: linkState.deltaDraft,
      values: bundle.values,
      tree: bundle.tree,
      steps,
      stepIdx,
      playing: false,
      speed: speedFromLink(linkState.speed),
      operation: linkState.operation,
      lastOp: context.operation,
      updateType: linkState.updateType,
      mode: linkState.mode,
      lazyOn: linkState.lazy,
      compare: bundle.compare,
      runContext: context,
      urlStateActive: true,
      notice: null,
    });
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
    if (!steps.length) return;
    set({ playing: false, stepIdx: Math.min(steps.length - 1, stepIdx + 1) });
  },

  seek: (index) => {
    const { steps } = get();
    if (!steps.length) return;
    const clamped = Math.min(steps.length - 1, Math.max(0, index));
    set({ stepIdx: clamped, playing: false });
  },

  resetPlayback: () => set({ steps: [], stepIdx: -1, playing: false }),
}));

export default useSegmentTreeStore;
