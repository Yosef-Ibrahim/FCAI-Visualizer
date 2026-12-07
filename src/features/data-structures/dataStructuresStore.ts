// @ts-check

import { create } from 'zustand';
import { createCommandBus } from '../../application/courses/dataStructure/commandBus';
import { getStructureSpec } from './engine/index';

/**
 * @typedef {Object} DsNotice
 * @property {'error' | 'success'} type
 * @property {string} [key] Translation key.
 * @property {Record<string, string | number>} [params]
 * @property {string} [msg] English fallback.
 */

/**
 * @typedef {Object} DataStructuresState
 * @property {string} structureId Canonical structure id (`array`, `stack`, …).
 * @property {string} variant Linked-list variant.
 * @property {string} operation Active operation id.
 * @property {{ values: unknown[] }} state Authoritative structure contents.
 * @property {import('./engine/trace').DsStep[]} steps Trace snapshots.
 * @property {number} stepIdx Active trace index (`-1` = initial state).
 * @property {boolean} playing Whether the playback timer should run.
 * @property {number} speed Playback multiplier (0.5, 1, 2).
 * @property {string} lang Active code language.
 * @property {{ value: string, index: string }} drafts Controlled form drafts.
 * @property {boolean} codeOpen Whether the code drawer is open.
 * @property {Record<string, Record<string, string[]>>} code Active snippets.
 * @property {DsNotice | null} notice Validation feedback for the form.
 */

const LANG_STORAGE_KEY = 'fcai_visualizer_lang';
const VALID_LANGS = Object.freeze(['js', 'python', 'cpp', 'java', 'csharp']);

/** Playback multipliers offered by the dock. */
export const SPEED_OPTIONS = Object.freeze([0.5, 1, 2]);

/** Delay in milliseconds for each speed multiplier (matches the legacy tracer). */
export const SPEED_DELAYS = Object.freeze({ 0.5: 1400, 1: 800, 2: 400 });

export const DEFAULT_SPEED = 1;

/** Seed size used when a structure is first opened. */
const SEED_SIZE = Object.freeze({ array: 8, stack: 5, queue: 5, 'linked-list': 5 });

/** Operations offered per structure and variant. */
const OPERATIONS = Object.freeze({
  array: ['insert', 'remove', 'update', 'search'],
  stack: ['push', 'pop', 'peek'],
  queue: ['enqueue', 'dequeue', 'peek'],
  'linked-list:default': ['insertHead', 'insertTail', 'insertAt', 'deleteAt', 'search', 'reverse'],
  'linked-list:ordered': ['insertOrdered', 'deleteByValue', 'search', 'reverse'],
});

/** Operations that read a value and/or an index from the shared form. */
export const OPERATION_FIELDS = Object.freeze({
  insert: { value: true, index: true },
  remove: { index: true },
  update: { value: true, index: true },
  search: { value: true },
  push: { value: true },
  pop: {},
  peek: {},
  enqueue: { value: true },
  dequeue: {},
  insertHead: { value: true },
  insertTail: { value: true },
  insertAt: { value: true, index: true },
  insertOrdered: { value: true },
  deleteAt: { index: true },
  deleteByValue: { value: true },
  reverse: {},
});

/**
 * Returns the operations offered for a structure/variant pair.
 *
 * @param {string} structureId
 * @param {string} [variant]
 * @returns {string[]}
 */
export function operationsFor(structureId: string, variant: string | null = 'singly'): string[] {
  if (structureId === 'linked-list') {
    return [...OPERATIONS[variant === 'ordered' ? 'linked-list:ordered' : 'linked-list:default']];
  }
  return [...((OPERATIONS as Record<string, string[]>)[structureId] ?? OPERATIONS.array)];
}

/**
 * Reads the persisted code language safely.
 *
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
 * Persists the selected code language safely.
 *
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
 * Seeds a structure with random values so the stage is never blank on mount.
 *
 * @param {string} structureId
 * @param {string} variant
 * @returns {{ values: unknown[] }}
 */
function seedState(structureId: string, variant?: string | null) {
  const { spec } = getStructureSpec(structureId, variant);
  const empty = spec.createState(variant ?? undefined);
  const seeded = (spec.commands.randomFill as (s: unknown, p: { count: number }) => { state: { values: (string | number)[]; variant?: string; [key: string]: unknown } })(empty, { count: (SEED_SIZE as Record<string, number>)[spec.id] ?? 5 });
  return seeded.state;
}

