import type { Interval, IntervalQueryMode, IntervalStrategy } from './engine/intervalTree';

export type IntervalTreeLinkOperation = 'insert' | 'search' | 'delete';
export type IntervalTreeLinkTraversal = 'inorder' | 'preorder' | 'postorder' | 'breadth-first';
export type IntervalTreeLinkSpeed = 'slow' | 'normal' | 'fast';

export function speedToIntervalTreeLink(speed: number): IntervalTreeLinkSpeed {
  if (speed === 0.5) return 'slow';
  if (speed === 2) return 'fast';
  return 'normal';
}

export interface IntervalTreeUrlState {
  /** The insertion order used to build the tree before the active operation. */
  baseIntervals: Interval[];
  /** The interval(s) used by the active operation. */
  runIntervals: Interval[];
  runOperation: IntervalTreeLinkOperation;
  runQueryMode: IntervalQueryMode;
  /** Current controls, which can differ from the operation that made the trace. */
  operation: IntervalTreeLinkOperation;
  strategy: IntervalStrategy;
  queryMode: IntervalQueryMode;
  traversal: IntervalTreeLinkTraversal;
  speed: IntervalTreeLinkSpeed;
  draft: string;
  /** Zero-based playback index; -1 represents the reset/no-highlight state. */
  stepIndex: number;
}

export type IntervalTreeUrlParseResult =
  | { kind: 'none' }
  | { kind: 'invalid' }
  | { kind: 'state'; state: IntervalTreeUrlState };

export const INTERVAL_TREE_URL_PARAM_KEYS = Object.freeze([
  'tree',
  'intervals',
  'operation',
  'run',
  'strategy',
  'mode',
  'runMode',
  'traversal',
  'speed',
  'draft',
  'step',
] as const);

const MAX_RUN_INTERVALS = 12;
const MAX_BASE_INTERVALS = 1_000;
const MAX_SEARCH_LENGTH = 64_000;
const OPERATIONS: readonly IntervalTreeLinkOperation[] = ['insert', 'search', 'delete'];
const STRATEGIES: readonly IntervalStrategy[] = ['avl', 'red-black', 'unbalanced'];
const MODES: readonly IntervalQueryMode[] = ['all', 'first'];
const TRAVERSALS: readonly IntervalTreeLinkTraversal[] = ['inorder', 'preorder', 'postorder', 'breadth-first'];
const SPEEDS: readonly IntervalTreeLinkSpeed[] = ['slow', 'normal', 'fast'];

function parseOperation(value: string | null): IntervalTreeLinkOperation | null {
  if (value === 'overlap-search') return 'search';
  return value && (OPERATIONS as readonly string[]).includes(value)
    ? value as IntervalTreeLinkOperation
    : null;
}

function parsePair(value: string): Interval | null {
  const values = value.split(',');
  if (values.length !== 2 || !values[0].trim() || !values[1].trim()) return null;
  const start = Number(values[0]);
  const end = Number(values[1]);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end) return null;
  return { start, end };
}

function parsePairs(params: URLSearchParams, key: string, max: number): Interval[] | null {
  const values = params.getAll(key);
  if (!values.length || values.length > max) return null;
  const intervals: Interval[] = [];
  for (const value of values) {
    const interval = parsePair(value);
    if (!interval) return null;
    intervals.push(interval);
  }
  return intervals;
}

function isOneOf<T extends string>(value: string | null, choices: readonly T[]): value is T {
  return value !== null && (choices as readonly string[]).includes(value);
}

export function parseIntervalTreeUrlState(search: string | URLSearchParams): IntervalTreeUrlParseResult {
  const searchText = search instanceof URLSearchParams ? search.toString() : search.replace(/^\?/u, '');
  if (searchText.length > MAX_SEARCH_LENGTH) return { kind: 'invalid' };
  const params = search instanceof URLSearchParams ? search : new URLSearchParams(searchText);
  if (!INTERVAL_TREE_URL_PARAM_KEYS.some((key) => params.has(key))) return { kind: 'none' };

  const baseIntervals = params.has('tree')
    ? parsePairs(params, 'tree', MAX_BASE_INTERVALS)
    : [];
  const runIntervals = parsePairs(params, 'intervals', MAX_RUN_INTERVALS);
  const operation = params.has('operation') ? parseOperation(params.get('operation')) : null;
  const runOperation = params.has('run')
    ? parseOperation(params.get('run'))
    : operation;
  const selectedOperation = operation ?? runOperation;
  const strategy = params.get('strategy') ?? 'avl';
  const queryMode = params.get('mode') ?? 'all';
  const runQueryMode = params.get('runMode') ?? queryMode;
  const traversal = params.get('traversal') ?? 'inorder';
  const speed = params.get('speed') ?? 'normal';
  const stepValue = params.get('step') ?? '0';
  const stepIndex = Number(stepValue);

  if (
    baseIntervals === null
    || runIntervals === null
    || (params.has('operation') && !operation)
    || !selectedOperation
    || !runOperation
    || !isOneOf(strategy, STRATEGIES)
    || !isOneOf(queryMode, MODES)
    || !isOneOf(runQueryMode, MODES)
    || !isOneOf(traversal, TRAVERSALS)
    || !isOneOf(speed, SPEEDS)
    || !Number.isSafeInteger(stepIndex)
    || stepIndex < -1
    || (runOperation !== 'insert' && runIntervals.length !== 1)
  ) {
    return { kind: 'invalid' };
  }

  const draft = params.get('draft')
    ?? runIntervals.map(({ start, end }) => `${start}, ${end}`).join('\n');
  return {
    kind: 'state',
    state: {
      baseIntervals,
      runIntervals,
      runOperation,
      runQueryMode,
      operation: selectedOperation,
      strategy,
      queryMode,
      traversal,
      speed,
      draft,
      stepIndex,
    },
  };
}

export function writeIntervalTreeUrlState(
  params: URLSearchParams,
  state: IntervalTreeUrlState | null,
): URLSearchParams {
  for (const key of INTERVAL_TREE_URL_PARAM_KEYS) params.delete(key);
  if (!state) return params;

  for (const { start, end } of state.baseIntervals) params.append('tree', `${start},${end}`);
  for (const { start, end } of state.runIntervals) params.append('intervals', `${start},${end}`);
  params.set('operation', state.operation === 'search' ? 'overlap-search' : state.operation);
  params.set('run', state.runOperation === 'search' ? 'overlap-search' : state.runOperation);
  params.set('strategy', state.strategy);
  params.set('mode', state.queryMode);
  params.set('runMode', state.runQueryMode);
  params.set('traversal', state.traversal);
  params.set('speed', state.speed);
  params.set('draft', state.draft);
  params.set('step', String(state.stepIndex));
  return params;
}
