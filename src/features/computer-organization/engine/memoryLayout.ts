// ── Memory layout (§2.3, Exercise 2.38) ─────────────────────────────────────
// How bytes, arrays and structs sit in memory:
// - endianness: big-endian stores the most significant byte at the lowest
//   address (0x11223344 at 0x10000000 → 11 22 33 44); little-endian reverses it;
// - arrays: int A[4] with 4-byte elements sits at 0x1000, 0x1004, 0x1008, 0x100C
//   and A[8] is at 0x1000 + 8 × 4 = 0x1020, i.e. lw $t0,32($s3);
// - structs and alignment: words must start at addresses that are multiples
//   of 4, so `{char tag; int value; char kind;}` pads to 12 bytes while
//   reordering it to `{int value; char tag; char kind;}` shrinks it to 8.

import {
  buildStepMap,
  lessonStepId,
  type LessonId,
  type LessonStepBase,
} from '../lessons/types';

export const MEMORY_LAYOUT_ID: LessonId = 'memory-layout';
export const WORD_BYTES = 4;
export const WORD_ALIGNMENT = 4;

export const ENDIAN_WORD = 0x11223344;
export const ENDIAN_BASE = 0x10000000;
export const ARRAY_BASE = 0x1000;
export const ARRAY_LENGTH = 4;
export const ARRAY_INDEX = 8;

export type MemoryLayoutKind =
  | 'endianBig'
  | 'endianLittle'
  | 'array'
  | 'arrayOffset'
  | 'struct'
  | 'alignment'
  | 'structPacked';

export interface MemoryCell {
  address: number;
  /** Hex byte held in the cell, or an empty string when no concrete byte is shown. */
  byte: string;
  /**
   * Word or field label: `A[0]` for array elements, or a field id such as
   * `tag`, `value`, `kind` or `pad` (rendered through i18n by the scene).
   */
  label: string;
  kind: 'data' | 'padding';
}

export interface MemoryLayoutStep extends LessonStepBase {
  kind: MemoryLayoutKind;
  /** Base address the diagram is drawn from. */
  base: number;
  word: number | null;
  cells: MemoryCell[];
  /** Array index for the offset step. */
  arrayIndex: number | null;
  /** Byte offset computed for the array step. */
  offset: number | null;
  /** Target address computed for the array step. */
  address: number | null;
  /** Byte offset of the misaligned word in the alignment step. */
  fieldOffset: number | null;
  structSize: number | null;
  paddingBytes: number;
  alignment: number;
}

const hex = (value: number): string => `0x${value.toString(16).toUpperCase()}`;

function bytesOf(word: number, bigEndian: boolean): string[] {
  const bytes = [0, 1, 2, 3].map((position) => {
    const shift = 8 * (3 - position);
    return ((word >>> shift) & 0xff).toString(16).toUpperCase().padStart(2, '0');
  });
  return bigEndian ? bytes : [...bytes].reverse();
}

function byteCells(
  start: number,
  bytes: string[],
  labels: string[],
  kind: MemoryCell['kind'] = 'data',
): MemoryCell[] {
  return bytes.map((byte, position) => ({
    address: start + position,
    byte,
    label: labels[position] ?? '',
    kind,
  }));
}

function arrayCells(base: number, count: number): MemoryCell[] {
  const cells: MemoryCell[] = [];
  for (let word = 0; word < count; word += 1) {
    for (let byte = 0; byte < WORD_BYTES; byte += 1) {
      cells.push({
        address: base + word * WORD_BYTES + byte,
        byte: '',
        label: byte === 0 ? `A[${word}]` : '',
        kind: 'data',
      });
    }
  }
  return cells;
}

function structCells(
  fields: Array<{ label: string; size: number; kind: MemoryCell['kind'] }>,
  base: number,
  totalBytes: number,
): MemoryCell[] {
  const cells: MemoryCell[] = [];
  let cursor = 0;
  for (const field of fields) {
    for (let position = 0; position < field.size; position += 1) {
      cells.push({
        address: base + cursor,
        byte: '',
        label: position === 0 ? field.label : '',
        kind: field.kind,
      });
      cursor += 1;
    }
  }
  while (cells.length < totalBytes) {
    cells.push({
      address: base + cells.length,
      byte: '',
      label: '',
      kind: 'padding',
    });
  }
  return cells;
}

