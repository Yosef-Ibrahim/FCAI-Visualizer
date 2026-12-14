// @ts-check

import { create } from 'zustand';
import {
  FILE_CODE_LANGS,
  coalesceAvail,
  compactFile,
  createInitialFileState,
  deleteRecord,
  insertRecord,
  rebuildSecondaryIndex,
  searchPrimaryKey,
  searchSecondaryKey,
  sequentialScan,
  setBinding as applyBinding,
  setFieldMode as applyFieldMode,
  setFitStrategy as applyFitStrategy,
  setRemainderPolicy as applyRemainderPolicy,
  updateRecord,
} from './engine/index';
import { buildRelocationDemo, buildSplitDemo, type DemoKind } from './utils/demos';

const LANG_STORAGE_KEY = 'fcai_visualizer_lang';
const VALID_STORAGE_LANGS = Object.freeze(['js', 'python', 'cpp', 'java', 'csharp']);

export const SPEED_OPTIONS = Object.freeze([0.5, 1, 2]);
export const SPEED_DELAYS = Object.freeze({ 0.5: 1050, 1: 680, 2: 340 });
export const DEFAULT_SPEED = 1;

/**
 * @returns {string}
 */
function readStoredCodeLang() {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored && FILE_CODE_LANGS.includes(stored)) return stored;
  } catch {
    /* ignore blocked storage */
  }
  return 'cpp';
}

/**
 * @param {string} lang
 */
function persistCodeLang(lang: string) {
  if (!VALID_STORAGE_LANGS.includes(lang)) return;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* ignore blocked storage */
  }
}

/**
 * @param {import('./engine/presets').FileSystemState} fileState
 * @param {number} rowIdx
 */
function draftsForSlot(fileState: import('./engine/presets').FileSystemState, rowIdx: number) {
  const slot = fileState.slots[rowIdx];
  if (!slot || slot.deleted) return null;
  return {
    draftUpdate: { composer: slot.composer, title: slot.title },
    draftSearchPk: slot.pk,
    draftSearchSec: slot.composer,
  };
}

/**
 * @typedef {{ type: 'error' | 'info', key: string }} FileManagementNotice
 */

function createSeedSlice() {
  const fileState = createInitialFileState();
  const selectedRowIdx = 1;
  const synced = draftsForSlot(fileState, selectedRowIdx);
  return {
    fileState,
    selectedRowIdx,
    selectedSecKey: synced?.draftSearchSec ?? 'BEETHOVEN',
    secondaryView: /** @type {'linked' | 'flat'} */ ('linked'),
    railTab: /** @type {'mutate' | 'search' | 'config'} */ ('mutate'),
    draftInsert: { pk: 'RCA2626', composer: 'BEETHOVEN', title: 'Quartet' },
    draftUpdate: synced?.draftUpdate ?? { composer: 'BEETHOVEN', title: 'Symphony No. 9' },
    draftSearchPk: synced?.draftSearchPk ?? 'ANG3795',
    draftSearchSec: synced?.draftSearchSec ?? 'BEETHOVEN',
    steps: /** @type {import('./engine/unifiedFileEngine').FileStep[]} */ ([]),
    stepIdx: -1,
    playing: false,
    speed: DEFAULT_SPEED,
    lang: readStoredCodeLang(),
    lastOp: 'insert',
    codeOpen: false,
    notice: /** @type {FileManagementNotice | null} */ (null),
  };
}

/**
 * Helper to apply an engine command result uniformly to store state.
 *
 * @param {Function} set
 * @param {import('./engine/unifiedFileEngine').CommandResult} result
 * @param {string} op
 * @param {Record<string, unknown>} [extra]
 */
function commitResult(set: (patch: Partial<FileManagementStoreState>) => void, result: import('./engine/unifiedFileEngine').CommandResult, op: string, extra: Partial<FileManagementStoreState> = {}) {
  if (result.errorKey) {
    set({
      playing: false,
      notice: { type: 'error', key: result.errorKey },
    });
    return false;
  }
  const hasSteps = result.steps.length > 0;
  set({
    fileState: result.state,
    steps: result.steps,
    stepIdx: hasSteps ? 0 : -1,
    playing: result.steps.length > 1,
    lastOp: op,
    notice: null,
    ...extra,
  });
  return true;
}

