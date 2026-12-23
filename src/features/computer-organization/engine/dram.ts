// ── DRAM row buffer (§5.2) ──────────────────────────────────────────────────
// A small DRAM array with 4 rows × 8 columns. A 5-bit address splits into a
// 2-bit row and a 3-bit column. The sense amplifiers hold one whole row in the
// row buffer: touching a different row costs a full row access (60 ns, inside
// the book's 50–70 ns DRAM range), while another column of the open row is a
// column hit at 10 ns. The trace reuses two rows to show the difference.

import {
  buildStepMap,
  lessonStepId,
  type LessonId,
  type LessonStepBase,
} from '../lessons/types';

export const DRAM_ID: LessonId = 'dram';
export const DRAM_ROWS = 4;
export const DRAM_COLS = 8;
export const DRAM_ROW_BITS = 2;
export const DRAM_COL_BITS = 3;
export const DRAM_ADDRESS_BITS = DRAM_ROW_BITS + DRAM_COL_BITS;
/** Illustrative timing: book quotes 50–70 ns for a DRAM access. */
export const DRAM_ROW_MISS_NS = 60;
export const DRAM_ROW_HIT_NS = 10;
export const DRAM_REFERENCES = [0b10110, 0b10001, 0b11101, 0b11010, 0b10110] as const;

export interface DramStep extends LessonStepBase {
  /** 5-bit address accessed on this step. */
  address: number;
  binary: string;
  rowBits: string;
  colBits: string;
  row: number;
  column: number;
  /** Row that sat in the buffer before this access, or null when empty. */
  rowBufferBefore: number | null;
  /** Row that sits in the buffer after this access. */
  rowBuffer: number;
  rowHit: boolean;
  /** Time this access costs in nanoseconds. */
  accessNs: number;
  /** Total time of all accesses so far in nanoseconds. */
  elapsedNs: number;
  rowHits: number;
  rowMisses: number;
}

function buildSteps(): DramStep[] {
  let rowBuffer: number | null = null;
  let elapsedNs = 0;
  let rowHits = 0;
  let rowMisses = 0;

  return DRAM_REFERENCES.map((address, position) => {
    const index = position + 1;
    const binary = address.toString(2).padStart(DRAM_ADDRESS_BITS, '0');
    const rowBits = binary.slice(0, DRAM_ROW_BITS);
    const colBits = binary.slice(DRAM_ROW_BITS);
    const row = parseInt(rowBits, 2);
    const column = parseInt(colBits, 2);
    const rowHit = rowBuffer === row;
    const accessNs = rowHit ? DRAM_ROW_HIT_NS : DRAM_ROW_MISS_NS;
    elapsedNs += accessNs;
    if (rowHit) rowHits += 1;
    else rowMisses += 1;
    const previous = rowBuffer;
    rowBuffer = row;
    return {
      id: lessonStepId(DRAM_ID, index),
      index,
      address,
      binary,
      rowBits,
      colBits,
      row,
      column,
      rowBufferBefore: previous,
      rowBuffer: row,
      rowHit,
      accessNs,
      elapsedNs,
      rowHits,
      rowMisses,
      msgKey: rowHit ? 'dram.rowHit' : 'dram.rowMiss',
      msgParams: {
        binary,
        row,
        column,
        value: accessNs,
        elapsed: elapsedNs,
        hits: rowHits,
        misses: rowMisses,
      },
    };
  });
}

export const DRAM_STEPS: readonly DramStep[] = buildSteps();
export const DRAM_BY_ID: Record<string, DramStep> = buildStepMap(DRAM_STEPS);
export const DRAM_STEP_IDS: readonly string[] = DRAM_STEPS.map((step) => step.id);

export function getDramStep(id: string): DramStep | undefined {
  return DRAM_BY_ID[id];
}
