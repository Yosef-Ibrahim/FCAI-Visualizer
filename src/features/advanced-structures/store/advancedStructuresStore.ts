import { create } from 'zustand';
import { BLOOM_BITS, BLOOM_HASHES, runBloomFilter } from '../engine/bloomFilter';
import type { BloomResult, BloomSnapshot } from '../engine/bloomFilter';
import { parseOperations, runDisjointSets } from '../engine/disjointSets';
import type { DsuOperation, DsuResult, DsuSnapshot } from '../engine/disjointSets';
import { buildKd, queryKd } from '../engine/kdTree';
import type { KdSnapshot } from '../engine/kdTree';
import { buildRange, queryRange } from '../engine/rangeTree';
import type { RangeSnapshot } from '../engine/rangeTree';
import { parsePoints, parseRectangle } from '../engine/shared';
import type { Point, Rect } from '../engine/shared';

export type AdvTopic = 'range-tree' | 'kd-tree' | 'disjoint-sets' | 'bloom-filter';
export type AdvStep = RangeStep | KdStep | DsuStep | BloomStep;
export type AdvMode = 'build' | 'query';

import type { BloomStep } from '../engine/bloomFilter';
import type { DsuStep } from '../engine/disjointSets';
import type { KdStep } from '../engine/kdTree';
import type { RangeStep } from '../engine/rangeTree';

export const ADV_TOPICS: readonly AdvTopic[] = Object.freeze([
  'range-tree',
  'kd-tree',
  'disjoint-sets',
  'bloom-filter',
]);

export const ADV_TOPIC_SECTIONS: Record<AdvTopic, string> = Object.freeze({
  'range-tree': 'range',
  'kd-tree': 'kd',
  'disjoint-sets': 'dsu',
  'bloom-filter': 'bloom',
});

export const SPEED_OPTIONS: readonly number[] = Object.freeze([0.5, 1, 2]);
export const DEFAULT_SPEED = 1;
export const STEP_DELAYS: Record<number, number> = { 0.5: 1400, 1: 750, 2: 280 };

export const LECTURE_POINTS = '1,4; 2,7; 3,6; 4,8; 5,2; 6,3; 7,1; 8,5';
export const LECTURE_RECT = '0, 4, 5, 7.5';

export interface AdvPreset {
  labelKey: string;
  points?: string;
  rect?: string;
  count?: string;
  ops?: string;
  items?: string;
  query?: string;
}

const GRID_POINTS = '1,1; 2,3; 3,2; 4,6; 5,4; 6,7; 7,5; 8,8';
const SMALL_POINTS = '2,3; 4,7; 6,2; 8,5';

export const ADV_PRESETS: Record<AdvTopic, readonly AdvPreset[]> = Object.freeze({
  'range-tree': [
    { labelKey: 'presets.lecture', points: LECTURE_POINTS, rect: LECTURE_RECT },
    { labelKey: 'presets.grid', points: GRID_POINTS, rect: '2, 6, 2, 6' },
    { labelKey: 'presets.small', points: SMALL_POINTS, rect: '1, 5, 1, 6' },
  ],
  'kd-tree': [
    { labelKey: 'presets.lecture', points: LECTURE_POINTS, rect: LECTURE_RECT },
    { labelKey: 'presets.grid', points: GRID_POINTS, rect: '2, 6, 2, 6' },
    { labelKey: 'presets.small', points: SMALL_POINTS, rect: '1, 5, 1, 6' },
  ],
  'disjoint-sets': [
    { labelKey: 'presets.lecture', count: '5', ops: 'u 1 2; u 3 4; u 0 1; u 1 3; f 4; f 0' },
    { labelKey: 'presets.chain', count: '6', ops: 'u 0 1; u 1 2; u 2 3; u 3 4; u 4 5; f 5' },
    { labelKey: 'presets.mixed', count: '6', ops: 'u 0 5; u 4 2; u 3 1; u 5 2; u 1 4; f 3' },
  ],
  'bloom-filter': [
    { labelKey: 'presets.animals', items: 'cat, dog, bird', query: 'cow' },
    { labelKey: 'presets.words', items: 'milk, tea, cake, jam', query: 'tea' },
    { labelKey: 'presets.numbers', items: '10, 25, 42, 7', query: '99' },
  ],
});

export interface AdvFields {
  pointsDraft: string;
  rectDraft: string;
  countDraft: string;
  opsDraft: string;
  itemsDraft: string;
  queryDraft: string;
}

