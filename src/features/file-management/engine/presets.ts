// @ts-check

// ── IS321 presets & index builders ──────────────────────────────────────────
// Classic Folk & Zoellick / FCAI-CU IS321 CD-catalog dataset with duplicate
// secondary keys (BEETHOVEN) so inverted-list chains and late/early binding
// are immediately visible on first load.

import { compileSlotsAndTape } from './encoding';
import type { FileMetrics, FileSlot, TapeByte } from './encoding';

export const FIT_STRATEGIES = Object.freeze(['first-fit', 'best-fit', 'worst-fit']);
export const REMAINDER_POLICIES = Object.freeze(['external', 'internal']);
export const BINDING_MODES = Object.freeze(['late', 'early']);

export const IS321_PRESET_RECORDS = Object.freeze([
  Object.freeze({ id: 1, pk: 'LON2312', composer: 'PROKOFIEV', title: 'Romeo & Juliet' }),
  Object.freeze({ id: 2, pk: 'ANG3795', composer: 'BEETHOVEN', title: 'Symphony No. 9' }),
  Object.freeze({ id: 3, pk: 'WAR23699', composer: 'COREA', title: 'Touchstone' }),
  Object.freeze({ id: 4, pk: 'DG18807', composer: 'BEETHOVEN', title: 'Symphony No. 9' }),
  Object.freeze({ id: 5, pk: 'COL31809', composer: 'DVORAK', title: 'New World' }),
]);

export interface PrimaryIndexEntry { pk: string; offset: number; slotId: number; }
export interface SecondaryIndexRow { secKey: string; headIdx: number; count: number; }
export interface LabelListNode { idx: number; secKey: string; pk: string; ref: string; offset: number; next: number; }
export interface FileSystemState {
  fieldMode: string;
  fitStrategy: string;
  remainderPolicy: string;
  binding: string;
  availHeader: number;
  syncOk: boolean;
  nextSlotId: number;
  slots: Required<FileSlot>[];
  tape: TapeByte[];
  primaryIndex: PrimaryIndexEntry[];
  secIndexRows: SecondaryIndexRow[];
  labelList: LabelListNode[];
  metrics: FileMetrics;
  [key: string]: unknown;
}

/**
 * Build the sorted Primary Index (`PK -> ByteOffset`) from live slots.
 *
 * @param {Required<import('./encoding').FileSlot>[]} slots
 * @returns {PrimaryIndexEntry[]}
 */
export function buildPrimaryIndex(slots: Required<FileSlot>[]): PrimaryIndexEntry[] {
  return slots
    .filter((slot) => !slot.deleted)
    .map((slot) => ({ pk: slot.pk, offset: slot.offset, slotId: slot.id }))
    .sort((a, b) => a.pk.localeCompare(b.pk));
}

/**
 * Rebuild clean Secondary Index (`Composer -> HeadIdx`) and linked Label ID List
 * (`Idx | Ref | Next`) from the currently live slots.
 *
 * @param {Required<import('./encoding').FileSlot>[]} slots
 * @param {string} binding
 * @returns {{ secIndexRows: SecondaryIndexRow[], labelList: LabelListNode[] }}
 */
export function buildSecondaryStructures(slots: Required<FileSlot>[], binding: string = 'late'): { secIndexRows: SecondaryIndexRow[]; labelList: LabelListNode[] } {
  const entries = slots
    .filter((slot) => !slot.deleted)
    .map((slot) => ({
      secKey: slot.composer.toUpperCase(),
      pk: slot.pk.toUpperCase(),
      offset: slot.offset,
    }))
    .sort((a, b) => a.secKey.localeCompare(b.secKey) || a.pk.localeCompare(b.pk));

  /** @type {LabelListNode[]} */
  const labelList = entries.map((entry, idx) => ({
    idx,
    secKey: entry.secKey,
    pk: entry.pk,
    ref: binding === 'late' ? entry.pk : `@${entry.offset}`,
    offset: entry.offset,
    next: -1,
  }));

  /** @type {Map<string, { headIdx: number, count: number }>} */
  const heads = new Map();
  for (let i = labelList.length - 1; i >= 0; i -= 1) {
    const key = labelList[i].secKey;
    const prev = heads.get(key);
    labelList[i].next = prev ? prev.headIdx : -1;
    heads.set(key, { headIdx: i, count: (prev?.count ?? 0) + 1 });
  }

  const secIndexRows = [...heads.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([secKey, meta]) => ({ secKey, headIdx: meta.headIdx, count: meta.count }));

  return { secIndexRows, labelList };
}

/**
 * Create a fresh, immutable initial workbench state loaded with the IS321 preset.
 *
 * @param {{
 *   fieldMode?: string,
 *   fitStrategy?: string,
 *   remainderPolicy?: string,
 *   binding?: string,
 * }} [options]
 * @returns {FileSystemState}
 */
export function createInitialFileState(options: { fieldMode?: string; fitStrategy?: string; remainderPolicy?: string; binding?: string } = {}) {
  const fieldMode = options.fieldMode ?? 'delimiter';
  const fitStrategy = options.fitStrategy ?? 'first-fit';
  const remainderPolicy = options.remainderPolicy ?? 'external';
  const binding = options.binding ?? 'late';

  const rawSlots = IS321_PRESET_RECORDS.map((rec) => ({
    id: rec.id,
    pk: rec.pk,
    composer: rec.composer,
    title: rec.title,
    deleted: false,
    nextAvail: -1,
    lockedSize: 0,
  }));

  const compiled = compileSlotsAndTape(rawSlots, fieldMode);
  const primaryIndex = buildPrimaryIndex(compiled.slots);
  const { secIndexRows, labelList } = buildSecondaryStructures(compiled.slots, binding);

  return {
    fieldMode,
    fitStrategy,
    remainderPolicy,
    binding,
    availHeader: -1,
    syncOk: true,
    nextSlotId: IS321_PRESET_RECORDS.length + 1,
    slots: compiled.slots,
    tape: compiled.tape,
    primaryIndex,
    secIndexRows,
    labelList,
    metrics: compiled.metrics,
  };
}
