// @ts-check

// ── Unified File Management & Indexing Engine (IS321) ───────────────────────
// Pure functional commands `(state, payload) => { state, steps, errorKey? }`.
// Never mutates input state; every Step carries deep-cloned snapshots so
// PlaybackDock scrubbing works cleanly forward and backward.

import {
  FIELD_MODES,
  byteRangeOffsets,
  compileSlotsAndTape,
  encodeRecordTokens,
  formatTombstone,
  minTombstoneLength,
} from './encoding';
import { codeLinesFor } from './listings';
import type { FileMetrics, FileSlot, TapeByte } from './encoding';
import type { FileSystemState, LabelListNode, PrimaryIndexEntry, SecondaryIndexRow } from './presets';
export type { FileMetrics, FileSlot, TapeByte, FileSystemState, LabelListNode, PrimaryIndexEntry, SecondaryIndexRow };
import {
  BINDING_MODES,
  FIT_STRATEGIES,
  REMAINDER_POLICIES,
  buildPrimaryIndex,
  buildSecondaryStructures,
} from './presets';

/**
 * @typedef {import('./presets').FileSystemState} FileSystemState
 * @typedef {import('./presets').PrimaryIndexEntry} PrimaryIndexEntry
 * @typedef {import('./presets').SecondaryIndexRow} SecondaryIndexRow
 * @typedef {import('./presets').LabelListNode} LabelListNode
 * @typedef {import('./encoding').FileSlot} FileSlot
 * @typedef {{ from: string, to: string, tone: 'coral' as const | 'accent' | 'cobalt' | 'sage' }} StepArrow
 * @typedef {{ lo: number, mid: number, hi: number }} BinarySearchWindow
 * @typedef {{
 *   op: string,
 *   codeLines: { cpp: number, python: number, js: number },
 *   tagKey: string,
 *   msgKey: string,
 *   msgParams: Record<string, string | number>,
 *   msg: string,
 *   ramBuffer: string,
 *   syncOk: boolean,
 *   availHeader: number,
 *   slots: Required<FileSlot>[],
 *   tape: import('./encoding').TapeByte[],
 *   primaryIndex: PrimaryIndexEntry[],
 *   secIndexRows: SecondaryIndexRow[],
 *   labelList: LabelListNode[],
 *   metrics: import('./encoding').FileMetrics,
 *   hlSlotOffsets: number[],
 *   hlPks: string[],
 *   hlSecKeys: string[],
 *   hlLabelIdxs: number[],
 *   staleLabelIdxs: number[],
 *   binarySearch: BinarySearchWindow | null,
 *   ioOffsets: number[],
 *   arrows: StepArrow[],
 * }} FileStep
 * @typedef {{ state: FileSystemState, steps: FileStep[], errorKey?: string }} CommandResult
 */

/**
 * Clone slots so internal helper mutations never leak into previous state.
 *
 * @param {FileSlot[]} slots
 * @returns {FileSlot[]}
 */
export interface StepArrow { from: string; to: string; tone: string; }
export interface BinarySearchWindow { lo: number; mid: number; hi: number; }
export interface FileStep {
  op: string;
  codeLines: { cpp: number; python: number; js: number };
  tagKey: string;
  msgKey: string;
  msgParams: Record<string, string | number>;
  msg: string;
  ramBuffer: string;
  syncOk: boolean;
  availHeader: number;
  slots: Required<FileSlot>[];
  tape: TapeByte[];
  primaryIndex: PrimaryIndexEntry[];
  secIndexRows: SecondaryIndexRow[];
  labelList: LabelListNode[];
  metrics: FileMetrics;
  hlSlotOffsets: number[];
  hlPks: string[];
  hlSecKeys: string[];
  hlLabelIdxs: number[];
  staleLabelIdxs: number[];
  binarySearch: BinarySearchWindow | null;
  ioOffsets: number[];
  arrows: StepArrow[];
  [key: string]: unknown;
}
export interface CommandResult { state: FileSystemState; steps: FileStep[]; errorKey?: string; }

function cloneSlots<T extends FileSlot>(slots: T[]): T[] {
  return slots.map((slot) => ({ ...slot }));
}

/**
 * Clone secondary tables cleanly.
 *
 * @param {SecondaryIndexRow[]} secIndexRows
 * @param {LabelListNode[]} labelList
 * @returns {{ secIndexRows: SecondaryIndexRow[], labelList: LabelListNode[] }}
 */
function cloneSecondary(secIndexRows: SecondaryIndexRow[], labelList: LabelListNode[]) {
  return {
    secIndexRows: secIndexRows.map((row) => ({ ...row })),
    labelList: labelList.map((node) => ({ ...node })),
  };
}

/**
 * Re-thread deleted slots onto the AVAIL LIST according to the active fit policy.
 * - `first-fit`: preserves LIFO arrival order (`head` first, existing chain follows)
 * - `best-fit`: ascending by slot byte size (ties broken by offset)
 * - `worst-fit`: descending by slot byte size (ties broken by offset)
 *
 * @param {Required<FileSlot>[]} slots
 * @param {number} headOffset
 * @param {string} fitStrategy
 * @returns {{ slots: Required<FileSlot>[], availHeader: number }}
 */
function reorderAvailChain(slots: Required<FileSlot>[], headOffset: number, fitStrategy: string) {
  const nextSlots = slots.map((slot) => ({ ...slot }));
  const deleted = nextSlots.filter((slot) => slot.deleted);
  if (deleted.length === 0) {
    return { slots: nextSlots, availHeader: -1 };
  }

  /** @type {Required<FileSlot>[]} */
  let ordered = [];
  if (fitStrategy === 'first-fit') {
    let cur = headOffset;
    const seen = new Set();
    while (cur !== -1 && !seen.has(cur)) {
      seen.add(cur);
      const found = deleted.find((slot) => slot.offset === cur);
      if (!found) break;
      ordered.push(found);
      cur = found.nextAvail;
    }
    deleted.forEach((slot) => {
      if (!seen.has(slot.offset)) ordered.unshift(slot);
    });
  } else {
    ordered = [...deleted].sort((a, b) => (
      fitStrategy === 'best-fit'
        ? (a.size - b.size) || (a.offset - b.offset)
        : (b.size - a.size) || (a.offset - b.offset)
    ));
  }

  for (let i = 0; i < ordered.length; i += 1) {
    ordered[i].nextAvail = i + 1 < ordered.length ? ordered[i + 1].offset : -1;
  }

  return { slots: nextSlots, availHeader: ordered[0].offset };
}

/**
 * Rebuild a normalized immutable `FileSystemState` from working pieces.
 *
 * @param {FileSystemState} base
 * @param {{
 *   slots: FileSlot[],
 *   availHeader: number,
 *   syncOk?: boolean,
 *   nextSlotId?: number,
 *   fieldMode?: string,
 *   fitStrategy?: string,
 *   remainderPolicy?: string,
 *   binding?: string,
 *   secIndexRows?: SecondaryIndexRow[],
 *   labelList?: LabelListNode[],
 * }} patch
 * @returns {FileSystemState}
 */
interface CompileStatePatch {
  fieldMode?: string;
  fitStrategy?: string;
  remainderPolicy?: string;
  binding?: string;
  availHeader: number;
  syncOk?: boolean;
  nextSlotId?: number;
  slots: FileSlot[];
  secIndexRows?: SecondaryIndexRow[];
  labelList?: LabelListNode[];
}
function compileState(base: FileSystemState, patch: CompileStatePatch): FileSystemState {
  const fieldMode = patch.fieldMode ?? base.fieldMode;
  const fitStrategy = patch.fitStrategy ?? base.fitStrategy;
  const remainderPolicy = patch.remainderPolicy ?? base.remainderPolicy;
  const binding = patch.binding ?? base.binding;
  const syncOk = patch.syncOk ?? base.syncOk;
  const nextSlotId = patch.nextSlotId ?? base.nextSlotId;

  const compiled = compileSlotsAndTape(patch.slots, fieldMode);
  const primaryIndex = buildPrimaryIndex(compiled.slots);
  const { secIndexRows, labelList } = cloneSecondary(
    patch.secIndexRows ?? base.secIndexRows,
    patch.labelList ?? base.labelList,
  );

  return {
    fieldMode,
    fitStrategy,
    remainderPolicy,
    binding,
    availHeader: patch.availHeader,
    syncOk,
    nextSlotId,
    slots: compiled.slots,
    tape: compiled.tape,
    primaryIndex,
    secIndexRows,
    labelList,
    metrics: compiled.metrics,
  };
}

