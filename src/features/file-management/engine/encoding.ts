// @ts-check

// ── Physical field encoding & byte-tape compilation ─────────────────────────
// Pure, framework-free serialization for the four IS321 field structures plus
// inline `*next|size|` AVAIL tombstones and internal fragmentation padding.

export const FIELD_MODES = Object.freeze(['delimiter', 'length', 'fixed', 'keyword']);

export const FIXED_WIDTHS = Object.freeze({
  pk: 8,
  composer: 10,
  title: 14,
});

const KEYWORD_PREFIXES = Object.freeze(['pk=', 'comp=', 'title=']);

export type ByteTokenKind = 'data' | 'delim' | 'prefix' | 'pad' | 'key' | 'star';
export interface EncodedToken { ch: string; kind: ByteTokenKind; }
export interface TapeByte { offset: number; ch: string; kind: ByteTokenKind; slotId: number; slotIndex: number; }
export interface FileSlot {
  id: number;
  pk: string;
  composer: string;
  title: string;
  deleted: boolean;
  nextAvail: number;
  lockedSize: number;
  offset?: number;
  size?: number;
  rawSize?: number;
  internalWaste?: number;
}
export interface FileMetrics {
  liveCount: number;
  deletedCount: number;
  freeBytes: number;
  internalWaste: number;
  totalBytes: number;
}

/**
 * Format the inline AVAIL tombstone written into a deleted slot's leading bytes.
 *
 * @param {number} nextAvail
 * @param {number} size
 * @returns {string}
 */
export function formatTombstone(nextAvail: number, size: number) {
  return `*${nextAvail}|${size}|`;
}

/**
 * Minimum byte length required to store a valid `*next|size|` tombstone link.
 * Remainders smaller than this cannot become independent AVAIL holes and must
 * be absorbed as internal padding inside the reclaimed slot.
 *
 * @param {number} nextAvail
 * @param {number} size
 * @returns {number}
 */
export function minTombstoneLength(nextAvail: number, size: number) {
  return formatTombstone(nextAvail, size).length;
}

/**
 * Build an array of consecutive byte offsets for I/O highlight ranges.
 *
 * @param {number} startOffset
 * @param {number} length
 * @returns {number[]}
 */
export function byteRangeOffsets(startOffset: number, length: number) {
  const count = Math.max(0, length);
  /** @type {number[]} */
  const out = [];
  for (let i = 0; i < count; i += 1) {
    out.push(startOffset + i);
  }
  return out;
}

/**
 * Encode one live record into typed character/byte tokens under the active mode.
 *
 * @param {{ pk: string, composer: string, title: string }} record
 * @param {string} fieldMode
 * @returns {EncodedToken[]}
 */
export function encodeRecordTokens(record: { pk?: string; composer?: string; title?: string }, fieldMode: string = 'delimiter'): EncodedToken[] {
  const values = [record.pk ?? '', record.composer ?? '', record.title ?? ''];
  const widths = [FIXED_WIDTHS.pk, FIXED_WIDTHS.composer, FIXED_WIDTHS.title];
  /** @type {EncodedToken[]} */
  const tokens: EncodedToken[] = [];

  values.forEach((raw, idx) => {
    const str = String(raw);
    if (fieldMode === 'delimiter') {
      for (const ch of str) tokens.push({ ch, kind: 'data' });
      tokens.push({ ch: '|', kind: 'delim' });
    } else if (fieldMode === 'length') {
      const prefix = String(str.length).padStart(2, '0');
      for (const ch of prefix) tokens.push({ ch, kind: 'prefix' });
      for (const ch of str) tokens.push({ ch, kind: 'data' });
    } else if (fieldMode === 'fixed') {
      const width = widths[idx];
      const clipped = str.slice(0, width);
      for (const ch of clipped) tokens.push({ ch, kind: 'data' });
      for (let pad = clipped.length; pad < width; pad += 1) {
        tokens.push({ ch: '·', kind: 'pad' });
      }
    } else {
      for (const ch of KEYWORD_PREFIXES[idx]) tokens.push({ ch, kind: 'key' });
      for (const ch of str) tokens.push({ ch, kind: 'data' });
      tokens.push({ ch: '|', kind: 'delim' });
    }
  });

  return tokens;
}

/**
 * Compile every slot's exact byte offset, slot length, internal waste, and the
 * contiguous physical byte tape without mutating the input slots.
 *
 * @param {FileSlot[]} slots
 * @param {string} fieldMode
 * @returns {{ slots: Required<FileSlot>[], tape: TapeByte[], metrics: FileMetrics }}
 */
export function compileSlotsAndTape(slots: FileSlot[], fieldMode: string = 'delimiter'): { slots: Required<FileSlot>[]; tape: TapeByte[]; metrics: FileMetrics } {
  let cursor = 0;
  /** @type {TapeByte[]} */
  const tape: TapeByte[] = [];
  let liveCount = 0;
  let deletedCount = 0;
  let freeBytes = 0;
  let internalWaste = 0;

  const compiledSlots = slots.map((slot, slotIndex) => {
    const offset = cursor;
    /** @type {EncodedToken[]} */
    let tokens: EncodedToken[] = [];
    let rawSize;
    let waste = 0;

    if (slot.deleted) {
      deletedCount += 1;
      const minLen = minTombstoneLength(slot.nextAvail, Math.max(slot.size ?? 0, 6));
      const targetLen = Math.max(slot.size ?? 0, minLen);
      const mark = formatTombstone(slot.nextAvail, targetLen);
      for (let i = 0; i < targetLen; i += 1) {
        const ch = i < mark.length ? mark[i] : '·';
        /** @type {ByteTokenKind} */
        const kind = i === 0 ? 'star' : (i < mark.length ? 'prefix' : 'pad');
        tokens.push({ ch, kind });
      }
      rawSize = targetLen;
      freeBytes += targetLen;
    } else {
      liveCount += 1;
      const encoded = encodeRecordTokens(slot, fieldMode);
      rawSize = encoded.length;
      const targetLen = slot.lockedSize > encoded.length ? slot.lockedSize : encoded.length;
      tokens = encoded.slice();
      while (tokens.length < targetLen) {
        tokens.push({ ch: '-', kind: 'pad' });
      }
      waste = Math.max(0, targetLen - encoded.length);
      internalWaste += waste;
    }

    tokens.forEach((tok, idx) => {
      tape.push({
        offset: cursor + idx,
        ch: tok.ch,
        kind: tok.kind,
        slotId: slot.id,
        slotIndex,
      });
    });

    cursor += tokens.length;

    return {
      ...slot,
      offset,
      size: tokens.length,
      rawSize,
      internalWaste: waste,
    };
  });

  return {
    slots: compiledSlots,
    tape,
    metrics: {
      liveCount,
      deletedCount,
      freeBytes,
      internalWaste,
      totalBytes: tape.length,
    },
  };
}