/** Command bus shared by every dispatch (one tracer run per command). */
const traceBus = createCommandBus();

/**
 * Returns the executed trace commands (used by tests and diagnostics).
 *
 * @returns {import('../../application/courses/dataStructure/commandBus').TraceCommand[]}
 */
export function getCommandHistory() {
  return traceBus.history();
}

/**
 * @returns {DataStructuresState & Record<string, Function>}
 */
function createInitialSlice() {
  const structureId = 'array';
  const variant = 'singly';
  return {
    structureId,
    variant,
    operation: operationsFor(structureId, variant)[0],
    state: seedState(structureId, variant),
    steps: [],
    stepIdx: -1,
    playing: false,
    speed: DEFAULT_SPEED,
    lang: readStoredCodeLang(),
    drafts: { value: '', index: '' },
    codeOpen: false,
    code: {},
    notice: null,
  };
}

export interface DataStructuresStoreState {
  structureId: string;
  variant: string;
  operation: string;
  state: { values: (string | number)[]; variant?: string; [key: string]: unknown };
  steps: Array<Record<string, unknown>>;
  stepIdx: number;
  playing: boolean;
  speed: number;
  lang: string;
  drafts: { value: string; index: string; [key: string]: string };
  codeOpen: boolean;
  code: Record<string, unknown>;
  notice: { type?: string; key?: string; params?: Record<string, unknown>; msg?: string } | null;
  runCommand: (operation?: string, params?: Record<string, unknown>) => unknown;
  selectOperation: (operation: string) => void;
  setDraft: (field: string, value: string) => void;
  initialize: (structureId?: string, variant?: string) => void;
  setVariant: (variant: string) => void;
  randomize?: () => void;
  clear: () => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  nextStep?: () => void;
  prevStep?: () => void;
  seek: (idx: number) => void;
  resetPlayback?: () => void;
  setSpeed: (speed: number) => void;
  setLang: (lang: string) => void;
  setCodeOpen: (open: boolean) => void;
  next: (...args: unknown[]) => unknown;
  prev: (...args: unknown[]) => unknown;
  randomFill: (...args: unknown[]) => unknown;
  reset: (...args: unknown[]) => unknown;
  resetAll: (...args: unknown[]) => unknown;
  selectStructure: (structureId: string) => void;
  toggleCode: (...args: unknown[]) => unknown;
  [key: string]: unknown;
}