/**
 * Create a frozen, playback-safe step snapshot from a `FileSystemState`.
 *
 * @param {FileSystemState} state
 * @param {{
 *   op: string,
 *   marker: string,
 *   tagKey: string,
 *   msgKey: string,
 *   msgParams?: Record<string, string | number>,
 *   msg: string,
 *   ramBuffer?: string,
 *   syncOk?: boolean,
 *   hlSlotOffsets?: number[],
 *   hlPks?: string[],
 *   hlSecKeys?: string[],
 *   hlLabelIdxs?: number[],
 *   staleLabelIdxs?: number[],
 *   binarySearch?: BinarySearchWindow | null,
 *   ioOffsets?: number[],
 *   arrows?: StepArrow[],
 * }} details
 * @returns {FileStep}
 */
function makeStep(state: FileSystemState, details: Partial<FileStep> & { op: string; marker: string; tagKey: string; msgKey: string; msg: string }): FileStep {
  return {
    op: details.op,
    codeLines: codeLinesFor(details.op, details.marker),
    tagKey: details.tagKey,
    msgKey: details.msgKey,
    msgParams: details.msgParams ?? {},
    msg: details.msg,
    ramBuffer: details.ramBuffer ?? '',
    syncOk: details.syncOk ?? state.syncOk,
    availHeader: state.availHeader,
    slots: state.slots.map((slot) => ({ ...slot })),
    tape: state.tape.map((cell) => ({ ...cell })),
    primaryIndex: state.primaryIndex.map((entry) => ({ ...entry })),
    secIndexRows: state.secIndexRows.map((row) => ({ ...row })),
    labelList: state.labelList.map((node) => ({ ...node })),
    metrics: { ...state.metrics },
    hlSlotOffsets: details.hlSlotOffsets ? [...details.hlSlotOffsets] : [],
    hlPks: details.hlPks ? [...details.hlPks] : [],
    hlSecKeys: details.hlSecKeys ? [...details.hlSecKeys] : [],
    hlLabelIdxs: details.hlLabelIdxs ? [...details.hlLabelIdxs] : [],
    staleLabelIdxs: details.staleLabelIdxs ? [...details.staleLabelIdxs] : [],
    binarySearch: details.binarySearch ? { ...details.binarySearch } : null,
    ioOffsets: details.ioOffsets ? [...details.ioOffsets] : [],
    arrows: details.arrows ? details.arrows.map((arrow) => ({ ...arrow })) : [],
  };
}

/**
 * Append a new Label ID List node and prepend it to its secondary key chain.
 *
 * @param {SecondaryIndexRow[]} secRows
 * @param {LabelListNode[]} labels
 * @param {{ secKey: string, pk: string, offset: number, binding: string }} entry
 * @returns {{ secIndexRows: SecondaryIndexRow[], labelList: LabelListNode[], newIdx: number }}
 */
function prependSecondaryEntry(secRows: SecondaryIndexRow[], labels: LabelListNode[], { secKey, pk, offset, binding }: { secKey: string; pk: string; offset: number; binding: string }) {
  const { secIndexRows, labelList } = cloneSecondary(secRows, labels);
  const newIdx = labelList.length;
  const existing = secIndexRows.find((row) => row.secKey === secKey);
  const prevHead = existing ? existing.headIdx : -1;

  labelList.push({
    idx: newIdx,
    secKey,
    pk,
    ref: binding === 'late' ? pk : `@${offset}`,
    offset,
    next: prevHead,
  });

  if (existing) {
    existing.headIdx = newIdx;
    existing.count += 1;
  } else {
    secIndexRows.push({ secKey, headIdx: newIdx, count: 1 });
    secIndexRows.sort((a, b) => a.secKey.localeCompare(b.secKey));
  }

  return { secIndexRows, labelList, newIdx };
}

/**
 * Purge a primary key from Secondary/Label ID structures (used for Early Binding
 * deletions or composer change during in-place update) and compact indices.
 *
 * @param {LabelListNode[]} labels
 * @param {string} pkToRemove
 * @returns {{ secIndexRows: SecondaryIndexRow[], labelList: LabelListNode[] }}
 */
function purgePkFromSecondary(labels: LabelListNode[], pkToRemove: string) {
  const remaining = labels
    .filter((node) => node.pk !== pkToRemove)
    .map((node, idx) => ({ ...node, idx, next: -1 }));

  /** @type {Map<string, { headIdx: number, count: number }>} */
  const heads = new Map();
  for (let i = remaining.length - 1; i >= 0; i -= 1) {
    const key = remaining[i].secKey;
    const prev = heads.get(key);
    remaining[i].next = prev ? prev.headIdx : -1;
    heads.set(key, { headIdx: i, count: (prev?.count ?? 0) + 1 });
  }

  const secIndexRows = [...heads.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([secKey, meta]) => ({ secKey, headIdx: meta.headIdx, count: meta.count }));

  return { secIndexRows, labelList: remaining };
}

/**
 * Update a single PK's physical `@offset` inside Early-Bound Label ID nodes.
 *
 * @param {LabelListNode[]} labels
 * @param {string} pk
 * @param {number} newOffset
 * @param {string} binding
 * @returns {LabelListNode[]}
 */
function updateLabelOffsetForPk(labels: LabelListNode[], pk: string, newOffset: number, binding: string) {
  return labels.map((node) => (
    node.pk === pk
      ? { ...node, offset: newOffset, ref: binding === 'late' ? node.pk : `@${newOffset}` }
      : { ...node }
  ));
}

/**
 * Extract the ordered AVAIL LIST offsets for UI display.
 *
 * @param {{ availHeader: number, slots: Required<FileSlot>[] }} snapshot
 * @returns {{ offset: number, size: number }[]}
 */
export function getAvailChain(snapshot: { slots?: Required<FileSlot>[]; availHeader?: number } | null | undefined) {
  if (!snapshot?.slots) return [];
  /** @type {{ offset: number, size: number }[]} */
  const chain = [];
  let cur = snapshot.availHeader;
  const seen = new Set();
  while (cur !== -1 && !seen.has(cur)) {
    seen.add(cur);
    const slot = snapshot.slots.find((item) => item.offset === cur && item.deleted);
    if (!slot) break;
    chain.push({ offset: slot.offset, size: slot.size });
    cur = slot.nextAvail;
  }
  return chain;
}

// ── Policy & Encoding Mutators ──────────────────────────────────────────────

/**
 * Switch field serialization mode, preserving AVAIL chain topology by slot ID
 * while recalculating exact byte offsets across the Data File and Indexes.
 *
 * @param {FileSystemState} state
 * @param {string} nextMode
 * @returns {CommandResult}
 */
export function setFieldMode(state: FileSystemState, nextMode: string): CommandResult {
  if (!FIELD_MODES.includes(nextMode) || nextMode === state.fieldMode) {
    return { state, steps: [] };
  }

  const deletedByOldOffset = new Map<number, { id: number; [key: string]: unknown }>(
    state.slots.filter((slot) => slot.deleted).map((slot) => [slot.offset, slot]),
  );
  const headSlot = deletedByOldOffset.get(state.availHeader) ?? null;
  const nextIdBySlotId = new Map(
    state.slots
      .filter((slot) => slot.deleted)
      .map((slot) => [slot.id, deletedByOldOffset.get(slot.nextAvail)?.id ?? null]),
  );

  // Reset lockedSize on live slots when re-encoding so new field lengths apply cleanly
  const resetSlots = state.slots.map((slot) => (
    slot.deleted ? { ...slot } : { ...slot, lockedSize: 0 }
  ));
  const firstPass = compileSlotsAndTape(resetSlots, nextMode);
  const newOffsetById = new Map(firstPass.slots.map((slot) => [slot.id, slot.offset]));

  const remappedSlots = firstPass.slots.map((slot) => {
    if (!slot.deleted) return slot;
    const nextSlotId = nextIdBySlotId.get(slot.id);
    const nextAvail = nextSlotId != null ? (newOffsetById.get(nextSlotId) ?? -1) : -1;
    return { ...slot, nextAvail };
  });

  const availHeader = headSlot ? (newOffsetById.get((headSlot as { id: number }).id) ?? -1) : -1;
  const finalCompiled = compileSlotsAndTape(remappedSlots, nextMode);

  // Update Early-Bound label offsets; preserve Late-Binding PK refs (including any stale entries)
  const liveOffsetByPk = new Map(
    finalCompiled.slots.filter((s) => !s.deleted).map((s) => [s.pk, s.offset]),
  );
  const updatedLabels = state.labelList.map((node) => {
    const newOff = liveOffsetByPk.get(node.pk);
    if (newOff == null) return { ...node };
    return {
      ...node,
      offset: newOff,
      ref: state.binding === 'late' ? node.pk : `@${newOff}`,
    };
  });

  const nextState = compileState(state, {
    fieldMode: nextMode,
    slots: finalCompiled.slots,
    availHeader,
    secIndexRows: state.secIndexRows,
    labelList: updatedLabels,
  });

  return { state: nextState, steps: [] };
}

