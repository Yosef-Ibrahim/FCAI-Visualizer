// @ts-check

import { describe, it, expect } from 'vitest';
import {
  formatActivitiesText,
  formatCoinsText,
  formatItemsText,
  parseActivitiesText,
  parseCoinsText,
  parseItemsText,
} from './parsers.js';

describe('parseItemsText', () => {
  it('parses the DP format and keeps integer weights', () => {
    expect(parseItemsText('A:1:1, B:3:4')).toEqual([
      { name: 'A', weight: 1, value: 1 },
      { name: 'B', weight: 3, value: 4 },
    ]);
  });

  it('rejects fractional weights for DP but accepts them for greedy', () => {
    expect(parseItemsText('A:1.5:2')).toBeNull();
    expect(parseItemsText('A:1.5:2', { maxItems: 10, integerWeights: false })).toEqual([
      { name: 'A', weight: 1.5, value: 2 },
    ]);
  });

  it('enforces per-family item limits', () => {
    const seven = Array.from({ length: 7 }, (_, i) => `I${i}:1:1`).join(', ');
    expect(parseItemsText(seven)).toBeNull();
    expect(parseItemsText(seven, { maxItems: 10, integerWeights: false })).toHaveLength(7);
  });

  it('rejects malformed segments and invalid numbers', () => {
    expect(parseItemsText('')).toBeNull();
    expect(parseItemsText('A:1')).toBeNull();
    expect(parseItemsText('A:0:1')).toBeNull();
    expect(parseItemsText('A:1:-1')).toBeNull();
    expect(parseItemsText(':1:1')).toBeNull();
  });
});

describe('parseCoinsText', () => {
  it('parses and dedupes positive integers', () => {
    expect(parseCoinsText('1, 3, 4, 3')).toEqual([1, 3, 4]);
  });

  it('enforces the DP and greedy denomination limits', () => {
    const seven = '1, 2, 3, 4, 5, 6, 7';
    expect(parseCoinsText(seven)).toBeNull();
    expect(parseCoinsText(seven, { maxCoins: 8 })).toHaveLength(7);
  });

  it('rejects zero, negative, fractional and empty input', () => {
    expect(parseCoinsText('')).toBeNull();
    expect(parseCoinsText('0, 2')).toBeNull();
    expect(parseCoinsText('-1, 2')).toBeNull();
    expect(parseCoinsText('1.5, 2')).toBeNull();
  });
});

describe('parseActivitiesText', () => {
  it('parses activities with finite start < end', () => {
    expect(parseActivitiesText('A1:0:7, A2:1.5:3')).toEqual([
      { name: 'A1', start: 0, end: 7 },
      { name: 'A2', start: 1.5, end: 3 },
    ]);
  });

  it('rejects overlapping-free requirements and malformed entries', () => {
    expect(parseActivitiesText('A:3:3')).toBeNull();
    expect(parseActivitiesText('A:4:1')).toBeNull();
    expect(parseActivitiesText('A:0')).toBeNull();
    expect(parseActivitiesText('A:Infinity:3')).toBeNull();
    expect(parseActivitiesText('')).toBeNull();
  });

  it('limits the list to twelve activities', () => {
    const twelve = Array.from({ length: 12 }, (_, i) => `A${i}:${i}:${i + 1}`).join(', ');
    expect(parseActivitiesText(twelve)).toHaveLength(12);
    expect(parseActivitiesText(`${twelve}, A12:13:14`)).toBeNull();
  });
});

describe('formatters round-trip the parsers', () => {
  it('formats items, activities and coins', () => {
    const items = [{ name: 'A', weight: 1, value: 2 }];
    expect(parseItemsText(formatItemsText(items))).toEqual(items);

    const activities = [{ name: 'A1', start: 0, end: 3 }];
    expect(parseActivitiesText(formatActivitiesText(activities))).toEqual(activities);

    expect(formatCoinsText([1, 3, 4])).toBe('1, 3, 4');
  });
});
