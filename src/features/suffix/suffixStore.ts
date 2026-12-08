// @ts-check

import { create } from 'zustand';
import {
  MAX_SUFFIX_ARRAY_LEN,
  buildSuffixArray,
  searchSuffixArray,
} from './engine/SuffixArray';
import {
  MAX_SUFFIX_TREE_LEN,
  buildSuffixTree,
  computeSuffixSpaceStats,
  searchSuffixTree,
} from './engine/SuffixTree';
import {
  MAX_SUFFIX_TRIE_LEN,
  buildSuffixTrie,
  searchSuffixTrie,
} from './engine/SuffixTrie';
import { SUFFIX_PRESETS } from './engine/suffixUtils';
import {
  DEFAULT_PATTERN,
  DEFAULT_SPEED,
  DEFAULT_TEXT,
  SPEED_OPTIONS,
} from './utils/constants';

/**
 * @typedef {'suffix-trie'|'suffix-tree'|'suffix-array'} SuffixStructure
 * @typedef {{ key: string, maxLen?: number }|null} SuffixError
 */

/** @type {Record<SuffixStructure, {
 *   id: SuffixStructure,
 *   codeStructure: string,
 *   maxLen: number,
 *   presets: string[],
 *   build: (text: string) => any,
 *   search: (build: any, pattern: string) => any,
 *   stats: string[],
 * }>} */
export const SUFFIX_STRUCTURES = Object.freeze({
  'suffix-trie': {
    id: 'suffix-trie',
    codeStructure: 'suffixTrie',
    maxLen: MAX_SUFFIX_TRIE_LEN,
    presets: SUFFIX_PRESETS.filter((preset) => Array.from(preset).length <= MAX_SUFFIX_TRIE_LEN),
    build: buildSuffixTrie,
    search: (build: Record<string, unknown>, pattern: string) => searchSuffixTrie(build.root as import('./engine/SuffixTrie').SuffixTrieSnapshot | null, String(build.textWithSentinel ?? ''), pattern),
    stats: ['nodes', 'edges', 'leaves'],
  },
  'suffix-tree': {
    id: 'suffix-tree',
    codeStructure: 'suffixTree',
    maxLen: MAX_SUFFIX_TREE_LEN,
    presets: [...SUFFIX_PRESETS],
    build: buildSuffixTree,
    search: (build: Record<string, unknown>, pattern: string) => searchSuffixTree(build.root as import('./engine/SuffixTree').SuffixTreeSnapshot | null, String(build.textWithSentinel ?? ''), pattern),
    stats: ['nodes', 'internal', 'leaves'],
  },
  'suffix-array': {
    id: 'suffix-array',
    codeStructure: 'suffixArray',
    maxLen: MAX_SUFFIX_ARRAY_LEN,
    presets: [...SUFFIX_PRESETS],
    build: buildSuffixArray,
    search: (build: Record<string, unknown>, pattern: string) => searchSuffixArray(String(build.textWithSentinel ?? ''), (build.sa as number[]) ?? [], pattern, (build.lcp as number[]) ?? []),
    stats: [],
  },
});

export const SUFFIX_IDS = Object.freeze(
  /** @type {SuffixStructure[]} */ (Object.keys(SUFFIX_STRUCTURES)),
);

/** @param {string} id */
function configFor(id: string) {
  return (SUFFIX_STRUCTURES as unknown as Record<string, typeof SUFFIX_STRUCTURES['suffix-trie']>)[id] ?? SUFFIX_STRUCTURES['suffix-trie'];
}

const INITIAL_BUILD = configFor('suffix-trie').build(DEFAULT_TEXT);

export interface SuffixStoreState {
  structure: string;
  isHydrated: boolean;
  text: string;
  draft: string;
  pattern: string;
  mode: string;
  build: { steps: Array<Record<string, unknown>>; [key: string]: unknown };
  search: Record<string, unknown> | null;
  steps: Array<Record<string, unknown>>;
  stepIdx: number;
  playing: boolean;
  speed: number;
  error: { key?: string; params?: Record<string, unknown>; msg?: string; maxLen?: number; [key: string]: unknown } | null;
  patternError: string | { key?: string; params?: Record<string, unknown>; msg?: string; maxLen?: number; [key: string]: unknown } | null;
  codeOpen: boolean;
  compactLabels: boolean;
  load: (structure: string, rawText?: string | null) => void;
  setDraft: (text: string) => void;
  setPattern: (pattern: string) => void;
  runBuild: (rawText?: string) => boolean;
  selectPreset: (preset: string) => boolean;
  runSearch: () => boolean;
  backToBuild: () => void;
  setSpeed: (speed: number) => void;
  setCodeOpen: (open: boolean) => void;
  toggleCompactLabels: () => void;
  togglePlay: () => void;
  prev: () => void;
  next: () => void;
  seek: (index: number) => void;
  resetPlayback: () => void;
  [key: string]: unknown;
}