/**
 * Change AVAIL LIST placement strategy and reorder existing deleted holes.
 *
 * @param {FileSystemState} state
 * @param {string} nextFit
 * @returns {CommandResult}
 */
export function setFitStrategy(state: FileSystemState, nextFit: string): CommandResult {
  if (!FIT_STRATEGIES.includes(nextFit) || nextFit === state.fitStrategy) {
    return { state, steps: [] };
  }
  const { slots, availHeader } = reorderAvailChain(state.slots, state.availHeader, nextFit);
  const nextState = compileState(state, {
    fitStrategy: nextFit,
    slots,
    availHeader,
  });
  return { state: nextState, steps: [] };
}

/**
 * Switch remainder handling policy (`external` vs `internal`).
 *
 * @param {FileSystemState} state
 * @param {string} nextPolicy
 * @returns {CommandResult}
 */
export function setRemainderPolicy(state: FileSystemState, nextPolicy: string): CommandResult {
  if (!REMAINDER_POLICIES.includes(nextPolicy) || nextPolicy === state.remainderPolicy) {
    return { state, steps: [] };
  }
  return {
    state: { ...state, remainderPolicy: nextPolicy },
    steps: [],
  };
}

/**
 * Switch secondary-index binding (`late` PK refs vs `early` `@offset` refs).
 *
 * @param {FileSystemState} state
 * @param {string} nextBinding
 * @returns {CommandResult}
 */
export function setBinding(state: FileSystemState, nextBinding: string): CommandResult {
  if (!BINDING_MODES.includes(nextBinding) || nextBinding === state.binding) {
    return { state, steps: [] };
  }
  const { secIndexRows, labelList } = buildSecondaryStructures(state.slots, nextBinding);
  const nextState = compileState(state, {
    binding: nextBinding,
    slots: state.slots,
    availHeader: state.availHeader,
    secIndexRows,
    labelList,
  });
  return { state: nextState, steps: [] };
}

// ── Core Operations ─────────────────────────────────────────────────────────

/**
 * Delete a live slot in place by writing `*next|size|` onto the byte tape,
 * pushing it onto the AVAIL LIST, removing it from Primary Index, and applying
 * Late vs. Early binding semantics on the Secondary / Label ID List.
 *
 * @param {FileSystemState} state
 * @param {number} slotIndex
 * @returns {CommandResult}
 */
export function deleteRecord(state: FileSystemState, slotIndex: number): CommandResult {
  const target = state.slots[slotIndex];
  if (!target || target.deleted) {
    return { state, steps: [], errorKey: 'fileManagement:errors.selectLiveRow' };
  }

  const pk = target.pk;
  const prevHead = state.availHeader;
  /** @type {FileStep[]} */
  const steps = [];

  steps.push(makeStep(state, {
    op: 'delete',
    marker: 'locate',
    tagKey: 'fileManagement:tags.locateRecord',
    msgKey: 'fileManagement:steps.deleteLocate',
    msgParams: { pk, offset: target.offset, size: target.size, head: prevHead },
    msg: `Located "${pk}" at offset ${target.offset} (${target.size}B). Current AVAIL Header = ${prevHead}.`,
    hlSlotOffsets: [target.offset],
    hlPks: [pk],
    ioOffsets: byteRangeOffsets(target.offset, target.size),
    arrows: [{ from: `pi-${pk}`, to: `df-${target.offset}`, tone: 'accent' as const }],
  }));

  // Step 2: Write tombstone in-place & push onto AVAIL LIST (index temporarily DIRTY)
  const dirtySlots = cloneSlots(state.slots);
  dirtySlots[slotIndex] = {
    ...dirtySlots[slotIndex],
    deleted: true,
    lockedSize: 0,
    nextAvail: prevHead,
  };
  const preCompiled = compileSlotsAndTape(dirtySlots, state.fieldMode);
  const reordered = reorderAvailChain(preCompiled.slots, target.offset, state.fitStrategy);
  const deletedSlotAfter = reordered.slots[slotIndex];
  const tombstoneText = formatTombstone(deletedSlotAfter.nextAvail, deletedSlotAfter.size);

  const dirtyState = compileState(state, {
    slots: reordered.slots,
    availHeader: reordered.availHeader,
    syncOk: false,
  });
  // Keep old Primary Index visible during the DIRTY intermediate frame!
  const dirtySnapshot = {
    ...dirtyState,
    primaryIndex: state.primaryIndex.map((entry) => ({ ...entry })),
  };

  steps.push(makeStep(dirtySnapshot, {
    op: 'delete',
    marker: 'tombstone',
    tagKey: 'fileManagement:tags.writeTombstone',
    msgKey: 'fileManagement:steps.deleteTombstone',
    msgParams: {
      mark: tombstoneText,
      offset: target.offset,
      head: dirtyState.availHeader,
    },
    msg: `Wrote "${tombstoneText}" into Data File bytes at offset ${target.offset}, set AVAIL Header = ${dirtyState.availHeader} (Sync: DIRTY).`,
    syncOk: false,
    hlSlotOffsets: [target.offset],
    ioOffsets: byteRangeOffsets(target.offset, tombstoneText.length),
  }));

  // Step 3: Remove from Primary Index & apply Late vs Early binding on Secondary
  let nextSecRows = state.secIndexRows;
  let nextLabels = state.labelList;
  if (state.binding === 'early') {
    const purged = purgePkFromSecondary(state.labelList, pk);
    nextSecRows = purged.secIndexRows;
    nextLabels = purged.labelList;
  }

  const finalState = compileState(dirtyState, {
    slots: dirtyState.slots,
    availHeader: dirtyState.availHeader,
    syncOk: true,
    secIndexRows: nextSecRows,
    labelList: nextLabels,
  });

  const staleIdxs = state.binding === 'late'
    ? finalState.labelList.filter((node) => node.pk === pk).map((node) => node.idx)
    : [];

  steps.push(makeStep(finalState, {
    op: 'delete',
    marker: state.binding === 'late' ? 'index' : 'done',
    tagKey: state.binding === 'late'
      ? 'fileManagement:tags.deletedLate'
      : 'fileManagement:tags.deletedEarly',
    msgKey: state.binding === 'late'
      ? 'fileManagement:steps.deleteIndexLate'
      : 'fileManagement:steps.deleteIndexEarly',
    msgParams: { pk },
    msg: state.binding === 'late'
      ? `Removed "${pk}" from Primary Index (SYNCED). Secondary/Label ID List still references "${pk}" — Primary Index will block stale reads.`
      : `Removed "${pk}" from Primary Index and purged Early-Bound Secondary/Label ID references (SYNCED).`,
    syncOk: true,
    hlSlotOffsets: [target.offset],
    staleLabelIdxs: staleIdxs,
  }));

  return { state: finalState, steps };
}

/**
 * Insert a new record by walking the `*` AVAIL LIST (First/Best/Worst-Fit),
 * reclaiming a hole (handling External vs Internal fragmentation) or appending
 * at EOF, then updating Primary and Secondary indexes.
 *
 * @param {FileSystemState} state
 * @param {{ pk: string, composer: string, title: string }} payload
 * @returns {CommandResult}
 */