const DEFAULT_FIELDS: Record<AdvTopic, AdvFields> = {
  'range-tree': {
    pointsDraft: LECTURE_POINTS,
    rectDraft: LECTURE_RECT,
    countDraft: '5',
    opsDraft: 'u 1 2; u 3 4; u 0 1; u 1 3; f 4; f 0',
    itemsDraft: 'cat, dog, bird',
    queryDraft: 'cow',
  },
  'kd-tree': {
    pointsDraft: LECTURE_POINTS,
    rectDraft: LECTURE_RECT,
    countDraft: '5',
    opsDraft: 'u 1 2; u 3 4; u 0 1; u 1 3; f 4; f 0',
    itemsDraft: 'cat, dog, bird',
    queryDraft: 'cow',
  },
  'disjoint-sets': {
    pointsDraft: LECTURE_POINTS,
    rectDraft: LECTURE_RECT,
    countDraft: '5',
    opsDraft: 'u 1 2; u 3 4; u 0 1; u 1 3; f 4; f 0',
    itemsDraft: 'cat, dog, bird',
    queryDraft: 'cow',
  },
  'bloom-filter': {
    pointsDraft: LECTURE_POINTS,
    rectDraft: LECTURE_RECT,
    countDraft: '5',
    opsDraft: 'u 1 2; u 3 4; u 0 1; u 1 3; f 4; f 0',
    itemsDraft: 'cat, dog, bird',
    queryDraft: 'cow',
  },
};

export interface AdvancedStructuresState {
  topic: AdvTopic;
  isHydrated: boolean;
  mode: AdvMode;
  pointsDraft: string;
  rectDraft: string;
  countDraft: string;
  opsDraft: string;
  itemsDraft: string;
  queryDraft: string;
  range: { snapshot: RangeSnapshot | null; sortedX: Point[] };
  kd: { snapshot: KdSnapshot | null };
  dsu: { n: number; snapshot: DsuSnapshot | null; sets: number; height: number; operations: DsuOperation[] };
  bloom: { snapshot: BloomSnapshot | null; result: 'absent' | 'maybe' | null; query: string };
  rect: Rect | null;
  steps: AdvStep[];
  buildSteps: AdvStep[];
  stepIdx: number;
  playing: boolean;
  speed: number;
  error: string | null;
  queryError: string | null;
  codeOpen: boolean;
  load: (topic: AdvTopic) => void;
  setField: (field: keyof AdvFields, value: string) => void;
  runBuild: () => boolean;
  runQuery: () => boolean;
  selectPreset: (preset: AdvPreset) => boolean;
  backToBuild: () => void;
  setSpeed: (speed: number) => void;
  setCodeOpen: (open: boolean) => void;
  togglePlay: () => void;
  prev: () => void;
  next: () => void;
  seek: (index: number) => void;
  resetPlayback: () => void;
}

function topicPatch(topic: AdvTopic): Partial<AdvancedStructuresState> {
  return {
    topic,
    isHydrated: true,
    mode: 'build',
    ...DEFAULT_FIELDS[topic],
    range: { snapshot: null, sortedX: [] },
    kd: { snapshot: null },
    dsu: { n: 0, snapshot: null, sets: 0, height: 0, operations: [] },
    bloom: { snapshot: null, result: null, query: '' },
    rect: null,
    steps: [],
    buildSteps: [],
    stepIdx: 0,
    playing: false,
    error: null,
    queryError: null,
  };
}