export const useDataStructuresStore = create<DataStructuresStoreState>((set, get) => ({
  ...createInitialSlice(),

  /**
   * Applies a command through the trace bus and resets playback to its first step.
   *
   * @param {string} [operation]
   * @param {Record<string, unknown>} [params]
   */
  runCommand: (operation, params) => {
    const current = get();
    const { spec } = getStructureSpec(current.structureId, current.variant);
    const action = operation ?? current.operation;
    const command = (spec.commands as Record<string, (s: unknown, p?: Record<string, unknown>) => { state: { values: (string | number)[]; variant?: string; [key: string]: unknown }; steps: Array<Record<string, unknown>>; error?: { key?: string; params?: Record<string, unknown>; msg?: string } | null }>)[action];
    if (!command) return;

    const input = params ?? { value: current.drafts.value, index: current.drafts.index };
    const result = command(current.state, input);

    if (result.error) {
      set({
        steps: [],
        stepIdx: -1,
        playing: false,
        notice: { type: 'error', key: result.error.key, params: result.error.params, msg: result.error.msg },
      });
      return;
    }

    let collected: { code: Record<string, unknown>; steps: readonly Record<string, unknown>[] } = { code: {}, steps: result.steps };
    const runTrace = traceBus.wrap((code, steps) => {
      collected = { code: (code ?? {}) as unknown as Record<string, unknown>, steps: steps as unknown as readonly Record<string, unknown>[] };
    });
    runTrace(((spec.code as Record<string, Record<string, string[]>>)[action] ?? {}) as unknown as Parameters<typeof runTrace>[0], result.steps as unknown as Parameters<typeof runTrace>[1], { label: action });

    set({
      state: result.state,
      operation: action,
      steps: [...collected.steps],
      stepIdx: collected.steps.length - 1,
      playing: false,
      notice: null,
      code: Object.keys(collected.code).length > 0 ? collected.code : current.code,
      drafts: { value: '', index: '' },
    });
  },

  /** @param {string} operation */
  selectOperation: (operation) => {
    if (!operationsFor(get().structureId, get().variant).includes(operation)) return;
    set({ operation, notice: null, steps: [], stepIdx: -1, playing: false });
  },

  /** @param {'value' | 'index'} field @param {string} value */
  setDraft: (field, value) => {
    if (field !== 'value' && field !== 'index') return;
    set({ drafts: { ...get().drafts, [field]: value } });
  },

  /** @param {string} [structureId] @param {string} [variant] */
  initialize: (structureId = 'array', variant = 'singly') => {
    const resolved = getStructureSpec(structureId, variant);
    set({
      structureId: resolved.id,
      variant: resolved.variant ?? 'singly',
      operation: operationsFor(resolved.id, resolved.variant ?? 'singly')[0],
      state: seedState(resolved.id, resolved.variant ?? 'singly'),
      steps: [],
      stepIdx: -1,
      playing: false,
      speed: DEFAULT_SPEED,
      drafts: { value: '', index: '' },
      codeOpen: false,
      code: {},
      notice: null,
    });
  },

  /** @param {string} structureId */
  selectStructure: (structureId) => {
    get().initialize(structureId, get().variant);
  },

  /** @param {string} variant */
  setVariant: (variant) => {
    const current = get();
    if (current.structureId !== 'linked-list') return;
    const resolved = getStructureSpec('linked-list', variant);
    const nextVariant = resolved.variant ?? 'singly';
    const values = nextVariant === 'ordered'
      ? [...current.state.values].sort((a, b) => Number(a) - Number(b))
      : [...current.state.values];
    set({
      variant: nextVariant,
      state: { values, variant: nextVariant },
      operation: operationsFor('linked-list', nextVariant)[0],
      steps: [],
      stepIdx: -1,
      playing: false,
      notice: null,
      drafts: { value: '', index: '' },
    });
  },

  randomFill: () => {
    const { structureId } = get();
    get().runCommand('randomFill', { count: (SEED_SIZE as Record<string, number>)[structureId] ?? 5 });
  },

  clear: () => {
    get().runCommand('clear');
  },

  play: () => {
    const { steps, stepIdx } = get();
    if (steps.length === 0) return;
    set({ playing: true, stepIdx: stepIdx >= steps.length - 1 ? 0 : stepIdx });
  },

  pause: () => set({ playing: false }),

  togglePlay: () => {
    if (get().playing) get().pause();
    else get().play();
  },

  next: () => {
    const { stepIdx, steps } = get();
    if (stepIdx < steps.length - 1) set({ stepIdx: stepIdx + 1 });
    else set({ playing: false });
  },

  prev: () => {
    const { stepIdx } = get();
    if (stepIdx >= 0) set({ stepIdx: stepIdx - 1, playing: false });
  },

  /** @param {number} index */
  seek: (index) => {
    const { steps } = get();
    const clamped = Math.max(-1, Math.min(steps.length - 1, Number(index) || 0));
    set({ stepIdx: clamped, playing: false });
  },

  /** @param {number} speed */
  setSpeed: (speed) => {
    const next = SPEED_OPTIONS.includes(Number(speed)) ? Number(speed) : DEFAULT_SPEED;
    set({ speed: next });
  },

  /** @param {string} lang */
  setLang: (lang) => {
    if (!VALID_LANGS.includes(lang)) return;
    persistCodeLang(lang);
    set({ lang });
  },

  toggleCode: () => set({ codeOpen: !get().codeOpen }),

  /** @param {boolean} [open] */
  setCodeOpen: (open) => set({ codeOpen: open ?? !get().codeOpen }),

  reset: () => set({ playing: false, stepIdx: -1 }),

  resetAll: () => set({ ...createInitialSlice(), state: { values: [] }, steps: [] }),
}));

/**
 * Values rendered at the current playback position.
 *
 * @param {DataStructuresState} state
 * @returns {{ values: unknown[] }}
 */
export function selectViewState(state: DataStructuresStoreState): { values: (string | number)[]; variant?: string; [key: string]: unknown } {
  if (state.stepIdx >= 0 && state.steps[state.stepIdx]) {
    return state.steps[state.stepIdx].state as { values: (string | number)[]; variant?: string; [key: string]: unknown };
  }
  return state.state;
}