export const useSuffixStore = create<SuffixStoreState>((set, get) => ({
  /** @type {SuffixStructure} */
  structure: 'suffix-trie',
  isHydrated: false,
  /** Committed text used to build the current structure. */
  text: DEFAULT_TEXT,
  /** Text currently typed into the input. */
  draft: DEFAULT_TEXT,
  pattern: DEFAULT_PATTERN,
  mode: 'build',
  /** @type {any} */
  build: INITIAL_BUILD,
  /** @type {any} */
  search: null,
  /** @type {any[]} */
  steps: INITIAL_BUILD.steps,
  stepIdx: Math.max(0, INITIAL_BUILD.steps.length - 1),
  playing: false,
  speed: DEFAULT_SPEED,
  /** @type {SuffixError} */
  error: null,
  /** @type {string|null} */
  patternError: null,
  codeOpen: true,
  compactLabels: false,

  /**
   * Initial URL hydration. An invalid `?text=` keeps the default build and
   * surfaces the validation error, matching the legacy pages.
   * @param {SuffixStructure} structure
   * @param {string|null} rawText
   */
  load: (structure, rawText: string | null = null) => {
    const config = configFor(structure);
    const attempt = rawText ? config.build(rawText) : null;
    if (!attempt) {
      const build = config.build(DEFAULT_TEXT);
      set({
        structure: config.id,
        isHydrated: true,
        text: build.text,
        draft: DEFAULT_TEXT,
        pattern: DEFAULT_PATTERN,
        mode: 'build',
        build,
        search: null,
        steps: build.steps,
        stepIdx: Math.max(0, build.steps.length - 1),
        playing: false,
        error: null,
        patternError: null,
      });
      return;
    }
    if (attempt.ok) {
      set({
        structure: config.id,
        isHydrated: true,
        text: attempt.text,
        draft: attempt.text,
        pattern: DEFAULT_PATTERN,
        mode: 'build',
        build: attempt,
        search: null,
        steps: attempt.steps,
        stepIdx: Math.max(0, attempt.steps.length - 1),
        playing: false,
        error: null,
        patternError: null,
      });
      return;
    }
    const build = config.build(DEFAULT_TEXT);
    set({
      structure: config.id,
      isHydrated: true,
      text: build.text,
      draft: String(rawText),
      pattern: DEFAULT_PATTERN,
      mode: 'build',
      build,
      search: null,
      steps: build.steps,
      stepIdx: Math.max(0, build.steps.length - 1),
      playing: false,
      error: { key: attempt.errorKey ?? undefined, maxLen: attempt.maxLen },
      patternError: null,
    });
  },

  /** @param {string} text */
  setDraft: (text: string) => set({ draft: text, error: null }),

  /** @param {string} pattern */
  setPattern: (pattern: string) => set({ pattern, patternError: null }),

  /**
   * Build the current structure from `rawText` (defaults to the draft).
   * Invalid input reports an error and keeps the previous build.
   * @param {string} [rawText]
   */
  runBuild: (rawText?: string) => {
    const { structure, draft } = get();
    const source = rawText ?? draft;
    const attempt = configFor(structure).build(source);
    if (!attempt.ok) {
      set({
        draft: String(source),
        error: { key: attempt.errorKey ?? undefined, maxLen: attempt.maxLen },
      });
      return false;
    }
    set({
      text: attempt.text,
      draft: attempt.text,
      mode: 'build',
      build: attempt,
      search: null,
      steps: attempt.steps,
      stepIdx: 0,
      playing: attempt.steps.length > 1,
      error: null,
      patternError: null,
    });
    return true;
  },

  /** @param {string} preset */
  selectPreset: (preset: string) => {
    const { structure } = get();
    if (!configFor(structure).presets.includes(preset)) return false;
    set({ draft: preset });
    return get().runBuild(preset);
  },

  /** Search the committed build for the current pattern. */
  runSearch: () => {
    const { structure, build, pattern } = get();
    const result = configFor(structure).search(build, pattern);
    if (!result.ok) {
      set({ patternError: result.errorKey });
      return false;
    }
    set({
      patternError: null,
      search: result,
      mode: 'search',
      steps: result.steps,
      stepIdx: 0,
      playing: result.steps.length > 1,
    });
    return true;
  },

  backToBuild: () => {
    const { build } = get();
    set({
      mode: 'build',
      search: null,
      steps: build.steps,
      stepIdx: Math.max(0, build.steps.length - 1),
      playing: false,
      patternError: null,
    });
  },

  /** @param {number} speed */
  setSpeed: (speed: number) => {
    if (!SPEED_OPTIONS.includes(speed)) return;
    set({ speed });
  },

  /** @param {boolean} open */
  setCodeOpen: (open: boolean) => set({ codeOpen: Boolean(open) }),

  toggleCompactLabels: () => set((state) => ({ compactLabels: !state.compactLabels })),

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

  /** @param {number} index */
  seek: (index: number) => {
    const { steps } = get();
    if (!steps.length) return;
    const clamped = Math.min(steps.length - 1, Math.max(0, index));
    set({ stepIdx: clamped, playing: false });
  },

  resetPlayback: () => set({ playing: false, stepIdx: 0 }),
}));

export { computeSuffixSpaceStats };
export default useSuffixStore;