function buildSteps(): MemoryLayoutStep[] {
  const steps: MemoryLayoutStep[] = [];
  const base = {
    word: null as number | null,
    arrayIndex: null as number | null,
    offset: null as number | null,
    address: null as number | null,
    fieldOffset: null as number | null,
    structSize: null as number | null,
    paddingBytes: 0,
    alignment: WORD_ALIGNMENT,
  };

  const push = (step: Omit<MemoryLayoutStep, 'id' | 'index'>): void => {
    const index = steps.length + 1;
    steps.push({ ...step, id: lessonStepId(MEMORY_LAYOUT_ID, index), index });
  };

  // 1. Big-endian (MIPS, Exercise 2.38).
  const bigBytes = bytesOf(ENDIAN_WORD, true);
  push({
    ...base,
    kind: 'endianBig',
    base: ENDIAN_BASE,
    word: ENDIAN_WORD,
    cells: byteCells(ENDIAN_BASE, bigBytes, ['', '', '', '']),
    msgKey: 'memoryLayout.endianBig',
    msgParams: {
      word: '0x11223344',
      base: hex(ENDIAN_BASE),
      bytes: bigBytes.join(' '),
    },
  });

  // 2. Little-endian.
  const littleBytes = bytesOf(ENDIAN_WORD, false);
  push({
    ...base,
    kind: 'endianLittle',
    base: ENDIAN_BASE,
    word: ENDIAN_WORD,
    cells: byteCells(ENDIAN_BASE, littleBytes, ['', '', '', '']),
    msgKey: 'memoryLayout.endianLittle',
    msgParams: {
      word: '0x11223344',
      base: hex(ENDIAN_BASE),
      bytes: littleBytes.join(' '),
    },
  });

  // 3. Array of four ints, 4 bytes each.
  push({
    ...base,
    kind: 'array',
    base: ARRAY_BASE,
    cells: arrayCells(ARRAY_BASE, ARRAY_LENGTH),
    structSize: ARRAY_LENGTH * WORD_BYTES,
    msgKey: 'memoryLayout.array',
    msgParams: {
      base: hex(ARRAY_BASE),
      stride: WORD_BYTES,
      count: ARRAY_LENGTH,
      lastAddress: hex(ARRAY_BASE + (ARRAY_LENGTH - 1) * WORD_BYTES),
      lastIndex: ARRAY_LENGTH - 1,
    },
  });

  // 4. A[8] = base + 8 × 4 = 0x1020.
  const offset = ARRAY_INDEX * WORD_BYTES;
  const target = ARRAY_BASE + offset;
  push({
    ...base,
    kind: 'arrayOffset',
    base: ARRAY_BASE,
    arrayIndex: ARRAY_INDEX,
    offset,
    address: target,
    cells: [
      ...byteCells(ARRAY_BASE, ['', '', '', ''], ['A[0]', '', '', '']),
      ...byteCells(target, ['', '', '', ''], ['A[8]', '', '', '']),
    ],
    msgKey: 'memoryLayout.arrayOffset',
    msgParams: {
      base: hex(ARRAY_BASE),
      index: ARRAY_INDEX,
      offset,
      address: hex(target),
      instruction: 'lw $t0,32($s3)',
    },
  });

  // 5. Struct with padding: {char tag; int value; char kind;} at 0x1000.
  push({
    ...base,
    kind: 'struct',
    base: ARRAY_BASE,
    structSize: 12,
    paddingBytes: 6,
    cells: structCells(
      [
        { label: 'tag', size: 1, kind: 'data' },
        { label: 'pad', size: 3, kind: 'padding' },
        { label: 'value', size: 4, kind: 'data' },
        { label: 'kind', size: 1, kind: 'data' },
        { label: 'pad', size: 3, kind: 'padding' },
      ],
      ARRAY_BASE,
      12,
    ),
    msgKey: 'memoryLayout.struct',
    msgParams: {
      base: hex(ARRAY_BASE),
      size: 12,
      padding: 6,
      tag: hex(ARRAY_BASE),
      value: hex(ARRAY_BASE + 4),
      kind: hex(ARRAY_BASE + 8),
    },
  });

  // 6. Alignment rule: a word must start at a multiple of 4.
  push({
    ...base,
    kind: 'alignment',
    base: ARRAY_BASE,
    fieldOffset: 1,
    address: ARRAY_BASE + 1,
    cells: Array.from({ length: 8 }, (_, position) => ({
      address: ARRAY_BASE + position,
      byte: '',
      label: '',
      kind: 'data' as const,
    })),
    msgKey: 'memoryLayout.alignment',
    msgParams: {
      base: hex(ARRAY_BASE),
      alignment: WORD_ALIGNMENT,
      start: hex(ARRAY_BASE + 1),
      end: hex(ARRAY_BASE + 4),
      boundary: hex(ARRAY_BASE + 4),
    },
  });

  // 7. Reordered struct {int value; char tag; char kind;} needs only 8 bytes.
  push({
    ...base,
    kind: 'structPacked',
    base: ARRAY_BASE,
    structSize: 8,
    paddingBytes: 2,
    cells: structCells(
      [
        { label: 'value', size: 4, kind: 'data' },
        { label: 'tag', size: 1, kind: 'data' },
        { label: 'kind', size: 1, kind: 'data' },
      ],
      ARRAY_BASE,
      8,
    ),
    msgKey: 'memoryLayout.structPacked',
    msgParams: {
      base: hex(ARRAY_BASE),
      size: 8,
      padding: 2,
      value: hex(ARRAY_BASE),
      tag: hex(ARRAY_BASE + 4),
      kind: hex(ARRAY_BASE + 5),
    },
  });

  return steps;
}

export const MEMORY_LAYOUT_STEPS: readonly MemoryLayoutStep[] = buildSteps();
export const MEMORY_LAYOUT_BY_ID: Record<string, MemoryLayoutStep> = buildStepMap(MEMORY_LAYOUT_STEPS);
export const MEMORY_LAYOUT_STEP_IDS: readonly string[] = MEMORY_LAYOUT_STEPS.map((step) => step.id);

export function getMemoryLayoutStep(id: string): MemoryLayoutStep | undefined {
  return MEMORY_LAYOUT_BY_ID[id];
}
