import { describe, expect, it } from 'vitest';
import {
  DRAM_ADDRESS_BITS,
  DRAM_REFERENCES,
  DRAM_ROW_HIT_NS,
  DRAM_ROW_MISS_NS,
  DRAM_STEPS,
  getDramStep,
} from './dram';

describe('DRAM row buffer (§5.2)', () => {
  it('splits a 5-bit address into a 2-bit row and a 3-bit column', () => {
    expect(DRAM_ADDRESS_BITS).toBe(5);
    expect(DRAM_REFERENCES).toEqual([
      0b10110, 0b10001, 0b11101, 0b11010, 0b10110,
    ]);
    expect(DRAM_STEPS[0]).toMatchObject({ row: 0b10, column: 0b110, binary: '10110' });
    expect(DRAM_STEPS[2]).toMatchObject({ row: 0b11, column: 0b101 });
  });

  it('counts two row hits and three row misses and 200 ns in total', () => {
    expect(DRAM_STEPS.map((step) => step.rowHit)).toEqual([false, true, false, true, false]);
    const last = DRAM_STEPS.at(-1)!;
    expect(last).toMatchObject({ rowHits: 2, rowMisses: 3, elapsedNs: 200 });
    expect(DRAM_ROW_MISS_NS).toBe(60);
    expect(DRAM_ROW_HIT_NS).toBe(10);
  });

  it('keeps the accessed row in the buffer after a row miss', () => {
    const first = DRAM_STEPS[0];
    expect(first).toMatchObject({ rowBufferBefore: null, rowBuffer: 2, accessNs: 60 });
    const third = DRAM_STEPS[2];
    expect(third).toMatchObject({ rowBufferBefore: 2, rowBuffer: 3, accessNs: 60 });
    expect(DRAM_STEPS[4]).toMatchObject({ rowBufferBefore: 3, rowBuffer: 2, accessNs: 60 });
  });

  it('looks states up by stable id', () => {
    expect(DRAM_STEPS[1].id).toBe('dram:step-02');
    expect(getDramStep('dram:step-04')).toEqual(DRAM_STEPS[3]);
    expect(DRAM_STEPS[1].msgKey).toBe('dram.rowHit');
    expect(DRAM_STEPS[0].msgKey).toBe('dram.rowMiss');
  });
});