export interface FileManagementStoreState {
  railTab: string;
  secondaryView: string;
  fieldMode?: string;
  fitStrategy?: string;
  remainderPolicy?: string;
  binding?: string;
  fileState: import('./engine/presets').FileSystemState;
  selectedRowIdx: number;
  draftInsert: { pk: string; composer: string; title: string };
  draftUpdate: { pk?: string; composer: string; title: string };
  draftSearchPk: string;
  draftSearchSec: string;
  steps: Array<import('./engine/unifiedFileEngine').FileStep>;
  stepIdx: number;
  playing: boolean;
  speed: number;
  lang: string;
  lastOp: string;
  codeOpen: boolean;
  notice: { type?: string; key?: string; params?: Record<string, unknown>; msg?: string } | null;
  setRailTab: (railTab: string) => void;
  setSecondaryView: (secondaryView: string) => void;
  setInsertDraft: (field: string, value: string) => void;
  setUpdateDraft: (field: string, value: string) => void;
  setSearchPkDraft: (draftSearchPk: string) => void;
  setSearchSecDraft: (draftSearchSec: string) => void;
  selectRow: (rowIdx: number) => void;
  selectByPk: (pk: string | number) => void;
  selectByComposer: (composer: string) => void;
  setFieldMode: (mode: string) => void;
  setFitStrategy: (fit: string) => void;
  setRemainderPolicy: (policy: string) => void;
  setBinding: (binding: string) => void;
  runInsert: () => void;
  runDemo: (kind: DemoKind) => void;
  runDeleteSelected: () => void;
  runUpdateSelected: () => void;
  runSearchPk: () => void;
  runSearchSec: () => void;
  runSeqScan: () => void;
  runCoalesce: () => void;
  runCompact: () => void;
  runRebuildSec: () => void;
  resetFile?: () => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seek: (idx: number) => void;
  resetPlayback: () => void;
  setSpeed: (speed: number) => void;
  setLang: (lang: string) => void;
  setCodeOpen: (open: boolean) => void;
  resetPreset: (...args: unknown[]) => unknown;
  [key: string]: unknown;
}