export function insertRecord(state: FileSystemState, payload: { pk?: string; composer?: string; title?: string }): CommandResult {
  const pk = String(payload.pk ?? '').trim().toUpperCase();
  const composer = String(payload.composer ?? '').trim().toUpperCase();
  const title = String(payload.title ?? '').trim() || 'Untitled';

  if (!pk || !composer) {
    return { state, steps: [], errorKey: 'fileManagement:errors.missingFields' };
  }
  if (state.slots.some((slot) => !slot.deleted && slot.pk === pk)) {
    return { state, steps: [], errorKey: 'fileManagement:errors.duplicatePk' };
  }

  const encodedTokens = encodeRecordTokens({ pk, composer, title }, state.fieldMode);
  const needed = encodedTokens.length;
  const ramSummary = `${pk}|${composer}|${title} (${needed}B)`;
  /** @type {FileStep[]} */
  const steps = [];

  steps.push(makeStep(state, {
    op: 'insert',
    marker: 'pack',
    tagKey: 'fileManagement:tags.packRam',
    msgKey: 'fileManagement:steps.insertPack',
    msgParams: {
      pk,
      needed,
      mode: state.fieldMode,
      head: state.availHeader,
      fit: state.fitStrategy,
    },
    msg: `Packed "${pk}" (${needed}B in ${state.fieldMode}). Walk AVAIL LIST (Header=${state.availHeader}) using ${state.fitStrategy}.`,
    ramBuffer: ramSummary,
  }));

  // Walk the AVAIL LIST chain
  let cur = state.availHeader;
  /** @type {Required<FileSlot> | null} */
  let prev = null;
  /** @type {Required<FileSlot> | null} */
  let chosen = null;
  const seen = new Set();

  while (cur !== -1 && !seen.has(cur)) {
    seen.add(cur);
    const slot = state.slots.find((item) => item.offset === cur && item.deleted);
    if (!slot) break;
    const fits = slot.size >= needed;
    steps.push(makeStep(state, {
      op: 'insert',
      marker: fits ? 'check' : 'walk',
      tagKey: fits ? 'fileManagement:tags.holeFits' : 'fileManagement:tags.holeTooSmall',
      msgKey: fits ? 'fileManagement:steps.insertHoleFits' : 'fileManagement:steps.insertHoleSkip',
      msgParams: {
        offset: slot.offset,
        size: slot.size,
        needed,
        next: slot.nextAvail,
      },
      msg: fits
        ? `AVAIL slot at offset ${slot.offset} has ${slot.size}B >= ${needed}B — reclaim this * slot.`
        : `AVAIL slot at offset ${slot.offset} has ${slot.size}B < ${needed}B — follow next pointer (${slot.nextAvail}).`,
      ramBuffer: `${pk} (${needed}B)`,
      hlSlotOffsets: [slot.offset ?? 0],
      ioOffsets: byteRangeOffsets(slot.offset, minTombstoneLength(slot.nextAvail, slot.size)),
    }));
    if (fits) {
      chosen = slot;
      break;
    }
    prev = slot;
    cur = slot.nextAvail;
  }

  let workingSlots: FileSlot[] = cloneSlots(state.slots);
  let nextAvailHeader = state.availHeader;
  let nextSlotId = state.nextSlotId;
  let insertedOffset: number;
  let remainderEvent = 'none';
  let remainderBytes = 0;
  let remainderOffset = -1;

  if (!chosen) {
    workingSlots.push({
      id: nextSlotId,
      pk,
      composer,
      title,
      deleted: false,
      nextAvail: -1,
      lockedSize: 0,
    });
    nextSlotId += 1;
    const compiled = compileSlotsAndTape(workingSlots, state.fieldMode);
    workingSlots = compiled.slots;
    insertedOffset = compiled.slots[compiled.slots.length - 1].offset;
  } else {
    const chosenIdx = workingSlots.findIndex((item) => item.id === chosen.id);
    const prevIdx = prev ? workingSlots.findIndex((item) => item.id === prev.id) : -1;

    if (prevIdx !== -1) {
      workingSlots[prevIdx].nextAvail = chosen.nextAvail;
    } else {
      nextAvailHeader = chosen.nextAvail;
    }

    const rem = chosen.size - needed;
    const minHeader = minTombstoneLength(nextAvailHeader, Math.max(rem, 1));
    workingSlots[chosenIdx] = {
      ...workingSlots[chosenIdx],
      pk,
      composer,
      title,
      deleted: false,
      nextAvail: -1,
      lockedSize: 0,
    };

    if (rem > 0 && state.remainderPolicy === 'external' && rem >= minHeader) {
      remainderEvent = 'external';
      remainderBytes = rem;
      workingSlots[chosenIdx].lockedSize = needed;
      workingSlots.splice(chosenIdx + 1, 0, {
        id: nextSlotId,
        pk: '',
        composer: '',
        title: '',
        deleted: true,
        size: rem,
        nextAvail: nextAvailHeader,
        lockedSize: 0,
      });
      nextSlotId += 1;

      const midCompiled = compileSlotsAndTape(workingSlots, state.fieldMode);
      const newHole = midCompiled.slots[chosenIdx + 1];
      remainderOffset = newHole.offset;
      const reordered = reorderAvailChain(midCompiled.slots, newHole.offset, state.fitStrategy);
      workingSlots = reordered.slots;
      nextAvailHeader = reordered.availHeader;
      insertedOffset = workingSlots[chosenIdx].offset ?? 0;
    } else if (rem > 0) {
      remainderEvent = state.remainderPolicy === 'external' ? 'tiny-internal' : 'internal';
      remainderBytes = rem;
      workingSlots[chosenIdx].lockedSize = chosen.size;
      const midCompiled = compileSlotsAndTape(workingSlots, state.fieldMode);
      workingSlots = midCompiled.slots;
      insertedOffset = workingSlots[chosenIdx].offset ?? 0;
    } else {
      const midCompiled = compileSlotsAndTape(workingSlots, state.fieldMode);
      workingSlots = midCompiled.slots;
      insertedOffset = workingSlots[chosenIdx].offset ?? 0;
    }
  }

  // Emit data-write + remainder frame (before indexes sync)
  const writtenState = compileState(state, {
    slots: workingSlots,
    availHeader: nextAvailHeader,
    nextSlotId,
    syncOk: false,
  });
  const writtenSnapshot = {
    ...writtenState,
    primaryIndex: state.primaryIndex.map((entry) => ({ ...entry })),
    secIndexRows: state.secIndexRows.map((row) => ({ ...row })),
    labelList: state.labelList.map((node) => ({ ...node })),
  };

  if (remainderEvent === 'external') {
    steps.push(makeStep(writtenSnapshot, {
      op: 'insert',
      marker: 'remainder',
      tagKey: 'fileManagement:tags.externalFrag',
      msgKey: 'fileManagement:steps.insertExternalSplit',
      msgParams: {
        pk,
        offset: insertedOffset,
        rem: remainderBytes,
        remOffset: remainderOffset,
        head: nextAvailHeader,
      },
      msg: `Wrote "${pk}" at offset ${insertedOffset} and returned ${remainderBytes}B remainder at offset ${remainderOffset} to AVAIL LIST (External Fragmentation).`,
      ramBuffer: 'Flushed',
      syncOk: false,
      hlSlotOffsets: [insertedOffset, remainderOffset],
      ioOffsets: byteRangeOffsets(insertedOffset, needed + remainderBytes),
    }));
  } else if (remainderEvent === 'tiny-internal') {
    steps.push(makeStep(writtenSnapshot, {
      op: 'insert',
      marker: 'remainder',
      tagKey: 'fileManagement:tags.tinySliver',
      msgKey: 'fileManagement:steps.insertTinyRemainder',
      msgParams: { pk, offset: insertedOffset, rem: remainderBytes },
      msg: `Wrote "${pk}" at offset ${insertedOffset}; ${remainderBytes}B remainder is too small for a *next|size| header, so it is absorbed as internal padding.`,
      ramBuffer: 'Flushed',
      syncOk: false,
      hlSlotOffsets: [insertedOffset],
      ioOffsets: byteRangeOffsets(insertedOffset, needed + remainderBytes),
    }));
  } else if (remainderEvent === 'internal') {
    steps.push(makeStep(writtenSnapshot, {
      op: 'insert',
      marker: 'remainder',
      tagKey: 'fileManagement:tags.internalFrag',
      msgKey: 'fileManagement:steps.insertInternalPad',
      msgParams: { pk, offset: insertedOffset, rem: remainderBytes },
      msg: `Wrote "${pk}" at offset ${insertedOffset} with ${remainderBytes}B trailing '-' padding (Internal Fragmentation).`,
      ramBuffer: 'Flushed',
      syncOk: false,
      hlSlotOffsets: [insertedOffset],
      ioOffsets: byteRangeOffsets(insertedOffset, needed + remainderBytes),
    }));
  } else {
    steps.push(makeStep(writtenSnapshot, {
      op: 'insert',
      marker: 'write',
      tagKey: chosen ? 'fileManagement:tags.reclaimExact' : 'fileManagement:tags.appendEof',
      msgKey: chosen ? 'fileManagement:steps.insertExactFit' : 'fileManagement:steps.insertAppendEof',
      msgParams: { pk, offset: insertedOffset, needed },
      msg: chosen
        ? `Exact fit! Wrote "${pk}" (${needed}B) into reclaimed slot at offset ${insertedOffset}.`
        : `No fitting hole in AVAIL LIST — appended "${pk}" (${needed}B) at EOF offset ${insertedOffset}.`,
      ramBuffer: 'Flushed',
      syncOk: false,
      hlSlotOffsets: [insertedOffset],
      ioOffsets: byteRangeOffsets(insertedOffset, needed),
    }));
  }

  // Final step: Sync Primary Index + prepend Secondary/Label ID List link
  const { secIndexRows, labelList, newIdx } = prependSecondaryEntry(
    state.secIndexRows,
    state.labelList,
    { secKey: composer, pk, offset: insertedOffset, binding: state.binding },
  );

  const finalState = compileState(writtenState, {
    slots: writtenState.slots,
    availHeader: nextAvailHeader,
    nextSlotId,
    syncOk: true,
    secIndexRows,
    labelList,
  });

  /** @type {StepArrow[]} */
  const finalArrows = [
    { from: `sec-${composer}`, to: `lbl-${newIdx}`, tone: 'cobalt' as const },
    {
      from: `lbl-${newIdx}`,
      to: state.binding === 'late' ? `pi-${pk}` : `df-${insertedOffset}`,
      tone: 'cobalt' as const,
    },
    { from: `pi-${pk}`, to: `df-${insertedOffset}`, tone: 'accent' as const },
  ];

  steps.push(makeStep(finalState, {
    op: 'insert',
    marker: 'done',
    tagKey: chosen ? 'fileManagement:tags.reclaimedIndexed' : 'fileManagement:tags.appendedIndexed',
    msgKey: 'fileManagement:steps.insertIndexed',
    msgParams: { pk, offset: insertedOffset, composer, labelIdx: newIdx },
    msg: `Indexed "${pk}" -> ${insertedOffset} in Primary Index and linked "${composer}" -> LabelList[#${newIdx}] (SYNCED).`,
    ramBuffer: 'Idle',
    syncOk: true,
    hlSlotOffsets: [insertedOffset],
    hlPks: [pk],
    hlSecKeys: [composer],
    hlLabelIdxs: [newIdx],
    ioOffsets: byteRangeOffsets(insertedOffset, needed),
    arrows: finalArrows,
  }));

  return { state: finalState, steps };
}

