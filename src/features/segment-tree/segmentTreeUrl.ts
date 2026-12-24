import {
  MAX_SEGMENT_ELEMENTS,
  SEGMENT_MODES,
  SEGMENT_OPERATIONS,
  SEGMENT_UPDATE_TYPES,
  SEGMENT_VALUE_LIMIT,
  nextPowerOfTwo,
} from './engine/segmentTree';
import type {
  SegmentMode,
  SegmentOperation,
  SegmentTag,
  SegmentUpdateType,
} from './engine/segmentTree';

export type SegmentTreeLinkSpeed = 'slow' | 'normal' | 'fast';

export function speedToSegmentLink(speed: number): SegmentTreeLinkSpeed {
  if (speed === 0.5) return 'slow';
  if (speed === 2) return 'fast';
  return 'normal';
}

export interface SegmentTreeUrlState {
  /** Array values before the active run (same name as the interval tree). */
  baseValues: number[];
  /** Pending lazy tags before the active run, rebuilt with createTreeFromTags. */
  baseTags: SegmentTag[];
  runOperation: SegmentOperation;
  runUpdateType: SegmentUpdateType;
  operation: SegmentOperation;
  updateType: SegmentUpdateType;
  mode: SegmentMode;
  lazy: boolean;
  query: { lo: number; hi: number } | null;
  point: { index: number; value: number } | null;
  range: { lo: number; hi: number; delta: number } | null;
  speed: SegmentTreeLinkSpeed;
  argsDraft: string;
  deltaDraft: string;
  stepIndex: number;
}

export type SegmentTreeUrlParseResult =
  | { kind: 'none' }
  | { kind: 'invalid' }
  | { kind: 'state'; state: SegmentTreeUrlState };

export const SEGMENT_TREE_URL_PARAM_KEYS = Object.freeze([
  'tree',
  'intervals',
  'operation',
  'run',
  'mode',
  'update',
  'runUpdate',
  'lazy',
  'tags',
  'speed',
  'draft',
  'deltaDraft',
  'step',
] as const);

const MAX_SEARCH_LENGTH = 64_000;
const SPEEDS: readonly SegmentTreeLinkSpeed[] = ['slow', 'normal', 'fast'];

function isOneOf<T extends string>(value: string | null, choices: readonly T[]): value is T {
  return value !== null && (choices as readonly string[]).includes(value);
}

function parseIntToken(token: string): number | null {
  if (!token.trim()) return null;
  const value = Number(token);
  if (!Number.isInteger(value) || Math.abs(value) > SEGMENT_VALUE_LIMIT) return null;
  return value;
}

function parseValues(params: URLSearchParams): number[] | null {
  const raw = params.getAll('tree');
  if (!raw.length) return [];
  const values: number[] = [];
  for (const entry of raw) {
    for (const token of entry.split(',')) {
      const value = parseIntToken(token);
      if (value === null) return null;
      values.push(value);
    }
  }
  if (values.length > MAX_SEGMENT_ELEMENTS) return null;
  return values;
}

function parseIntervals(params: URLSearchParams): number[] | null {
  const raw = params.getAll('intervals');
  if (!raw.length) return [];
  const tokens: string[] = [];
  for (const entry of raw) {
    for (const token of entry.split(',')) tokens.push(token);
  }
  const numbers: number[] = [];
  for (const token of tokens) {
    const value = parseIntToken(token);
    if (value === null) return null;
    numbers.push(value);
  }
  return numbers;
}

function parseTags(params: URLSearchParams, count: number): SegmentTag[] | null {
  if (!params.has('tags')) return [];
  const text = params.get('tags') ?? '';
  if (!text.trim()) return [];
  const tags: SegmentTag[] = [];
  const limit = 2 * nextPowerOfTwo(Math.max(1, count)) - 1;
  for (const entry of text.split(',')) {
    const [idText, deltaText] = entry.split(':');
    const id = parseIntToken(idText ?? '');
    const delta = parseIntToken(deltaText ?? '');
    if (id === null || delta === null || delta === 0) return null;
    if (id < 1 || id > limit) return null;
    tags.push({ id, delta });
  }
  return tags;
}

function parseLazy(params: URLSearchParams): boolean | null {
  if (!params.has('lazy')) return true;
  const value = params.get('lazy');
  if (value === '1' || value === 'on' || value === 'true') return true;
  if (value === '0' || value === 'off' || value === 'false') return false;
  return null;
}

