import { describe, expect, it } from 'vitest';
import {
  buildIntervalSegmentTree,
  canonicalIntervalCover,
  formatInterval,
  INTERVAL_PRESETS,
  parseHalfOpenIntervals,
} from './intervalSegmentTree';

describe('interval segment tree', () => {
  it('parses paper half-open syntax and rejects malformed input', () => {
    expect(parseHalfOpenIntervals('[2,7[ [4,5[')).toEqual({
      ok: true,
      intervals: [{ lo: 2, hi: 7 }, { lo: 4, hi: 5 }],
    });
    expect(parseHalfOpenIntervals('[2,7), [4,5[').ok).toBe(false);
    expect(parseHalfOpenIntervals('[7,2[').ok).toBe(false);
  });

  it('builds elementary leaves and a canonical cover', () => {
    const parsed = parseHalfOpenIntervals('[2,7[ [4,5[ [4,15[ [7,12[');
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const build = buildIntervalSegmentTree(parsed.intervals);
    expect(build.endpoints).toEqual([2, 4, 5, 7, 12, 15]);
    expect(build.leaves.map(formatInterval)).toEqual(['[2,4[', '[4,5[', '[5,7[', '[7,12[', '[12,15[']);
    const result = canonicalIntervalCover(build, { lo: 4, hi: 12 });
    expect(result.cover.every((range) => range.lo >= 4 && range.hi <= 12)).toBe(true);
    expect(result.steps.some((step) => step.kind === 'take')).toBe(true);
  });

  it.each(INTERVAL_PRESETS)('$id preset reproduces its paper leaves', (preset) => {
    const parsed = parseHalfOpenIntervals(preset.intervals);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const leaves = buildIntervalSegmentTree(parsed.intervals).leaves.map(formatInterval).join(' ');
    expect(leaves).toBe(preset.leaves);
  });
});
