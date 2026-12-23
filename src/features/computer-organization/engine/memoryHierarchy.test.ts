import { describe, expect, it } from 'vitest';
import {
  BLOCK_WORDS,
  HIERARCHY_LEVELS,
  HIT_TIME_CYCLES,
  LOCALITY_TRACES,
  MISS_PENALTY_CYCLES,
  averageAccessTime,
  localityTrace,
} from './memoryHierarchy';

describe('memory hierarchy levels', () => {
  it('lists the four levels from the processor down to disk', () => {
    expect(HIERARCHY_LEVELS.map((level) => level.id)).toEqual([
      'processor',
      'cache',
      'main',
      'disk',
    ]);
    expect(HIERARCHY_LEVELS.map((level) => level.tech)).toEqual([
      'registers',
      'sram',
      'dram',
      'disk',
    ]);
  });
});

describe('temporal locality trace', () => {
  it('misses only on the first touch of each word', () => {
    const steps = localityTrace('temporal');
    expect(steps.map((step) => step.hit)).toEqual([
      false, false, true, false, true, true, true, true,
    ]);
    expect(steps.at(-1)).toMatchObject({ hits: 5, total: 8, hitRate: 0.625 });
  });

  it('reuses the already cached block on every hit', () => {
    const steps = localityTrace('temporal');
    expect(steps[2]).toMatchObject({ word: 0, block: 0, hit: true });
    expect(steps[2].cached).toEqual([0, 1]);
    expect(steps[3]).toMatchObject({ word: 8, block: 2, hit: false });
    expect(steps[3].cached).toEqual([0, 1, 2]);
  });
});

describe('spatial locality trace', () => {
  it('pays one miss per block and hits the neighbouring words', () => {
    const steps = localityTrace('spatial');
    expect(steps.map((step) => step.hit)).toEqual([
      false, true, true, true, false, true, true, true,
    ]);
    expect(steps.at(-1)).toMatchObject({ hits: 6, total: 8, hitRate: 0.75 });
  });

  it('copies a whole block of consecutive words up on a miss', () => {
    const steps = localityTrace('spatial');
    const firstMiss = steps[0];
    expect(firstMiss).toMatchObject({
      word: 0,
      block: 0,
      firstWord: 0,
      lastWord: BLOCK_WORDS - 1,
      hit: false,
    });
    expect(steps[4]).toMatchObject({ word: 4, block: 1, firstWord: 4, lastWord: 7, hit: false });
  });

  it('uses the trace words the narration sees', () => {
    expect(localityTrace('spatial').map((step) => step.word)).toEqual([...LOCALITY_TRACES.spatial]);
  });
});

describe('average access time', () => {
  it('uses hit time plus miss rate times miss penalty', () => {
    const temporal = localityTrace('temporal').at(-1)!;
    const spatial = localityTrace('spatial').at(-1)!;
    expect(averageAccessTime(temporal.hits, temporal.total)).toBeCloseTo(
      HIT_TIME_CYCLES + (1 - 5 / 8) * MISS_PENALTY_CYCLES,
    );
    expect(averageAccessTime(spatial.hits, spatial.total)).toBeCloseTo(26);
  });

  it('returns zero for an empty trace', () => {
    expect(averageAccessTime(0, 0)).toBe(0);
  });
});

describe('locality narration', () => {
  it('uses the matching hit or miss key with its block bounds', () => {
    for (const mode of ['temporal', 'spatial'] as const) {
      for (const step of localityTrace(mode)) {
        expect(step.msgKey).toBe(step.hit ? 'memoryHierarchy.steps.hit' : 'memoryHierarchy.steps.miss');
        expect(step.msgParams.word).toBe(step.word);
        expect(step.msgParams.block).toBe(step.block);
      }
    }
    const miss = localityTrace('spatial')[0];
    expect(miss.msgParams).toMatchObject({ first: 0, last: 3, hits: 0, total: 1 });
    const hit = localityTrace('spatial')[1];
    expect(hit.msgParams).toMatchObject({ hitTime: HIT_TIME_CYCLES, hits: 1, total: 2 });
  });
});