/**
 * Update a live record's Composer and/or Title.
 * - Fits in current slot (`newSize <= slot.size`): overwrites in place,
 *   preserving Primary Index offset and showing internal padding if shorter.
 * - Grows past slot (`newSize > slot.size`): marks old slot `*` onto AVAIL LIST,
 *   allocates a new slot (AVAIL/EOF), updates Primary Index offset, and keeps
 *   Late-Bound Secondary references valid without rewriting the Label ID List!
 *
 * @param {FileSystemState} state
 * @param {number} slotIndex
 * @param {{ composer: string, title: string }} payload
 * @returns {CommandResult}
 */
export function updateRecord(state: FileSystemState, slotIndex: number, payload: { pk?: string; composer?: string; title?: string }): CommandResult {
  const target = state.slots[slotIndex];
  if (!target || target.deleted) {
    return { state, steps: [], errorKey: 'fileManagement:errors.selectLiveRow' };
  }

  const pk = target.pk;
  const nextComposer = String(payload.composer ?? '').trim().toUpperCase();
  const nextTitle = String(payload.title ?? '').trim() || 'Untitled';
  if (!nextComposer) {
    return { state, steps: [], errorKey: 'fileManagement:errors.missingComposer' };
  }

  const newTokens = encodeRecordTokens({ pk, composer: nextComposer, title: nextTitle }, state.fieldMode);
  const newSize = newTokens.length;
  const composerChanged = nextComposer !== target.composer;
  /** @type {FileStep[]} */
  const steps = [];

  steps.push(makeStep(state, {
    op: 'update',
    marker: 'pack',
    tagKey: 'fileManagement:tags.packUpdate',
    msgKey: 'fileManagement:steps.updateCompare',
    msgParams: { pk, newSize, slotSize: target.size, offset: target.offset },
    msg: `Packed updated "${pk}" (${newSize}B) vs. current slot at offset ${target.offset} (${target.size}B).`,
    ramBuffer: `${pk}|${nextComposer}|${nextTitle} (${newSize}B)`,
    hlSlotOffsets: [target.offset],
    hlPks: [pk],
  }));

  if (newSize <= target.size) {
    const workingSlots: FileSlot[] = cloneSlots(state.slots);
    workingSlots[slotIndex] = {
      ...workingSlots[slotIndex],
      composer: nextComposer,
      title: nextTitle,
      lockedSize: target.size,
    };

    let nextSecRows = state.secIndexRows;
    let nextLabels = state.labelList;
    if (composerChanged) {
      const purged = purgePkFromSecondary(state.labelList, pk);
      const added = prependSecondaryEntry(purged.secIndexRows, purged.labelList, {
        secKey: nextComposer,
        pk,
        offset: target.offset,
        binding: state.binding,
      });
      nextSecRows = added.secIndexRows;
      nextLabels = added.labelList;
    }

    const finalState = compileState(state, {
      slots: workingSlots,
      availHeader: state.availHeader,
      syncOk: true,
      secIndexRows: nextSecRows,
      labelList: nextLabels,
    });
    const waste = target.size - newSize;

    steps.push(makeStep(finalState, {
      op: 'update',
      marker: 'inPlace',
      tagKey: 'fileManagement:tags.updatedInPlace',
      msgKey: 'fileManagement:steps.updateInPlace',
      msgParams: { pk, offset: target.offset, newSize, waste },
      msg: `Updated "${pk}" in place at offset ${target.offset} (${newSize}B + ${waste}B pad). Primary Index offset stayed unchanged.`,
      ramBuffer: 'Flushed',
      hlSlotOffsets: [target.offset],
      hlPks: [pk],
      hlSecKeys: composerChanged ? [nextComposer] : [],
      ioOffsets: byteRangeOffsets(target.offset, target.size),
      arrows: [{ from: `pi-${pk}`, to: `df-${target.offset}`, tone: 'sage' as const }],
    }));

    return { state: finalState, steps };
  }

  // Record grew: mark old slot deleted onto AVAIL, then allocate via AVAIL or EOF
  const oldOffset = target.offset;
  let workingSlots: FileSlot[] = cloneSlots(state.slots);
  workingSlots[slotIndex] = {
    ...workingSlots[slotIndex],
    deleted: true,
    lockedSize: 0,
    nextAvail: state.availHeader,
  };
  const midCompiled = compileSlotsAndTape(workingSlots, state.fieldMode);
  const reordered = reorderAvailChain(midCompiled.slots, oldOffset, state.fitStrategy);
  let nextAvailHeader = reordered.availHeader;
  workingSlots = reordered.slots;

  const midState = compileState(state, {
    slots: workingSlots,
    availHeader: nextAvailHeader,
    syncOk: false,
  });

  steps.push(makeStep(midState, {
    op: 'update',
    marker: 'relocate',
    tagKey: 'fileManagement:tags.relocateOld',
    msgKey: 'fileManagement:steps.updateRelocateDelete',
    msgParams: { pk, newSize, slotSize: target.size, oldOffset },
    msg: `Record "${pk}" grew (${newSize}B > ${target.size}B): marked old offset ${oldOffset} as '*' on AVAIL LIST.`,
    ramBuffer: `${pk} (${newSize}B)`,
    syncOk: false,
    hlSlotOffsets: [oldOffset],
    ioOffsets: byteRangeOffsets(oldOffset, minTombstoneLength(reordered.slots[slotIndex].nextAvail, target.size)),
  }));

  // Find a fitting hole in AVAIL or append to EOF
  let cur = nextAvailHeader;
  let prevIdx = -1;
  let chosenIdx = -1;
  const seen = new Set();
  while (cur !== -1 && !seen.has(cur)) {
    seen.add(cur);
    const idx = workingSlots.findIndex((item) => item.offset === cur && item.deleted);
    if (idx === -1) break;
    if ((workingSlots[idx].size ?? 0) >= newSize) {
      chosenIdx = idx;
      break;
    }
    prevIdx = idx;
    cur = workingSlots[idx].nextAvail;
  }

  let nextSlotId = state.nextSlotId;
  let newOffset: number;

  if (chosenIdx === -1) {
    workingSlots.push({
      id: nextSlotId,
      pk,
      composer: nextComposer,
      title: nextTitle,
      deleted: false,
      nextAvail: -1,
      lockedSize: 0,
    });
    nextSlotId += 1;
    const afterAlloc = compileSlotsAndTape(workingSlots, state.fieldMode);
    workingSlots = afterAlloc.slots;
    newOffset = workingSlots[workingSlots.length - 1].offset ?? 0;
  } else {
    const hole = workingSlots[chosenIdx];
    if (prevIdx !== -1) workingSlots[prevIdx].nextAvail = hole.nextAvail;
    else nextAvailHeader = hole.nextAvail;

    const rem = (hole.size ?? 0) - newSize;
    const minHeader = minTombstoneLength(nextAvailHeader, Math.max(rem, 1));
    workingSlots[chosenIdx] = {
      ...hole,
      pk,
      composer: nextComposer,
      title: nextTitle,
      deleted: false,
      nextAvail: -1,
      lockedSize: rem > 0 && (state.remainderPolicy === 'internal' || rem < minHeader) ? (hole.size ?? newSize) : newSize,
    };

    if (rem > 0 && state.remainderPolicy === 'external' && rem >= minHeader) {
      workingSlots.splice(chosenIdx + 1, 0, {
        id: nextSlotId,
        pk: '',
        composer: '',
        title: '',
        deleted: true,
        size: rem,
        nextAvail: nextAvailHeader,
        lockedSize: 0,
      });
      nextSlotId += 1;
      const splitComp = compileSlotsAndTape(workingSlots, state.fieldMode);
      const holeOffset = splitComp.slots[chosenIdx + 1].offset;
      const reord = reorderAvailChain(splitComp.slots, holeOffset, state.fitStrategy);
      workingSlots = reord.slots;
      nextAvailHeader = reord.availHeader;
    } else {
      workingSlots = compileSlotsAndTape(workingSlots, state.fieldMode).slots;
    }
    newOffset = workingSlots[chosenIdx].offset ?? 0;
  }

  let nextSecRows = state.secIndexRows;
  let nextLabels = state.labelList;
  if (composerChanged) {
    const purged = purgePkFromSecondary(state.labelList, pk);
    const added = prependSecondaryEntry(purged.secIndexRows, purged.labelList, {
      secKey: nextComposer,
      pk,
      offset: newOffset,
      binding: state.binding,
    });
    nextSecRows = added.secIndexRows;
    nextLabels = added.labelList;
  } else if (state.binding === 'early') {
    nextLabels = updateLabelOffsetForPk(state.labelList, pk, newOffset, 'early');
  }

  const finalState = compileState(state, {
    slots: workingSlots,
    availHeader: nextAvailHeader,
    nextSlotId,
    syncOk: true,
    secIndexRows: nextSecRows,
    labelList: nextLabels,
  });

  steps.push(makeStep(finalState, {
    op: 'update',
    marker: 'index',
    tagKey: 'fileManagement:tags.relocated',
    msgKey: state.binding === 'late' && !composerChanged
      ? 'fileManagement:steps.updateRelocatedLate'
      : 'fileManagement:steps.updateRelocatedEarly',
    msgParams: { pk, oldOffset, newOffset },
    msg: state.binding === 'late' && !composerChanged
      ? `Relocated "${pk}" to offset ${newOffset} and updated Primary Index. Late-Bound Secondary/Label ID List needed ZERO edits!`
      : `Relocated "${pk}" from ${oldOffset} to ${newOffset} and updated Primary + Secondary index pointers.`,
    ramBuffer: 'Flushed',
    syncOk: true,
    hlSlotOffsets: [newOffset],
    hlPks: [pk],
    hlSecKeys: [nextComposer],
    ioOffsets: byteRangeOffsets(newOffset, newSize),
    arrows: [{ from: `pi-${pk}`, to: `df-${newOffset}`, tone: 'sage' as const }],
  }));

  return { state: finalState, steps };
}

