// @ts-check

import { create } from 'zustand';
import * as avlEngine from './engine/avl';
import * as bTreeEngine from './engine/bTree';
import * as bstEngine from './engine/bst';
import * as intervalTreeEngine from './engine/intervalTree';
import * as redBlackEngine from './engine/redBlack';
import * as trieEngine from './engine/trie';

export const TREE_TYPES = Object.freeze(['bst', 'avl', 'red-black', 'btree', 'trie', 'interval']);
export const BINARY_TYPES = Object.freeze(['bst', 'avl', 'red-black', 'interval']);
export const ORDERED_TYPES = Object.freeze(['bst', 'avl', 'red-black']);
export const TRAVERSALS = Object.freeze(['inorder', 'preorder', 'postorder', 'breadth-first']);
export const INTERVAL_QUERY_MODES = Object.freeze(['all', 'first']);

export const SPEED_OPTIONS = Object.freeze([0.5, 1, 2]);
export const SPEED_DELAYS = Object.freeze({ 0.5: 900, 1: 620, 2: 320 });
export const DEFAULT_SPEED = 1;

export const MAX_BATCH = 12;
export const MAX_WORD_LENGTH = 24;

export const SAMPLE_VALUES = Object.freeze({
  bst: '50, 30, 70, 20, 40, 60, 80',
  avl: '50, 30, 70, 20, 40, 60, 80',
  'red-black': '50, 30, 70, 20, 40, 60, 80',
  btree: '10, 20, 30, 40, 50, 60, 70',
  trie: 'car\ncart\ncat\ncare',
});

export const SAMPLE_INTERVALS = Object.freeze([
  Object.freeze({ start: 15, end: 20 }),
  Object.freeze({ start: 10, end: 30 }),
  Object.freeze({ start: 17, end: 19 }),
  Object.freeze({ start: 5, end: 20 }),
  Object.freeze({ start: 12, end: 15 }),
  Object.freeze({ start: 30, end: 40 }),
]);

const ENGINES = Object.freeze({
  bst: bstEngine,
  avl: avlEngine,
  'red-black': redBlackEngine,
  btree: bTreeEngine,
  trie: trieEngine,
});

const LANG_STORAGE_KEY = 'fcai_visualizer_lang';
const VALID_LANGS = Object.freeze(['js', 'python', 'cpp', 'java', 'csharp']);

function readStoredCodeLang() {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored && VALID_LANGS.includes(stored)) return stored;
  } catch {
    /* localStorage can be blocked */
  }
  return 'js';
}

function persistCodeLang(lang) {
  if (!VALID_LANGS.includes(lang)) return;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* ignore blocked storage */
  }
}

function emptyTree(type, order, intervalStrategy = 'avl') {
  if (type === 'btree') return bTreeEngine.createTree(order);
  if (type === 'interval') return intervalTreeEngine.createTree(intervalStrategy);
  return ENGINES[type].createTree();
}

function error(key: string, params?: Record<string, unknown>): TreeParseResult {
  return { error: { key, params } };
}

interface TreeParseResult { error?: { key: string; params?: Record<string, unknown> }; values?: number[]; words?: string[]; intervals?: Array<{ start: number; end: number }>; value?: string | number; }
function parseNumbers(input: string, type: string): TreeParseResult {
  const tokens = input.split(/[\s,;]+/u).map((token) => token.trim()).filter(Boolean);
  if (!tokens.length) return error('trees:visualizer.notice.emptyInput');
  if (tokens.length > MAX_BATCH) {
    return error('trees:visualizer.notice.tooManyValues', { count: MAX_BATCH });
  }
  const values = [];
  for (const token of tokens) {
    const value = Number(token);
    if (!Number.isFinite(value)) {
      return error('trees:visualizer.notice.invalidNumber', { value: token });
    }
    if (type === 'btree' && !Number.isSafeInteger(value)) {
      return error('trees:visualizer.notice.invalidInteger', { value: token });
    }
    values.push(value);
  }
  return { values };
}

function parseWords(input: string): TreeParseResult {
  const words = input.split(/\r?\n/u).map((word) => word.trim()).filter(Boolean);
  if (!words.length) return error('trees:visualizer.notice.emptyInput');
  if (words.length > MAX_BATCH) {
    return error('trees:visualizer.notice.tooManyValues', { count: MAX_BATCH });
  }
  for (const word of words) {
    if (/\s/u.test(word)) return error('trees:visualizer.notice.invalidWord', { value: word });
    if (Array.from(word).length > MAX_WORD_LENGTH) {
      return error('trees:visualizer.notice.wordTooLong', { value: word, count: MAX_WORD_LENGTH });
    }
  }
  return { words };
}