export const useAdvancedStructuresStore = create<AdvancedStructuresState>((set, get) => ({
  topic: 'range-tree',
  isHydrated: false,
  mode: 'build',
  ...DEFAULT_FIELDS['range-tree'],
  range: { snapshot: null, sortedX: [] },
  kd: { snapshot: null },
  dsu: { n: 0, snapshot: null, sets: 0, height: 0, operations: [] },
  bloom: { snapshot: null, result: null, query: '' },
  rect: null,
  steps: [],
  buildSteps: [],
  stepIdx: 0,
  playing: false,
  speed: DEFAULT_SPEED,
  error: null,
  queryError: null,
  codeOpen: true,

  load: (topic) => {
    set(topicPatch(topic));
    get().runBuild();
  },

  setField: (field, value) => set({ [field]: value, error: null, queryError: null } as Partial<AdvancedStructuresState>),

  runBuild: () => {
    const state = get();
    if (state.topic === 'range-tree' || state.topic === 'kd-tree') {
      const parsed = parsePoints(state.pointsDraft);
      if (!parsed.ok) {
        set({ error: parsed.errorKey });
        return false;
      }
      const rectText = state.rectDraft.trim();
      const parsedRect = rectText ? parseRectangle(rectText) : null;
      const rect = parsedRect?.ok ? parsedRect.rect : null;
      const queryError = parsedRect && !parsedRect.ok ? parsedRect.errorKey : null;
      if (state.topic === 'range-tree') {
        const built = buildRange(parsed.points);
        set({
          range: { snapshot: built.snapshot, sortedX: built.sortedX },
          rect,
          mode: 'build',
          steps: built.steps,
          buildSteps: built.steps,
          stepIdx: 0,
          playing: built.steps.length > 1,
          error: null,
          queryError,
        });
      } else {
        const built = buildKd(parsed.points);
        set({
          kd: { snapshot: built.snapshot },
          rect,
          mode: 'build',
          steps: built.steps,
          buildSteps: built.steps,
          stepIdx: 0,
          playing: built.steps.length > 1,
          error: null,
          queryError,
        });
      }
      return true;
    }

    if (state.topic === 'disjoint-sets') {
      const result: DsuResult | { ok: false; errorKey: string } = runDisjointSets(state.countDraft, state.opsDraft);
      if (!result.ok) {
        set({ error: result.errorKey });
        return false;
      }
      set({
        dsu: { n: result.n, snapshot: result.snapshot, sets: result.sets, height: result.height, operations: result.operations },
        mode: 'build',
        steps: result.steps,
        buildSteps: result.steps,
        stepIdx: 0,
        playing: result.steps.length > 1,
        error: null,
        queryError: null,
      });
      return true;
    }

    const result: BloomResult | { ok: false; errorKey: string } = runBloomFilter(state.itemsDraft, state.queryDraft, BLOOM_BITS, BLOOM_HASHES);
    if (!result.ok) {
      set({ error: result.errorKey });
      return false;
    }
    set({
      bloom: { snapshot: result.snapshot, result: result.result, query: result.query },
      mode: 'build',
      steps: result.steps,
      buildSteps: result.steps,
      stepIdx: 0,
      playing: result.steps.length > 1,
      error: null,
      queryError: null,
    });
    return true;
  },

  runQuery: () => {
    const state = get();
    if (state.topic !== 'range-tree' && state.topic !== 'kd-tree') return false;
    const parsedRect = parseRectangle(state.rectDraft);
    if (!parsedRect.ok) {
      set({ queryError: parsedRect.errorKey });
      return false;
    }
    if (state.topic === 'range-tree') {
      const snapshot = state.range.snapshot;
      if (!snapshot) {
        set({ queryError: 'errors.pointsCount' });
        return false;
      }
      const result = queryRange(snapshot, parsedRect.rect);
      set({
        rect: parsedRect.rect,
        mode: 'query',
        steps: result.steps,
        stepIdx: 0,
        playing: result.steps.length > 1,
        queryError: null,
        error: null,
      });
      return true;
    }
    const snapshot = state.kd.snapshot;
    if (!snapshot) {
      set({ queryError: 'errors.pointsCount' });
      return false;
    }
    const result = queryKd(snapshot, parsedRect.rect);
    set({
      rect: parsedRect.rect,
      mode: 'query',
      steps: result.steps,
      stepIdx: 0,
      playing: result.steps.length > 1,
      queryError: null,
      error: null,
    });
    return true;
  },

  selectPreset: (preset) => {
    const patch: Partial<AdvancedStructuresState> = {};
    if (preset.points !== undefined) patch.pointsDraft = preset.points;
    if (preset.rect !== undefined) patch.rectDraft = preset.rect;
    if (preset.count !== undefined) patch.countDraft = preset.count;
    if (preset.ops !== undefined) patch.opsDraft = preset.ops;
    if (preset.items !== undefined) patch.itemsDraft = preset.items;
    if (preset.query !== undefined) patch.queryDraft = preset.query;
    set(patch);
    return get().runBuild();
  },

  backToBuild: () => {
    const { buildSteps } = get();
    set({
      mode: 'build',
      steps: buildSteps,
      stepIdx: Math.max(0, buildSteps.length - 1),
      playing: false,
      queryError: null,
    });
  },

  setSpeed: (speed) => {
    if (!SPEED_OPTIONS.includes(speed)) return;
    set({ speed });
  },

  setCodeOpen: (open) => set({ codeOpen: Boolean(open) }),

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

  seek: (index) => {
    const { steps } = get();
    if (!steps.length) return;
    set({ stepIdx: Math.min(steps.length - 1, Math.max(0, index)), playing: false });
  },

  resetPlayback: () => set({ playing: false, stepIdx: 0 }),
}));

export { parseOperations };

export default useAdvancedStructuresStore;
