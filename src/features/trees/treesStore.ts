import { create } from 'zustand';
import * as avlEngine from './engine/avl';
import * as bTreeEngine from './engine/bTree';
import * as bstEngine from './engine/bst';
import * as intervalTreeEngine from './engine/intervalTree';
import * as redBlackEngine from './engine/redBlack';
import * as trieEngine from './engine/trie';
import type { BinaryTree, OrderedDirection, TreeStep } from './engine/common';
import type { BTree, BTreeStep } from './engine/bTree';
import type {
  Interval,
  IntervalQueryMode,
  IntervalStrategy,
  IntervalTree,
  IntervalTreeStep,
} from './engine/intervalTree';
import type { Trie, TrieStep } from './engine/trie';

export const TREE_TYPES = Object.freeze(['bst', 'avl', 'red-black', 'btree', 'trie', 'interval'] as const);
export const BINARY_TYPES = Object.freeze(['bst', 'avl', 'red-black', 'interval'] as const);
export const ORDERED_TYPES = Object.freeze(['bst', 'avl', 'red-black'] as const);
export const TRAVERSALS = Object.freeze(['inorder', 'preorder', 'postorder', 'breadth-first'] as const);
export const INTERVAL_QUERY_MODES = Object.freeze(['all', 'first'] as const);

export type TreeVisualizerType = (typeof TREE_TYPES)[number];
export type OrderedTreeType = (typeof ORDERED_TYPES)[number];
export type TreeOperation = 'insert' | 'delete' | 'search';
export type TreeTraversal = (typeof TRAVERSALS)[number];
export type TreeCodeLang = 'js' | 'python' | 'cpp' | 'java' | 'csharp';
export type AnyTreeState = BinaryTree | BTree | Trie | IntervalTree;
export type AnyTreeStep = TreeStep | BTreeStep | TrieStep | IntervalTreeStep;
export type TreeNotice = { key: string; params?: Record<string, unknown> } | null;

export const SPEED_OPTIONS = Object.freeze([0.5, 1, 2] as const);
export const SPEED_DELAYS: Readonly<Record<number, number>> = Object.freeze({ 0.5: 900, 1: 620, 2: 320 });
export const DEFAULT_SPEED = 1;

export const MAX_BATCH = 12;
export const MAX_WORD_LENGTH = 24;

export const SAMPLE_VALUES: Readonly<Record<Exclude<TreeVisualizerType, 'interval'>, string>> = Object.freeze({
  bst: '50, 30, 70, 20, 40, 60, 80',
  avl: '50, 30, 70, 20, 40, 60, 80',
  'red-black': '50, 30, 70, 20, 40, 60, 80',
  btree: '10, 20, 30, 40, 50, 60, 70',
  trie: 'car\ncart\ncat\ncare',
});

export const SAMPLE_INTERVALS: readonly Readonly<Interval>[] = Object.freeze([
  Object.freeze({ start: 15, end: 20 }),
  Object.freeze({ start: 10, end: 30 }),
  Object.freeze({ start: 17, end: 19 }),
  Object.freeze({ start: 5, end: 20 }),
  Object.freeze({ start: 12, end: 15 }),
  Object.freeze({ start: 30, end: 40 }),
]);

const BINARY_ENGINES = Object.freeze({
  bst: bstEngine,
  avl: avlEngine,
  'red-black': redBlackEngine,
});

const LANG_STORAGE_KEY = 'fcai_visualizer_lang';
const VALID_LANGS: readonly TreeCodeLang[] = Object.freeze(['js', 'python', 'cpp', 'java', 'csharp'] as const);
const VALID_OPERATIONS: readonly TreeOperation[] = Object.freeze(['insert', 'delete', 'search'] as const);

function isTreeVisualizerType(value: string): value is TreeVisualizerType {
  return (TREE_TYPES as readonly string[]).includes(value);
}

function isOrderedTreeType(value: string): value is OrderedTreeType {
  return (ORDERED_TYPES as readonly string[]).includes(value);
}

function isTreeOperation(value: string): value is TreeOperation {
  return (VALID_OPERATIONS as readonly string[]).includes(value);
}

function isTreeTraversal(value: string): value is TreeTraversal {
  return (TRAVERSALS as readonly string[]).includes(value);
}

function isTreeCodeLang(value: string): value is TreeCodeLang {
  return (VALID_LANGS as readonly string[]).includes(value);
}

function isIntervalStrategy(value: string): value is IntervalStrategy {
  return (intervalTreeEngine.INTERVAL_STRATEGIES as readonly string[]).includes(value);
}

function isIntervalQueryMode(value: string): value is IntervalQueryMode {
  return (INTERVAL_QUERY_MODES as readonly string[]).includes(value);
}

function readStoredCodeLang(): TreeCodeLang {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored && isTreeCodeLang(stored)) return stored;
  } catch {
    /* localStorage can be blocked */
  }
  return 'js';
}

function persistCodeLang(lang: TreeCodeLang): void {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* ignore blocked storage */
  }
}