function parseIntervals(input: string, single = false): TreeParseResult {
  const lines = input.split(/\r?\n/u).map((line) => line.trim()).filter(Boolean);
  if (!lines.length) return error('trees:visualizer.notice.emptyInput');
  if (single && lines.length !== 1) return error('trees:visualizer.notice.singleInterval');
  if (!single && lines.length > MAX_BATCH) {
    return error('trees:visualizer.notice.tooManyValues', { count: MAX_BATCH });
  }
  const intervals = [];
  for (const line of lines) {
    const values = line.split(/[\s,;]+/u).filter(Boolean);
    if (values.length !== 2) {
      return error('trees:visualizer.notice.invalidIntervalFormat', { value: line });
    }
    const [start, end] = values.map(Number);
    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      return error('trees:visualizer.notice.invalidNumber', { value: line });
    }
    if (start > end) {
      return error('trees:visualizer.notice.invalidIntervalRange', { value: line });
    }
    intervals.push({ start, end });
  }
  return { intervals };
}

function singleValue(type, draft) {
  if (type === 'trie') {
    const parsed = parseWords(draft);
    if (parsed.error) return parsed;
    if (parsed.words.length !== 1) return error('trees:visualizer.notice.singleValue');
    return { value: parsed.words[0] };
  }
  const tokens = draft.split(/[\s,;]+/u).map((token) => token.trim()).filter(Boolean);
  if (!tokens.length) return error('trees:visualizer.notice.emptyInput');
  if (tokens.length !== 1) return error('trees:visualizer.notice.singleValue');
  const value = Number(tokens[0]);
  if (!Number.isFinite(value)) {
    return error('trees:visualizer.notice.invalidNumber', { value: tokens[0] });
  }
  if (type === 'btree' && !Number.isSafeInteger(value)) {
    return error('trees:visualizer.notice.invalidInteger', { value: tokens[0] });
  }
  return { value };
}

function insertBatch(type, tree, values) {
  const engine = ENGINES[type];
  let current = tree;
  const steps = [];
  for (const value of values) {
    const result = engine.insert(current, value);
    current = result.tree;
    steps.push(...result.steps);
  }
  return { tree: current, steps };
}

function searchOne(type, tree, value) {
  if (type === 'trie') {
    const result = trieEngine.searchWithSteps(tree, value);
    return { tree, steps: result.steps, found: result.found };
  }
  if (type === 'btree') {
    const result = bTreeEngine.search(tree, value);
    return { tree, steps: result.steps, found: result.found };
  }
  return { tree, steps: ENGINES[type].searchWithSteps(tree, value).steps };
}

function deleteOne(type, tree, value) {
  const engine = ENGINES[type];
  const result = engine.remove(tree, value);
  return { tree: result.tree, steps: result.steps, deleted: result.deleted };
}

/**
 * @typedef {{ key: string, params?: Record<string, unknown> } | null} TreeNotice
 */

export interface TreesStoreState {
  type: string;
  tree: unknown;
  steps: Array<Record<string, unknown>>;
  stepIdx: number;
  playing: boolean;
  speed: number;
  lang: string;
  inputDraft: string;
  operation: string;
  lastOp: string;
  bTreeOrder: number;
  traversal: string;
  intervalStrategy: string;
  intervalQueryMode: string;
  codeOpen: boolean;
  notice: { type?: string; key?: string; params?: Record<string, unknown>; msg?: string } | null;
  setType: (type: string) => void;
  setOperation: (operation: string) => void;
  setDraft: (text: string) => void;
  setSpeed: (speed: number) => void;
  setLang: (lang: string) => void;
  setBTreeOrder: (order: number) => void;
  setTraversal: (traversal: string) => void;
  setIntervalStrategy: (strategy: string) => void;
  setIntervalQueryMode: (mode: string) => void;
  setCodeOpen: (open: boolean) => void;
  run: () => void;
  runTraversal?: () => void;
  randomize?: () => void;
  clear?: () => void;
  play?: () => void;
  pause?: () => void;
  togglePlay: () => void;
  nextStep?: () => void;
  prevStep?: () => void;
  seek: (idx: number) => void;
  resetPlayback: () => void;
  initialize?: (type?: string) => void;
  clearTree: (...args: unknown[]) => unknown;
  next: (...args: unknown[]) => unknown;
  prev: (...args: unknown[]) => unknown;
  runOrdered: (direction: string) => void;
  runSample: (...args: unknown[]) => unknown;
  [key: string]: unknown;
}