/**
 * Step-by-step binary search on the sorted Primary Index (`O(log n)` in RAM)
 * followed by a single direct `seekg(offset)` disk I/O to the Data File.
 *
 * @param {FileSystemState} state
 * @param {string} rawPk
 * @returns {CommandResult}
 */
export function searchPrimaryKey(state: FileSystemState, rawPk: string): CommandResult {
  const pk = String(rawPk ?? '').trim().toUpperCase();
  if (!pk) {
    return { state, steps: [], errorKey: 'fileManagement:errors.emptySearchPk' };
  }

  const pi = state.primaryIndex;
  /** @type {FileStep[]} */
  const steps = [];
  let lo = 0;
  let hi = pi.length - 1;
  let probes = 0;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const entry = pi[mid];
    probes += 1;
    const cmp = entry.pk.localeCompare(pk);

    if (cmp === 0) {
      steps.push(makeStep(state, {
        op: 'searchPk',
        marker: 'found',
        tagKey: 'fileManagement:tags.pkMatched',
        msgKey: 'fileManagement:steps.searchPkHit',
        msgParams: { pk, mid, offset: entry.offset, probes },
        msg: `Binary search probe #${probes}: mid=${mid} matched "${pk}" -> byte offset ${entry.offset}.`,
        hlPks: [pk],
        binarySearch: { lo, mid, hi },
      }));

      const slot = state.slots.find((item) => item.offset === entry.offset && !item.deleted);
      steps.push(makeStep(state, {
        op: 'searchPk',
        marker: 'seek',
        tagKey: 'fileManagement:tags.directSeek',
        msgKey: 'fileManagement:steps.searchPkSeek',
        msgParams: { pk, offset: entry.offset, size: slot?.size ?? 0 },
        msg: `seekg(${entry.offset}) retrieved "${pk}" (${slot?.size ?? 0}B) in 1 direct disk I/O.`,
        hlPks: [pk],
        hlSlotOffsets: [entry.offset],
        ioOffsets: slot ? byteRangeOffsets(slot.offset, slot.size) : [],
        arrows: [{ from: `pi-${pk}`, to: `df-${entry.offset}`, tone: 'sage' as const }],
      }));
      return { state, steps };
    }

    steps.push(makeStep(state, {
      op: 'searchPk',
      marker: 'probe',
      tagKey: 'fileManagement:tags.binaryProbe',
      msgKey: cmp < 0 ? 'fileManagement:steps.searchPkGoRight' : 'fileManagement:steps.searchPkGoLeft',
      msgParams: { probes, mid, midPk: entry.pk, targetPk: pk },
      msg: cmp < 0
        ? `Probe #${probes}: Primary[${mid}]="${entry.pk}" < "${pk}" -> narrow search right.`
        : `Probe #${probes}: Primary[${mid}]="${entry.pk}" > "${pk}" -> narrow search left.`,
      hlPks: [entry.pk],
      binarySearch: { lo, mid, hi },
    }));

    if (cmp < 0) lo = mid + 1;
    else hi = mid - 1;
  }

  steps.push(makeStep(state, {
    op: 'searchPk',
    marker: 'miss',
    tagKey: 'fileManagement:tags.notFound',
    msgKey: 'fileManagement:steps.searchPkMiss',
    msgParams: { pk, probes },
    msg: `Binary search exhausted after ${probes} probe(s): "${pk}" is not in Primary Index.`,
  }));

  return { state, steps };
}