export function parseSegmentTreeUrlState(search: string | URLSearchParams): SegmentTreeUrlParseResult {
  const searchText = search instanceof URLSearchParams ? search.toString() : search.replace(/^\?/u, '');
  if (searchText.length > MAX_SEARCH_LENGTH) return { kind: 'invalid' };
  const params = search instanceof URLSearchParams ? search : new URLSearchParams(searchText);
  if (!SEGMENT_TREE_URL_PARAM_KEYS.some((key) => params.has(key))) return { kind: 'none' };

  const baseValues = parseValues(params);
  const numbers = parseIntervals(params);
  const tags = baseValues === null ? null : parseTags(params, baseValues.length);
  const operation = params.get('operation');
  const run = params.has('run') ? params.get('run') : operation;
  const mode = params.get('mode') ?? 'sum';
  const update = params.get('update') ?? 'range';
  const runUpdate = params.has('runUpdate') ? params.get('runUpdate') : update;
  const lazy = parseLazy(params);
  const speed = params.get('speed') ?? 'normal';
  const stepValue = params.get('step') ?? '0';
  const stepIndex = Number(stepValue);

  if (
    baseValues === null
    || numbers === null
    || tags === null
    || !isOneOf(operation, SEGMENT_OPERATIONS)
    || !isOneOf(run, SEGMENT_OPERATIONS)
    || !isOneOf(mode, SEGMENT_MODES)
    || !isOneOf(update, SEGMENT_UPDATE_TYPES)
    || !isOneOf(runUpdate, SEGMENT_UPDATE_TYPES)
    || lazy === null
    || !isOneOf(speed, SPEEDS)
    || !Number.isSafeInteger(stepIndex)
    || stepIndex < -1
  ) {
    return { kind: 'invalid' };
  }

  if (run !== 'build') {
    if (!baseValues.length) return { kind: 'invalid' };
  }

  let query: SegmentTreeUrlState['query'] = null;
  let point: SegmentTreeUrlState['point'] = null;
  let range: SegmentTreeUrlState['range'] = null;
  if (run === 'query') {
    if (numbers.length !== 2) return { kind: 'invalid' };
    const [lo, hi] = numbers;
    if (lo > hi || lo < 0 || hi >= baseValues.length) return { kind: 'invalid' };
    query = { lo, hi };
  } else if (run === 'update' && runUpdate === 'point') {
    if (numbers.length !== 2) return { kind: 'invalid' };
    const [index, value] = numbers;
    if (index < 0 || index >= baseValues.length) return { kind: 'invalid' };
    point = { index, value };
  } else if (run === 'update' && runUpdate === 'range') {
    if (numbers.length !== 3) return { kind: 'invalid' };
    const [lo, hi, delta] = numbers;
    if (lo > hi || lo < 0 || hi >= baseValues.length) return { kind: 'invalid' };
    range = { lo, hi, delta };
  } else if (numbers.length !== 0) {
    return { kind: 'invalid' };
  }

  const argsDraft = params.get('draft') ?? defaultArgsDraft(run, runUpdate, query, point, range);
  const deltaDraft = params.get('deltaDraft') ?? (range ? String(range.delta) : '');
  return {
    kind: 'state',
    state: {
      baseValues,
      baseTags: tags,
      runOperation: run,
      runUpdateType: runUpdate,
      operation,
      updateType: update,
      mode,
      lazy,
      query,
      point,
      range,
      speed,
      argsDraft,
      deltaDraft,
      stepIndex,
    },
  };
}

function defaultArgsDraft(
  run: SegmentOperation,
  runUpdate: SegmentUpdateType,
  query: SegmentTreeUrlState['query'],
  point: SegmentTreeUrlState['point'],
  range: SegmentTreeUrlState['range'],
): string {
  if (run === 'query' && query) return `${query.lo}, ${query.hi}`;
  if (run === 'update' && runUpdate === 'point' && point) return `${point.index}, ${point.value}`;
  if (run === 'update' && runUpdate === 'range' && range) return `${range.lo}, ${range.hi}`;
  return '';
}

export function writeSegmentTreeUrlState(
  params: URLSearchParams,
  state: SegmentTreeUrlState | null,
): URLSearchParams {
  for (const key of SEGMENT_TREE_URL_PARAM_KEYS) params.delete(key);
  if (!state) return params;

  for (const value of state.baseValues) params.append('tree', String(value));
  if (state.runOperation === 'query' && state.query) {
    params.set('intervals', `${state.query.lo},${state.query.hi}`);
  } else if (state.runOperation === 'update' && state.runUpdateType === 'point' && state.point) {
    params.set('intervals', `${state.point.index},${state.point.value}`);
  } else if (state.runOperation === 'update' && state.runUpdateType === 'range' && state.range) {
    params.set('intervals', `${state.range.lo},${state.range.hi},${state.range.delta}`);
  }
  params.set('operation', state.operation);
  params.set('run', state.runOperation);
  params.set('mode', state.mode);
  params.set('update', state.updateType);
  params.set('runUpdate', state.runUpdateType);
  params.set('lazy', state.lazy ? '1' : '0');
  if (state.baseTags.length) {
    params.set('tags', state.baseTags.map((tag) => `${tag.id}:${tag.delta}`).join(','));
  }
  params.set('speed', state.speed);
  params.set('draft', state.argsDraft);
  params.set('deltaDraft', state.deltaDraft);
  params.set('step', String(state.stepIndex));
  return params;
}
