import { describe, expect, it } from 'vitest';
import {
  CACHE_ASSOC_STEPS,
  CACHE_DIRECT_STEP_IDS,
  CACHE_DIRECT_STEPS,
  amatFor,
  simulateCache,
} from './cacheWalkthrough';

describe('cache walkthrough (§5.3–5.4)', () => {
  it('has 43 direct-mapped steps and 45 associative steps with stable ids', () => {
    expect(CACHE_DIRECT_STEPS).toHaveLength(43);
    expect(CACHE_ASSOC_STEPS).toHaveLength(45);
    expect(CACHE_DIRECT_STEPS[0].id).toBe('cache-direct:step-01');
    expect(CACHE_DIRECT_STEPS.at(-1)!.id).toBe('cache-direct:step-43');
    expect(CACHE_ASSOC_STEPS[0].id).toBe('cache-associative:step-01');
    expect(CACHE_ASSOC_STEPS.at(-1)!.id).toBe('cache-associative:step-45');
    expect(CACHE_DIRECT_STEP_IDS).toHaveLength(43);
  });

  it('counts 6 hits and 8 misses for direct-mapped (1-way)', () => {
    const results = simulateCache(1);
    const last = results[results.length - 1];
    expect(last.hits).toBe(6);
    expect(last.misses).toBe(8);
    expect(last.hits + last.misses).toBe(14);
  });

  it('counts 8 hits and 6 misses for 2-way set associative', () => {
    const results = simulateCache(2);
    const last = results[results.length - 1];
    expect(last.hits).toBe(8);
    expect(last.misses).toBe(6);
    expect(last.hits + last.misses).toBe(14);
  });

  it('counts 9 hits and 5 misses for 4-way set associative', () => {
    const results = simulateCache(4);
    const last = results[results.length - 1];
    expect(last.hits).toBe(9);
    expect(last.misses).toBe(5);
    expect(last.hits + last.misses).toBe(14);
  });

  it('computes AMAT for the three designs', () => {
    expect(amatFor(1).amat).toBeCloseTo(58.14, 2);
    expect(amatFor(2).amat).toBeCloseTo(43.86, 2);
    expect(amatFor(4).amat).toBeCloseTo(36.71, 2);
    expect(amatFor(1).missRate).toBeCloseTo(8 / 14, 5);
    expect(amatFor(2).missRate).toBeCloseTo(6 / 14, 5);
    expect(amatFor(4).missRate).toBeCloseTo(5 / 14, 5);
  });
});