/**
 * Search by Secondary Key (`Composer`):
 * 1. Locate `Composer -> HeadPtr` in Secondary Index.
 * 2. Step node-by-node through the linked `Label ID List` (`next` pointers).
 * 3. Under Late Binding: verify each `PK` against Primary Index (blocking stale
 *    deleted records safely) before seeking Data File.
 *    Under Early Binding: jump directly to `@offset` in Data File.
 *
 * @param {FileSystemState} state
 * @param {string} rawComposer
 * @returns {CommandResult}
 */
export function searchSecondaryKey(state: FileSystemState, rawComposer: string): CommandResult {
  const composer = String(rawComposer ?? '').trim().toUpperCase();
  if (!composer) {
    return { state, steps: [], errorKey: 'fileManagement:errors.emptySearchSec' };
  }

  const secRow = state.secIndexRows.find((row) => row.secKey === composer);
  if (!secRow || secRow.headIdx === -1) {
    return {
      state,
      steps: [makeStep(state, {
        op: 'searchSec',
        marker: 'head',
        tagKey: 'fileManagement:tags.notFound',
        msgKey: 'fileManagement:steps.searchSecMiss',
        msgParams: { composer },
        msg: `Composer "${composer}" was not found in Secondary Index.`,
      })],
    };
  }

  /** @type {FileStep[]} */
  const steps = [];
  /** @type {LabelListNode[]} */
  const chainNodes = [];
  let cur = secRow.headIdx;
  const seen = new Set();

  while (cur !== -1 && !seen.has(cur)) {
    seen.add(cur);
    const node = state.labelList[cur];
    if (!node) break;
    chainNodes.push(node);
    const visitedIdxs = chainNodes.map((item) => item.idx);
    /** @type {StepArrow[]} */
    const walkArrows = [
      { from: `sec-${composer}`, to: `lbl-${secRow.headIdx}`, tone: 'cobalt' as const },
    ];
    for (let i = 0; i + 1 < chainNodes.length; i += 1) {
      walkArrows.push({
        from: `lbl-${chainNodes[i].idx}`,
        to: `lbl-${chainNodes[i + 1].idx}`,
        tone: 'cobalt' as const,
      });
    }

    steps.push(makeStep(state, {
      op: 'searchSec',
      marker: chainNodes.length === 1 ? 'head' : 'walk',
      tagKey: 'fileManagement:tags.followChain',
      msgKey: node.next === -1
        ? 'fileManagement:steps.searchSecNodeEnd'
        : 'fileManagement:steps.searchSecNodeNext',
      msgParams: {
        composer,
        idx: node.idx,
        ref: node.ref,
        next: node.next,
      },
      msg: node.next === -1
        ? `LabelList[#${node.idx}] holds "${node.ref}" with next=-1 (end of "${composer}" chain).`
        : `LabelList[#${node.idx}] holds "${node.ref}" -> follow next pointer to #${node.next}.`,
      hlSecKeys: [composer],
      hlLabelIdxs: visitedIdxs,
      arrows: walkArrows,
    }));

    cur = node.next;
  }

  const allLabelIdxs = chainNodes.map((item) => item.idx);
  const piMap = new Map(state.primaryIndex.map((entry) => [entry.pk, entry.offset]));

  if (state.binding === 'late') {
    const liveNodes = chainNodes.filter((node) => piMap.has(node.pk));
    const staleNodes = chainNodes.filter((node) => !piMap.has(node.pk));

    /** @type {StepArrow[]} */
    const verifyArrows = [
      { from: `sec-${composer}`, to: `lbl-${secRow.headIdx}`, tone: 'cobalt' as const },
      ...liveNodes.map((node) => ({
        from: `lbl-${node.idx}`,
        to: `pi-${node.pk}`,
        tone: /** @type {'cobalt'} */ ('cobalt'),
      })),
    ];

    steps.push(makeStep(state, {
      op: 'searchSec',
      marker: 'verify',
      tagKey: staleNodes.length
        ? 'fileManagement:tags.blockedStale'
        : 'fileManagement:tags.verifyPrimary',
      msgKey: staleNodes.length
        ? 'fileManagement:steps.searchSecLateBlocked'
        : 'fileManagement:steps.searchSecLateVerified',
      msgParams: {
        live: liveNodes.map((n) => n.pk).join(', ') || '—',
        stale: staleNodes.map((n) => n.pk).join(', '),
      },
      msg: staleNodes.length
        ? `Late Binding check: Primary Index approved [${liveNodes.map((n) => n.pk).join(', ') || 'none'}] and safely blocked deleted [${staleNodes.map((n) => n.pk).join(', ')}].`
        : `Late Binding check: verified [${liveNodes.map((n) => n.pk).join(', ')}] through Primary Index.`,
      hlSecKeys: [composer],
      hlLabelIdxs: allLabelIdxs,
      hlPks: liveNodes.map((node) => node.pk),
      staleLabelIdxs: staleNodes.map((node) => node.idx),
      arrows: verifyArrows,
    }));

    const liveOffsets = liveNodes.map((node) => /** @type {number} */ (piMap.get(node.pk)));
    const ioOffsets = liveOffsets.flatMap((offset) => {
      const slot = state.slots.find((item) => item.offset === offset && !item.deleted);
      return slot ? byteRangeOffsets(slot.offset, slot.size) : [];
    });
    /** @type {StepArrow[]} */
    const seekArrows = [
      ...verifyArrows,
      ...liveNodes.map((node) => ({
        from: `pi-${node.pk}`,
        to: `df-${piMap.get(node.pk)}`,
        tone: /** @type {'sage'} */ ('sage'),
      })),
    ];

    steps.push(makeStep(state, {
      op: 'searchSec',
      marker: 'seek',
      tagKey: 'fileManagement:tags.seekRecords',
      msgKey: 'fileManagement:steps.searchSecRetrieved',
      msgParams: { count: liveNodes.length, composer },
      msg: `Retrieved ${liveNodes.length} live record(s) for "${composer}" from Data File.`,
      hlSecKeys: [composer],
      hlLabelIdxs: allLabelIdxs,
      hlPks: liveNodes.map((node) => node.pk),
      staleLabelIdxs: staleNodes.map((node) => node.idx),
      hlSlotOffsets: liveOffsets.filter((o): o is number => o !== undefined),
      ioOffsets,
      arrows: seekArrows,
    }));

    return { state, steps };
  }

  // Early Binding: jump directly from Label ID List `@offset` to Data File
  const matchedSlots = chainNodes
    .map((node) => ({ node, slot: state.slots.find((item) => item.offset === node.offset && !item.deleted) }))
    .filter((pair) => Boolean(pair.slot));
  const offsets = matchedSlots.map((pair) => pair.slot!.offset);
  const ioOffsets = matchedSlots.flatMap((pair) => (
    pair.slot ? byteRangeOffsets(pair.slot!.offset, pair.slot.size) : []
  ));
  /** @type {StepArrow[]} */
  const directArrows = [
    { from: `sec-${composer}`, to: `lbl-${secRow.headIdx}`, tone: 'cobalt' as const },
    ...matchedSlots.map((pair) => ({
      from: `lbl-${pair.node.idx}`,
      to: `df-${pair.slot?.offset}`,
      tone: /** @type {'sage'} */ ('sage'),
    })),
  ];

  steps.push(makeStep(state, {
    op: 'searchSec',
    marker: 'seek',
    tagKey: 'fileManagement:tags.earlyDirectSeek',
    msgKey: 'fileManagement:steps.searchSecEarlyDirect',
    msgParams: { count: matchedSlots.length, composer },
    msg: `Early Binding jumped directly from Label ID List @offsets to Data File (skipping Primary Index) and retrieved ${matchedSlots.length} record(s).`,
    hlSecKeys: [composer],
    hlLabelIdxs: allLabelIdxs,
    hlSlotOffsets: offsets,
    ioOffsets,
    arrows: directArrows,
  }));

  return { state, steps };
}

/**
 * Scan the Data File sequentially from offset 0, paying I/O to read/skip `*` holes.
 *
 * @param {FileSystemState} state
 * @returns {CommandResult}
 */
