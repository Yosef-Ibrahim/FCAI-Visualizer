import { describe, it, expect } from 'vitest';
import {
  buildSearchingPointers,
  getSearchingBarColor,
  mapSearchingStepToEChartsOption,
  resolveSearchingPalette,
} from './searchingEchartsMapper.js';

const ARR = [1, 3, 5, 7, 9];

describe('searchingEchartsMapper', () => {
  it('uses the inspected, scanned, and found colors', () => {
    const palette = resolveSearchingPalette('dark');
    const step = {
      arr: ARR,
      current: [2],
      scanned: [0],
      found: true,
      foundIdx: 2,
    };

    expect(getSearchingBarColor(0, step, palette)).toBe(palette.scanned);
    expect(getSearchingBarColor(2, step, palette)).toBe(palette.found);
    expect(getSearchingBarColor(4, step, palette)).toBe(palette.defaultBar);
  });

  it('mutes every bar when the search fails', () => {
    const palette = resolveSearchingPalette('light');
    const step = { arr: ARR, scanned: [0, 1, 2, 3, 4], found: false, foundIdx: -1 };

    for (let index = 0; index < ARR.length; index += 1) {
      expect(getSearchingBarColor(index, step, palette)).toBe(palette.scanned);
    }
  });

  it('builds binary-search pointers and lifts mid on collisions', () => {
    const palette = resolveSearchingPalette('dark');
    const pointers = buildSearchingPointers(
      { arr: ARR, lo: 2, hi: 4, mid: 2 },
      'binary-search',
      palette,
    );

    expect(pointers.map((pointer) => pointer.label)).toEqual(['lo', 'hi', 'mid']);
    expect(pointers.find((pointer) => pointer.label === 'mid')?.row).toBe(1);
  });

  it('builds jump-search pointers and block highlight', () => {
    const palette = resolveSearchingPalette('dark');
    const pointers = buildSearchingPointers(
      { arr: ARR, blockStart: 1, blockEnd: 3, scanIdx: 2 },
      'jump-search',
      palette,
    );

    expect(pointers.map((pointer) => pointer.label)).toEqual(['blk', 'end', 'scan']);

    const option = mapSearchingStepToEChartsOption(
      {
        arr: ARR,
        blockStart: 1,
        blockEnd: 3,
        scanIdx: 2,
        current: [2],
        scanned: [],
        found: null,
        foundIdx: -1,
      },
      { initialArray: ARR, strategyName: 'jump-search', speedMs: 400, theme: 'light' },
    );

    const series = Array.isArray(option.series) ? option.series[0] : null;
    expect(series?.markArea?.data).toHaveLength(1);
    expect(series?.markPoint?.data).toHaveLength(3);
  });

  it('falls back to the initial array when no step is active', () => {
    const option = mapSearchingStepToEChartsOption(null, {
      initialArray: ARR,
      strategyName: 'linear-search',
      speedMs: 500,
    });

    const series = Array.isArray(option.series) ? option.series[0] : null;
    expect(series?.data).toHaveLength(ARR.length);
    expect(series?.markPoint).toBeUndefined();
  });
});
