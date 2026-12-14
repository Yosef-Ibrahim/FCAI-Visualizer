// @ts-check

// Snapshot diffing for the two concept visualizers. The engine stays the single
// source of truth: these helpers only read two consecutive snapshots and report
// what the operation did, so nothing has to be added to the step contract.

import { minTombstoneLength } from '../engine/encoding';

/** The slice of a snapshot/step these helpers need. */
export interface SnapshotLike {
  slots: Array<{
    id: number;
    offset?: number;
    size?: number;
    deleted: boolean;
    nextAvail?: number;
    internalWaste?: number;
    pk?: string;
  }>;
  labelList?: Array<{ idx: number; pk: string; ref: string }>;
  binding?: string;
  availHeader?: number;
}

export interface SplitInfo {
  /** Offset of the slot that now holds the record. */
  offset: number;
  /** Size of the reclaimed hole before the split. */
  fromBytes: number;
  recordBytes: number;
  remainderBytes: number;
  policy: 'external' | 'internal';
  /** The slit was too small to carry a tombstone, so the pad was forced. */
  forced: boolean;
}

export interface LabelRewrite {
  idx: number;
  pk: string;
  fromRef: string;
  toRef: string;
}

/**
 * Report how a reused hole was split by the last operation.
 *
 * External remainder: the hole became a live slot and a brand-new deleted slot
 * starts right after it. Internal remainder: the slot kept its size and its
 * `internalWaste` grew. An append at EOF matches neither, so it never reports a
 * split.
 *
 * @param {SnapshotLike | null | undefined} prev
 * @param {SnapshotLike | null | undefined} next
 * @returns {SplitInfo | null}
 */
export function detectSplit(prev: SnapshotLike | null | undefined, next: SnapshotLike | null | undefined): SplitInfo | null {
  if (!prev || !next) return null;
  const beforeById = new Map(prev.slots.map((slot) => [slot.id, slot]));

  for (const slot of next.slots) {
    if (slot.deleted) continue;
    const before = beforeById.get(slot.id);
    const wasteNow = slot.internalWaste ?? 0;
    const wasteBefore = before?.internalWaste ?? 0;
    if (wasteNow > wasteBefore) {
      const remainderBytes = wasteNow - wasteBefore;
      const size = slot.size ?? 0;
      return {
        offset: slot.offset ?? 0,
        fromBytes: size,
        recordBytes: Math.max(size - wasteNow, 0),
        remainderBytes,
        policy: 'internal',
        forced: remainderBytes < minTombstoneLength(next.availHeader ?? -1, Math.max(remainderBytes, 1)),
      };
    }
  }

  for (const slot of next.slots) {
    if (slot.deleted) continue;
    const before = beforeById.get(slot.id);
    if (!before?.deleted) continue;
    const holeOffset = (slot.offset ?? 0) + (slot.size ?? 0);
    const hole = next.slots.find(
      (candidate) => candidate.deleted
        && candidate.offset === holeOffset
        && !beforeById.has(candidate.id),
    );
    if (!hole) continue;
    const remainderBytes = hole.size ?? 0;
    return {
      offset: slot.offset ?? 0,
      fromBytes: before.size ?? (slot.size ?? 0) + remainderBytes,
      recordBytes: slot.size ?? 0,
      remainderBytes,
      policy: 'external',
      forced: false,
    };
  }

  return null;
}

/**
 * Report Label ID List nodes whose stored reference changed between two
 * snapshots. Switching the binding mode itself rewrites every reference, so the
 * pair is ignored unless both snapshots share the same binding.
 *
 * @param {SnapshotLike | null | undefined} prev
 * @param {SnapshotLike | null | undefined} next
 * @returns {LabelRewrite[]}
 */
export function detectLabelRewrites(prev: SnapshotLike | null | undefined, next: SnapshotLike | null | undefined): LabelRewrite[] {
  if (!prev?.labelList || !next?.labelList) return [];
  if ((prev.binding ?? 'late') !== (next.binding ?? 'late')) return [];

  const beforeByIdx = new Map(prev.labelList.map((node) => [node.idx, node]));
  const out: LabelRewrite[] = [];
  for (const node of next.labelList) {
    const before = beforeByIdx.get(node.idx);
    if (before && before.ref !== node.ref) {
      out.push({ idx: node.idx, pk: node.pk, fromRef: before.ref, toRef: node.ref });
    }
  }
  return out;
}