export const useFileManagementStore = create<FileManagementStoreState>((set, get) => ({
  ...createSeedSlice(),

  setRailTab: (railTab) => set({ railTab, notice: null }),

  setSecondaryView: (secondaryView) => {
    if (secondaryView !== 'linked' && secondaryView !== 'flat') return;
    set({ secondaryView });
  },

  setInsertDraft: (field, value) => set((state) => ({
    draftInsert: { ...state.draftInsert, [field]: value },
    notice: null,
  })),

  setUpdateDraft: (field, value) => set((state) => ({
    draftUpdate: { ...state.draftUpdate, [field]: value },
    notice: null,
  })),

  setSearchPkDraft: (draftSearchPk) => set({ draftSearchPk, notice: null }),

  setSearchSecDraft: (draftSearchSec) => set({ draftSearchSec, notice: null }),

  selectRow: (rowIdx) => {
    const { fileState } = get();
    if (rowIdx < 0 || rowIdx >= fileState.slots.length) return;
    const synced = draftsForSlot(fileState, rowIdx);
    set({
      selectedRowIdx: rowIdx,
      ...(synced ? { ...synced, selectedSecKey: synced.draftSearchSec } : {}),
      notice: null,
    });
  },

  selectByPk: (pk) => {
    const { fileState } = get();
    const idx = fileState.slots.findIndex((slot) => !slot.deleted && slot.pk === pk);
    if (idx !== -1) {
      get().selectRow(idx);
    } else {
      set({ draftSearchPk: String(pk), notice: null });
    }
  },

  selectByComposer: (composer) => {
    const { fileState } = get();
    const idx = fileState.slots.findIndex((slot) => !slot.deleted && slot.composer === composer);
    set({
      selectedSecKey: composer,
      draftSearchSec: composer,
      ...(idx !== -1 ? { selectedRowIdx: idx, ...(draftsForSlot(fileState, idx) ?? {}) } : {}),
      notice: null,
    });
  },

  setFieldMode: (mode) => {
    const { fileState } = get();
    const result = applyFieldMode(fileState, mode);
    set({
      fileState: result.state,
      steps: [],
      stepIdx: -1,
      playing: false,
      notice: null,
    });
  },

  setFitStrategy: (fit) => {
    const { fileState } = get();
    const result = applyFitStrategy(fileState, fit);
    set({
      fileState: result.state,
      steps: [],
      stepIdx: -1,
      playing: false,
      notice: null,
    });
  },

  setRemainderPolicy: (policy) => {
    const { fileState } = get();
    const result = applyRemainderPolicy(fileState, policy);
    set({ fileState: result.state, notice: null });
  },

  setBinding: (binding) => {
    const { fileState } = get();
    const result = applyBinding(fileState, binding);
    set({
      fileState: result.state,
      steps: [],
      stepIdx: -1,
      playing: false,
      notice: null,
    });
  },

  runInsert: () => {
    const { fileState, draftInsert } = get();
    const result = insertRecord(fileState, draftInsert);
    if (!result.errorKey) {
      const insertedIdx = result.state.slots.findIndex(
        (slot) => !slot.deleted && slot.pk === draftInsert.pk.trim().toUpperCase(),
      );
      const nextRow = insertedIdx !== -1 ? insertedIdx : get().selectedRowIdx;
      const synced = draftsForSlot(result.state, nextRow);
      commitResult(set, result, 'insert', {
        selectedRowIdx: nextRow,
        ...(synced ?? {}),
      });
    } else {
      commitResult(set, result, 'insert');
    }
  },

  runDeleteSelected: () => {
    const { fileState, selectedRowIdx } = get();
    const result = deleteRecord(fileState, selectedRowIdx);
    commitResult(set, result, 'delete');
  },

  runDemo: (kind) => {
    const { fileState } = get();
    const outcome = kind === 'split' ? buildSplitDemo(fileState) : buildRelocationDemo(fileState);
    if (!outcome.ok) {
      set({ playing: false, notice: { type: 'info', key: outcome.noticeKey } });
      return;
    }
    // Land the focus on the record the demo is about, so the stage highlights it.
    const rowIdx = outcome.state.slots.findIndex((slot) => !slot.deleted && slot.pk === outcome.selectPk);
    const synced = rowIdx !== -1 ? draftsForSlot(outcome.state, rowIdx) : null;
    commitResult(set, { state: outcome.state, steps: outcome.steps }, kind === 'split' ? 'insert' : 'update', {
      ...(rowIdx !== -1 ? { selectedRowIdx: rowIdx } : {}),
      ...(synced ?? {}),
    });
  },

  runUpdateSelected: () => {
    const { fileState, selectedRowIdx, draftUpdate } = get();
    const targetPk = fileState.slots[selectedRowIdx]?.pk;
    const result = updateRecord(fileState, selectedRowIdx, draftUpdate);
    if (!result.errorKey) {
      const nextIdx = result.state.slots.findIndex((s) => !s.deleted && s.pk === targetPk);
      const resolvedIdx = nextIdx !== -1 ? nextIdx : selectedRowIdx;
      const synced = draftsForSlot(result.state, resolvedIdx);
      commitResult(set, result, 'update', {
        selectedRowIdx: resolvedIdx,
        ...(synced ?? {}),
      });
    } else {
      commitResult(set, result, 'update');
    }
  },

  runSearchPk: () => {
    const { fileState, draftSearchPk } = get();
    const result = searchPrimaryKey(fileState, draftSearchPk);
    commitResult(set, result, 'searchPk');
  },

  runSearchSec: () => {
    const { fileState, draftSearchSec } = get();
    const result = searchSecondaryKey(fileState, draftSearchSec);
    commitResult(set, result, 'searchSec');
  },

  runSeqScan: () => {
    const { fileState } = get();
    const result = sequentialScan(fileState);
    commitResult(set, result, 'seqScan');
  },

  runCoalesce: () => {
    const { fileState } = get();
    const result = coalesceAvail(fileState);
    const boundedRow = Math.min(get().selectedRowIdx, Math.max(0, result.state.slots.length - 1));
    commitResult(set, result, 'coalesce', { selectedRowIdx: boundedRow });
  },

  runCompact: () => {
    const { fileState } = get();
    const result = compactFile(fileState);
    const boundedRow = Math.min(get().selectedRowIdx, Math.max(0, result.state.slots.length - 1));
    const synced = draftsForSlot(result.state, boundedRow);
    commitResult(set, result, 'compact', {
      selectedRowIdx: boundedRow,
      ...(synced ?? {}),
    });
  },

  runRebuildSec: () => {
    const { fileState } = get();
    const result = rebuildSecondaryIndex(fileState);
    commitResult(set, result, 'rebuildSec');
  },

  resetPreset: () => {
    const { lang, speed, codeOpen } = get();
    set({
      ...createSeedSlice(),
      lang,
      speed,
      codeOpen,
    });
  },

  togglePlay: () => {
    const { playing, steps, stepIdx } = get();
    if (!steps.length) return;
    if (playing) {
      set({ playing: false });
      return;
    }
    const restart = stepIdx >= steps.length - 1 || stepIdx < 0 ? 0 : stepIdx;
    set({ stepIdx: restart, playing: true });
  },

  prev: () => {
    const { stepIdx, steps } = get();
    if (!steps.length) return;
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
    const clamped = Math.min(Math.max(0, index), steps.length - 1);
    set({ playing: false, stepIdx: clamped });
  },

  resetPlayback: () => {
    const { steps } = get();
    set({ playing: false, stepIdx: steps.length ? 0 : -1 });
  },

  setSpeed: (speed) => {
    if (!SPEED_OPTIONS.includes(speed)) return;
    set({ speed });
  },

  setLang: (lang) => {
    if (!FILE_CODE_LANGS.includes(lang)) return;
    persistCodeLang(lang);
    set({ lang });
  },

  setCodeOpen: (codeOpen) => set({ codeOpen }),
}));