function emptyTree(
  type: TreeVisualizerType,
  order: number,
  intervalStrategy: IntervalStrategy = 'avl',
): AnyTreeState {
  if (type === 'btree') return bTreeEngine.createTree(order);
  if (type === 'interval') return intervalTreeEngine.createTree(intervalStrategy);
  if (type === 'trie') return trieEngine.createTree();
  return BINARY_ENGINES[type].createTree();
}

interface TreeParseError {
  error: { key: string; params?: Record<string, unknown> };
}

function error(key: string, params?: Record<string, unknown>): TreeParseError {
  return { error: { key, params } };
}

type NumbersParseResult = TreeParseError | { values: number[] };
type WordsParseResult = TreeParseError | { words: string[] };
type IntervalsParseResult = TreeParseError | { intervals: Interval[] };
type SingleValueResult = TreeParseError | { value: number | string };

function parseNumbers(input: string, type: TreeVisualizerType): NumbersParseResult {
  const tokens = input.split(/[\s,;]+/u).map((token) => token.trim()).filter(Boolean);
  if (!tokens.length) return error('trees:visualizer.notice.emptyInput');
  if (tokens.length > MAX_BATCH) {
    return error('trees:visualizer.notice.tooManyValues', { count: MAX_BATCH });
  }
  const values: number[] = [];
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

function parseWords(input: string): WordsParseResult {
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

function parseIntervals(input: string, single = false): IntervalsParseResult {
  const lines = input.split(/\r?\n/u).map((line) => line.trim()).filter(Boolean);
  if (!lines.length) return error('trees:visualizer.notice.emptyInput');
  if (single && lines.length !== 1) return error('trees:visualizer.notice.singleInterval');
  if (!single && lines.length > MAX_BATCH) {
    return error('trees:visualizer.notice.tooManyValues', { count: MAX_BATCH });
  }
  const intervals: Interval[] = [];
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

function singleValue(type: Exclude<TreeVisualizerType, 'interval'>, draft: string): SingleValueResult {
  if (type === 'trie') {
    const parsed = parseWords(draft);
    if ('error' in parsed) return parsed;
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

function insertBatch(
  type: Exclude<TreeVisualizerType, 'interval'>,
  tree: AnyTreeState,
  values: Array<number | string>,
): { tree: AnyTreeState; steps: AnyTreeStep[] } {
  if (type === 'trie') {
    let current = tree as Trie;
    const steps: TrieStep[] = [];
    for (const value of values) {
      const result = trieEngine.insert(current, String(value));
      current = result.tree;
      steps.push(...result.steps);
    }
    return { tree: current, steps };
  }
  if (type === 'btree') {
    let current = tree as BTree;
    const steps: BTreeStep[] = [];
    for (const value of values) {
      const result = bTreeEngine.insert(current, Number(value));
      current = result.tree;
      steps.push(...result.steps);
    }
    return { tree: current, steps };
  }
  const engine = BINARY_ENGINES[type];
  let current = tree as BinaryTree;
  const steps: TreeStep[] = [];
  for (const value of values) {
    const result = engine.insert(current, Number(value));
    current = result.tree;
    steps.push(...result.steps);
  }
  return { tree: current, steps };
}

interface SingleOpResult {
  tree: AnyTreeState;
  steps: AnyTreeStep[];
  found?: boolean;
  deleted?: boolean;
}

function searchOne(
  type: Exclude<TreeVisualizerType, 'interval'>,
  tree: AnyTreeState,
  value: number | string,
): SingleOpResult {
  if (type === 'trie') {
    const result = trieEngine.searchWithSteps(tree as Trie, String(value));
    return { tree, steps: result.steps, found: result.found };
  }
  if (type === 'btree') {
    const result = bTreeEngine.search(tree as BTree, Number(value));
    return { tree, steps: result.steps, found: result.found };
  }
  const result = BINARY_ENGINES[type].searchWithSteps(tree as BinaryTree, Number(value));
  return { tree, steps: result.steps };
}

function deleteOne(
  type: Exclude<TreeVisualizerType, 'interval'>,
  tree: AnyTreeState,
  value: number | string,
): SingleOpResult {
  if (type === 'trie') {
    const result = trieEngine.remove(tree as Trie, String(value));
    return { tree: result.tree, steps: result.steps, deleted: result.deleted };
  }
  if (type === 'btree') {
    const result = bTreeEngine.remove(tree as BTree, Number(value));
    return { tree: result.tree, steps: result.steps, deleted: result.deleted };
  }
  const result = BINARY_ENGINES[type].remove(tree as BinaryTree, Number(value));
  return { tree: result.tree, steps: result.steps, deleted: result.deleted };
}

export interface TreesStoreState {
  type: TreeVisualizerType;
  tree: AnyTreeState;
  steps: AnyTreeStep[];
  stepIdx: number;
  playing: boolean;
  speed: number;
  lang: TreeCodeLang;
  inputDraft: string;
  operation: TreeOperation;
  lastOp: string;
  bTreeOrder: number;
  traversal: TreeTraversal;
  intervalStrategy: IntervalStrategy;
  intervalQueryMode: IntervalQueryMode;
  codeOpen: boolean;
  notice: TreeNotice;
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
  runSample: () => void;
  runOrdered: (direction: OrderedDirection) => void;
  clearTree: () => void;
  togglePlay: () => void;
  prev: () => void;
  next: () => void;
  seek: (index: number) => void;
  resetPlayback: () => void;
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
    if (!isTreeVisualizerType(type)) return;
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
    if (!isTreeOperation(operation)) return;
    set({ operation, notice: null });
  },

  setDraft: (text) => set({ inputDraft: text, notice: null }),

  setSpeed: (speed) => set({ speed }),

  setLang: (lang) => {
    if (!isTreeCodeLang(lang)) return;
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
    if (isTreeTraversal(traversal)) set({ traversal });
  },

  setIntervalStrategy: (strategy) => {
    if (!isIntervalStrategy(strategy)) return;
    const { type, tree } = get();
    if (type !== 'interval' || strategy === get().intervalStrategy) return;
    let rebuilt: IntervalTree = intervalTreeEngine.createTree(strategy);
    const steps: IntervalTreeStep[] = [];
    for (const interval of intervalTreeEngine.inOrder(tree as IntervalTree)) {
      const result = intervalTreeEngine.insert(rebuilt, interval, strategy);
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
    if (isIntervalQueryMode(mode)) set({ intervalQueryMode: mode });
  },

  setCodeOpen: (open) => set({ codeOpen: Boolean(open) }),

  run: () => {
    const { type, tree, inputDraft, operation, intervalStrategy, intervalQueryMode } = get();
    if (type === 'interval') {
      const intervalTree = tree as IntervalTree;
      const parsed = parseIntervals(inputDraft, operation !== 'insert');
      if ('error' in parsed) {
        set({ notice: parsed.error });
        return;
      }
      if (operation === 'insert') {
        let nextTree: IntervalTree = intervalTree;
        const steps: IntervalTreeStep[] = [];
        for (const interval of parsed.intervals) {
          const result = intervalTreeEngine.insert(nextTree, interval, intervalStrategy);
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
      if (operation === 'search') {
        const result = intervalTreeEngine.searchOverlaps(intervalTree, parsed.intervals[0], intervalQueryMode);
        set({
          tree: intervalTree,
          steps: result.steps,
          stepIdx: result.steps.length ? 0 : -1,
          playing: result.steps.length > 1,
          lastOp: operation,
          notice: null,
        });
        return;
      }
      const result = intervalTreeEngine.remove(intervalTree, parsed.intervals[0], intervalStrategy);
      set({
        tree: result.tree,
        steps: result.steps,
        stepIdx: result.steps.length ? 0 : -1,
        playing: result.steps.length > 1,
        lastOp: operation,
        notice: result.deleted === false
          ? {
            key: 'trees:visualizer.notice.notFound',
            params: { value: `[${parsed.intervals[0].start}, ${parsed.intervals[0].end}]` },
          }
          : null,
      });
      return;
    }

    if (operation === 'insert') {
      if (type === 'trie') {
        const parsed = parseWords(inputDraft);
        if ('error' in parsed) {
          set({ notice: parsed.error });
          return;
        }
        const result = insertBatch(type, tree, parsed.words);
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
      const parsed = parseNumbers(inputDraft, type);
      if ('error' in parsed) {
        set({ notice: parsed.error });
        return;
      }
      const result = insertBatch(type, tree, parsed.values);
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
    if ('error' in parsed) {
      set({ notice: parsed.error });
      return;
    }
    const result = operation === 'search'
      ? searchOne(type, tree, parsed.value)
      : deleteOne(type, tree, parsed.value);
    set({
      tree: result.tree,
      steps: result.steps,
      stepIdx: result.steps.length ? 0 : -1,
      playing: result.steps.length > 1,
      lastOp: operation,
      notice: result.found === false || result.deleted === false
        ? { key: 'trees:visualizer.notice.notFound', params: { value: parsed.value } }
        : null,
    });
  },

  runSample: () => {
    const { type, bTreeOrder, intervalStrategy } = get();
    if (type === 'interval') {
      let tree = intervalTreeEngine.createTree(intervalStrategy);
      const steps: IntervalTreeStep[] = [];
      for (const interval of SAMPLE_INTERVALS) {
        const result = intervalTreeEngine.insert(tree, interval, intervalStrategy);
        tree = result.tree;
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
    const values: Array<number | string> = type === 'trie'
      ? (() => {
        const parsed = parseWords(sample);
        return 'error' in parsed ? [] : parsed.words;
      })()
      : (() => {
        const parsed = parseNumbers(sample, type);
        return 'error' in parsed ? [] : parsed.values;
      })();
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
    if (!isOrderedTreeType(type)) return;
    const parsed = singleValue(type, inputDraft);
    if ('error' in parsed) {
      set({ notice: parsed.error });
      return;
    }
    const engine = BINARY_ENGINES[type];
    const numValue = Number(parsed.value);
    const result = direction === 'predecessor'
      ? engine.predecessorWithSteps(tree as BinaryTree, numValue)
      : engine.successorWithSteps(tree as BinaryTree, numValue);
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