export function sequentialScan(state: FileSystemState): CommandResult {
  let reads = 0;
  let skipped = 0;
  const steps = state.slots.map((slot) => {
    reads += 1;
    if (slot.deleted) {
      skipped += 1;
      return makeStep(state, {
        op: 'seqScan',
        marker: 'skip',
        tagKey: 'fileManagement:tags.skipDeleted',
        msgKey: 'fileManagement:steps.scanSkip',
        msgParams: { offset: slot.offset, size: slot.size, reads, skipped },
        msg: `I/O #${reads}: offset ${slot.offset} starts with '*' (${slot.size}B) — skipped deleted AVAIL slot.`,
        hlSlotOffsets: [slot.offset ?? 0],
        ioOffsets: byteRangeOffsets(slot.offset, 1),
      });
    }
    return makeStep(state, {
      op: 'seqScan',
      marker: 'read',
      tagKey: 'fileManagement:tags.readRecord',
      msgKey: 'fileManagement:steps.scanRead',
      msgParams: { pk: slot.pk, offset: slot.offset, size: slot.size, reads },
      msg: `I/O #${reads}: read active record "${slot.pk}" at offset ${slot.offset} (${slot.size}B).`,
      hlSlotOffsets: [slot.offset ?? 0],
      hlPks: [slot.pk],
      ioOffsets: byteRangeOffsets(slot.offset, slot.size),
    });
  });

  return { state, steps };
}

/**
 * Coalesce physically adjacent `*` deleted slots into larger contiguous holes
 * without moving any live records.
 *
 * @param {FileSystemState} state
 * @returns {CommandResult}
 */
export function coalesceAvail(state: FileSystemState): CommandResult {
  /** @type {FileStep[]} */
  const steps = [];
  const workingSlots: FileSlot[] = cloneSlots(state.slots);
  let mergedCount = 0;
  const mergedOffsets = [];

  for (let i = 0; i + 1 < workingSlots.length;) {
    if (workingSlots[i].deleted && workingSlots[i + 1].deleted) {
      const left = workingSlots[i];
      const right = workingSlots[i + 1];
      const combinedSize = (left.size ?? 0) + (right.size ?? 0);
      mergedCount += 1;
      mergedOffsets.push(left.offset ?? 0);
      workingSlots[i] = { ...left, size: combinedSize };
      workingSlots.splice(i + 1, 1);
    } else {
      i += 1;
    }
  }

  if (mergedCount === 0) {
    return {
      state,
      steps: [makeStep(state, {
        op: 'coalesce',
        marker: 'scan',
        tagKey: 'fileManagement:tags.noAdjacentHoles',
        msgKey: 'fileManagement:steps.coalesceNone',
        msgParams: {},
        msg: 'No physically adjacent * holes found to coalesce.',
      })],
    };
  }

  steps.push(makeStep(state, {
    op: 'coalesce',
    marker: 'scan',
    tagKey: 'fileManagement:tags.coalesceStart',
    msgKey: 'fileManagement:steps.coalesceBefore',
    msgParams: { count: mergedCount },
    msg: `Found ${mergedCount} adjacent * hole pair(s) to merge without relocating live records.`,
    hlSlotOffsets: state.slots.filter((s) => s.deleted).map((s) => s.offset),
  }));

  const preCompiled = compileSlotsAndTape(workingSlots, state.fieldMode);
  const reordered = reorderAvailChain(preCompiled.slots, state.availHeader, state.fitStrategy);
  const finalState = compileState(state, {
    slots: reordered.slots,
    availHeader: reordered.availHeader,
  });

  steps.push(makeStep(finalState, {
    op: 'coalesce',
    marker: 'done',
    tagKey: 'fileManagement:tags.coalesced',
    msgKey: 'fileManagement:steps.coalesceDone',
    msgParams: { count: mergedCount, head: finalState.availHeader },
    msg: `Merged ${mergedCount} adjacent hole pair(s) into larger contiguous AVAIL slot(s). Live record offsets stayed untouched.`,
    hlSlotOffsets: finalState.slots.filter((s) => s.deleted).map((s) => s.offset),
    ioOffsets: finalState.slots
      .filter((s) => s.deleted)
      .flatMap((s) => byteRangeOffsets(s.offset, minTombstoneLength(s.nextAvail, s.size))),
  }));

  return { state: finalState, steps };
}

/**
 * Compact the Data File: drop all `*` holes and internal padding, reset
 * `AVAIL Header = -1`, update Primary Index offsets, and demonstrate Late vs.
 * Early Binding impact on Secondary Index / Label ID List.
 *
 * @param {FileSystemState} state
 * @returns {CommandResult}
 */
export function compactFile(state: FileSystemState): CommandResult {
  const before = makeStep(state, {
    op: 'compact',
    marker: 'start',
    tagKey: 'fileManagement:tags.beforeCompact',
    msgKey: 'fileManagement:steps.compactBefore',
    msgParams: {
      holes: state.metrics.deletedCount,
      freeBytes: state.metrics.freeBytes,
      waste: state.metrics.internalWaste,
    },
    msg: `Starting compaction: ${state.metrics.deletedCount} hole(s) (${state.metrics.freeBytes}B) and ${state.metrics.internalWaste}B internal padding to reclaim.`,
    syncOk: false,
    hlSlotOffsets: state.slots.filter((s) => s.deleted || s.internalWaste > 0).map((s) => s.offset),
  });

  const liveSlots = state.slots
    .filter((slot) => !slot.deleted)
    .map((slot) => ({ ...slot, lockedSize: 0, nextAvail: -1 }));
  const compiled = compileSlotsAndTape(liveSlots, state.fieldMode);

  // Under Early Binding, physical byte offsets inside Label ID List MUST be rewritten.
  // Under Late Binding, Label ID List stores PKs, so it remains completely valid without rewrites!
  let nextSecRows = state.secIndexRows;
  let nextLabels = state.labelList;
  if (state.binding === 'early') {
    const rebuilt = buildSecondaryStructures(compiled.slots, 'early');
    nextSecRows = rebuilt.secIndexRows;
    nextLabels = rebuilt.labelList;
  }

  const finalState = compileState(state, {
    slots: compiled.slots,
    availHeader: -1,
    syncOk: true,
    secIndexRows: nextSecRows,
    labelList: nextLabels,
  });

  const after = makeStep(finalState, {
    op: 'compact',
    marker: 'done',
    tagKey: 'fileManagement:tags.compacted',
    msgKey: state.binding === 'late'
      ? 'fileManagement:steps.compactDoneLate'
      : 'fileManagement:steps.compactDoneEarly',
    msgParams: {
      live: finalState.metrics.liveCount,
      bytes: finalState.metrics.totalBytes,
    },
    msg: state.binding === 'late'
      ? `Compacted to ${finalState.metrics.liveCount} live records (${finalState.metrics.totalBytes}B), AVAIL=-1. Primary Index updated; Late-Bound Secondary stayed untouched!`
      : `Compacted to ${finalState.metrics.liveCount} live records (${finalState.metrics.totalBytes}B), AVAIL=-1. Updated Primary Index AND rewrote Early-Bound Secondary @offsets.`,
    syncOk: true,
    hlSlotOffsets: finalState.slots.map((s) => s.offset),
    hlPks: finalState.primaryIndex.map((entry) => entry.pk),
    ioOffsets: byteRangeOffsets(0, finalState.metrics.totalBytes),
  });

  return { state: finalState, steps: [before, after] };
}

/**
 * Rebuild Secondary Index & Label ID List from live slots, purging any stale
 * Late-Binding references left behind by previous deletes.
 *
 * @param {FileSystemState} state
 * @returns {CommandResult}
 */
export function rebuildSecondaryIndex(state: FileSystemState): CommandResult {
  const staleBefore = state.labelList.filter(
    (node) => !state.primaryIndex.some((entry) => entry.pk === node.pk),
  ).length;

  const { secIndexRows, labelList } = buildSecondaryStructures(state.slots, state.binding);
  const finalState = compileState(state, {
    slots: state.slots,
    availHeader: state.availHeader,
    syncOk: true,
    secIndexRows,
    labelList,
  });

  const step = makeStep(finalState, {
    op: 'rebuildSec',
    marker: 'done',
    tagKey: 'fileManagement:tags.rebuiltSec',
    msgKey: 'fileManagement:steps.rebuildSecDone',
    msgParams: { purged: staleBefore, total: labelList.length },
    msg: `Rebuilt Secondary Index & Label ID List: purged ${staleBefore} stale node(s), ${labelList.length} live link(s) remain.`,
    hlSecKeys: secIndexRows.map((row) => row.secKey),
    hlLabelIdxs: labelList.map((node) => node.idx),
  });

  return { state: finalState, steps: [step] };
}