export const useTreesStore = create<TreesStoreState>((set, get) => ({
  type: 'bst',
  tree: emptyTree('bst', bTreeEngine.BTREE_ORDER),
  steps: [],
  stepIdx: -1,
  playing: false,
  speed: DEFAULT_SPEED,
  lang: readStoredCodeLang(),
  inputDraft: '',
  operation: 'insert',
  lastOp: 'insert',
  bTreeOrder: bTreeEngine.BTREE_ORDER,
  traversal: 'inorder',
  intervalStrategy: 'avl',
  intervalQueryMode: 'all',
  codeOpen: false,
  notice: null,

  setType: (type) => {
    if (!TREE_TYPES.includes(type)) return;
    const state = get();
    if (type === state.type) return;
    set({
      type,
      tree: emptyTree(type, state.bTreeOrder, state.intervalStrategy),
      steps: [],
      stepIdx: -1,
      playing: false,
      inputDraft: '',
      operation: 'insert',
      lastOp: 'insert',
      notice: null,
    });
  },

  setOperation: (operation) => {
    if (!['insert', 'delete', 'search'].includes(operation)) return;
    set({ operation, notice: null });
  },

  setDraft: (text) => set({ inputDraft: text, notice: null }),

  setSpeed: (speed) => set({ speed }),

  setLang: (lang) => {
    if (!VALID_LANGS.includes(lang)) return;
    persistCodeLang(lang);
    set({ lang });
  },

  setBTreeOrder: (order) => {
    const limits = bTreeEngine.getBTreeLimits(order);
    set({
      bTreeOrder: limits.order,
      tree: bTreeEngine.createTree(limits.order),
      steps: [],
      stepIdx: -1,
      playing: false,
      notice: null,
    });
  },

  setTraversal: (traversal) => {
    if (TRAVERSALS.includes(traversal)) set({ traversal });
  },

  setIntervalStrategy: (strategy) => {
    if (!intervalTreeEngine.INTERVAL_STRATEGIES.includes(strategy)) return;
    const { type, tree } = get();
    if (type !== 'interval' || strategy === get().intervalStrategy) return;
    let rebuilt: unknown = intervalTreeEngine.createTree(strategy);
    const steps = [];
    for (const interval of intervalTreeEngine.inOrder(tree)) {
      const result: { tree?: unknown; steps: Array<Record<string, unknown>>; deleted?: boolean; found?: boolean; matches?: unknown[]; [key: string]: unknown } = intervalTreeEngine.insert(rebuilt, interval, strategy);
      rebuilt = result.tree;
      steps.push(...result.steps);
    }
    set({
      intervalStrategy: strategy,
      tree: rebuilt,
      steps,
      stepIdx: steps.length ? 0 : -1,
      playing: steps.length > 1,
      lastOp: 'insert',
      notice: null,
    });
  },

  setIntervalQueryMode: (mode) => {
    if (INTERVAL_QUERY_MODES.includes(mode)) set({ intervalQueryMode: mode });
  },

  setCodeOpen: (open) => set({ codeOpen: Boolean(open) }),

  run: () => {
    const { type, tree, inputDraft, operation, intervalStrategy, intervalQueryMode } = get();
    if (type === 'interval') {
      const parsed = parseIntervals(inputDraft, operation !== 'insert');
      if (parsed.error) {
        set({ notice: parsed.error });
        return;
      }
      if (operation === 'insert') {
        let nextTree = tree;
        const steps = [];
        for (const interval of parsed.intervals) {
          const result: { tree?: unknown; steps: Array<Record<string, unknown>>; deleted?: boolean; found?: boolean; matches?: unknown[]; [key: string]: unknown } = intervalTreeEngine.insert(nextTree, interval, intervalStrategy);
          nextTree = result.tree;
          steps.push(...result.steps);
        }
        set({
          tree: nextTree,
          steps,
          stepIdx: steps.length ? 0 : -1,
          playing: steps.length > 1,
          lastOp: 'insert',
          notice: null,
        });
        return;
      }
      const result: { tree?: unknown; steps: Array<Record<string, unknown>>; found?: boolean; deleted?: boolean; matches?: unknown[]; [key: string]: unknown } = operation === 'search'
        ? intervalTreeEngine.searchOverlaps(tree, parsed.intervals[0], intervalQueryMode)
        : intervalTreeEngine.remove(tree, parsed.intervals[0], intervalStrategy);
      set({
        tree: result.tree ?? tree,
        steps: result.steps,
        stepIdx: result.steps.length ? 0 : -1,
        playing: result.steps.length > 1,
        lastOp: operation,
        notice: operation === 'delete' && result.deleted === false
          ? {
            key: 'trees:visualizer.notice.notFound',
            params: { value: `[${parsed.intervals[0].start}, ${parsed.intervals[0].end}]` },
          }
          : null,
      });
      return;
    }
    if (operation === 'insert') {
      const parsed = type === 'trie' ? parseWords(inputDraft) : parseNumbers(inputDraft, type);
      if (parsed.error) {
        set({ notice: parsed.error });
        return;
      }
      const values = parsed.values ?? parsed.words;
      const result = insertBatch(type, tree, values);
      set({
        tree: result.tree,
        steps: result.steps,
        stepIdx: result.steps.length ? 0 : -1,
        playing: result.steps.length > 1,
        lastOp: 'insert',
        notice: null,
      });
      return;
    }

    const parsed = singleValue(type, inputDraft);
    if (parsed.error) {
      set({ notice: parsed.error });
      return;
    }
    const result: { tree?: unknown; steps: Array<Record<string, unknown>>; found?: boolean; deleted?: boolean; matches?: unknown[]; [key: string]: unknown } = operation === 'search'
      ? searchOne(type, tree, parsed.value)
      : type === 'btree'
        ? deleteOne('btree', tree, parsed.value)
        : deleteOne(type, tree, parsed.value);
    set({
      tree: result.tree ?? tree,
      steps: result.steps,
      stepIdx: result.steps.length ? 0 : -1,
      playing: result.steps.length > 1,
      lastOp: operation,
      notice: result.found === false
        ? { key: 'trees:visualizer.notice.notFound', params: { value: parsed.value } }
        : result.deleted === false
          ? { key: 'trees:visualizer.notice.notFound', params: { value: parsed.value } }
          : null,
    });
  },

  runSample: () => {
    const { type, bTreeOrder, intervalStrategy } = get();
    if (type === 'interval') {
      let tree = intervalTreeEngine.createTree(intervalStrategy);
      const steps = [];
      for (const interval of SAMPLE_INTERVALS) {
        const result: { tree?: unknown; steps: Array<Record<string, unknown>>; deleted?: boolean; found?: boolean; matches?: unknown[]; [key: string]: unknown } = intervalTreeEngine.insert(tree, interval, intervalStrategy);
        tree = result.tree as typeof tree;
        steps.push(...result.steps);
      }
      set({
        tree,
        steps,
        stepIdx: steps.length ? 0 : -1,
        playing: steps.length > 1,
        inputDraft: SAMPLE_INTERVALS.map((item) => `${item.start}, ${item.end}`).join('\n'),
        operation: 'insert',
        lastOp: 'insert',
        notice: null,
      });
      return;
    }
    const tree = emptyTree(type, bTreeOrder, intervalStrategy);
    const sample = SAMPLE_VALUES[type];
    const parsed = type === 'trie' ? parseWords(sample) : parseNumbers(sample, type);
    const values = parsed.values ?? parsed.words ?? [];
    const result = insertBatch(type, tree, values);
    set({
      tree: result.tree,
      steps: result.steps,
      stepIdx: result.steps.length ? 0 : -1,
      playing: result.steps.length > 1,
      inputDraft: sample,
      operation: 'insert',
      lastOp: 'insert',
      notice: null,
    });
  },

  runOrdered: (direction) => {
    const { type, tree, inputDraft } = get();
    if (!ORDERED_TYPES.includes(type)) return;
    const parsed = singleValue(type, inputDraft);
    if (parsed.error) {
      set({ notice: parsed.error });
      return;
    }
    const engine = ENGINES[type];
    const result = direction === 'predecessor'
      ? engine.predecessorWithSteps(tree, parsed.value)
      : engine.successorWithSteps(tree, parsed.value);
    set({
      steps: result.steps,
      stepIdx: result.steps.length ? 0 : -1,
      playing: result.steps.length > 1,
      lastOp: direction,
      notice: result.reason === 'absent'
        ? { key: 'trees:visualizer.notice.notFound', params: { value: parsed.value } }
        : null,
    });
  },

  clearTree: () => {
    const { type, bTreeOrder, intervalStrategy } = get();
    set({
      tree: emptyTree(type, bTreeOrder, intervalStrategy),
      steps: [],
      stepIdx: -1,
      playing: false,
      inputDraft: '',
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

export default useTreesStore;
