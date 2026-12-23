import { describe, expect, it } from 'vitest';
import {
  ARRAY_BASE,
  ENDIAN_WORD,
  MEMORY_LAYOUT_STEPS,
  WORD_ALIGNMENT,
  getMemoryLayoutStep,
} from './memoryLayout';

describe('memory layout (§2.3, Exercise 2.38)', () => {
  it('stores 0x11223344 big-endian as 11 22 33 44 and little-endian in reverse', () => {
    expect(ENDIAN_WORD).toBe(0x11223344);
    expect(MEMORY_LAYOUT_STEPS[0].cells.map((cell) => cell.byte)).toEqual([
      '11', '22', '33', '44',
    ]);
    expect(MEMORY_LAYOUT_STEPS[0].cells[0].address).toBe(0x10000000);
    expect(MEMORY_LAYOUT_STEPS[1].cells.map((cell) => cell.byte)).toEqual([
      '44', '33', '22', '11',
    ]);
  });

  it('places int A[4] every four bytes and finds A[8] at 0x1020', () => {
    expect(ARRAY_BASE).toBe(0x1000);
    const array = MEMORY_LAYOUT_STEPS[2];
    expect(array.cells.find((cell) => cell.label === 'A[0]')?.address).toBe(0x1000);
    expect(array.cells.find((cell) => cell.label === 'A[3]')?.address).toBe(0x100c);
    const offset = MEMORY_LAYOUT_STEPS[3];
    expect(offset).toMatchObject({ arrayIndex: 8, offset: 32, address: 0x1020 });
    expect(offset.msgParams.instruction).toBe('lw $t0,32($s3)');
  });

  it('pads the struct to 12 bytes and the reordered one to 8', () => {
    const struct = MEMORY_LAYOUT_STEPS[4];
    expect(struct).toMatchObject({ structSize: 12, paddingBytes: 6 });
    expect(struct.cells).toHaveLength(12);
    expect(struct.cells[0]).toMatchObject({ address: 0x1000, label: 'tag', kind: 'data' });
    expect(struct.cells.slice(1, 4).every((cell) => cell.kind === 'padding')).toBe(true);
    expect(struct.cells[4]).toMatchObject({ address: 0x1004, label: 'value', kind: 'data' });
    expect(struct.cells[8]).toMatchObject({ address: 0x1008, label: 'kind', kind: 'data' });

    const packed = MEMORY_LAYOUT_STEPS[6];
    expect(packed).toMatchObject({ structSize: 8, paddingBytes: 2 });
    expect(packed.cells).toHaveLength(8);
    expect(packed.cells.map((cell) => cell.label).filter(Boolean)).toEqual([
      'value', 'tag', 'kind',
    ]);
    expect(packed.cells[4].address).toBe(0x1004);
    expect(packed.cells[5].address).toBe(0x1005);
  });

  it('explains the word alignment restriction', () => {
    expect(WORD_ALIGNMENT).toBe(4);
    const alignment = MEMORY_LAYOUT_STEPS[5];
    expect(alignment).toMatchObject({ alignment: 4, fieldOffset: 1, address: 0x1001 });
    expect(alignment.msgParams).toMatchObject({ start: '0x1001', end: '0x1004' });
  });

  it('looks states up by stable id', () => {
    expect(MEMORY_LAYOUT_STEPS).toHaveLength(7);
    expect(MEMORY_LAYOUT_STEPS[0].id).toBe('memory-layout:step-01');
    expect(getMemoryLayoutStep('memory-layout:step-05')).toEqual(MEMORY_LAYOUT_STEPS[4]);
  });
});
