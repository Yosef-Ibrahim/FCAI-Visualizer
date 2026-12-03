import { describe, it, expect } from 'vitest';
import {
  SEARCH_STRATEGIES,
  getSearchingStrategy,
  isSearchingStrategyKey,
} from './index.js';

describe('searching strategies', () => {
  it('registers all three search algorithms', () => {
    expect(Object.keys(SEARCH_STRATEGIES)).toEqual([
      'linear-search',
      'binary-search',
      'jump-search',
    ]);
  });

  it('resolves registered keys and falls back to linear search', () => {
    expect(getSearchingStrategy('binary-search')).toBe(SEARCH_STRATEGIES['binary-search']);
    expect(getSearchingStrategy('not-a-search')).toBe(SEARCH_STRATEGIES['linear-search']);
  });

  it('recognises only registered keys', () => {
    expect(isSearchingStrategyKey('jump-search')).toBe(true);
    expect(isSearchingStrategyKey('toString')).toBe(false);
  });

  it('emits steps with narration for every strategy', () => {
    for (const strategy of Object.values(SEARCH_STRATEGIES)) {
      const steps = strategy([1, 3, 5, 7], 5);
      expect(steps.length).toBeGreaterThan(0);
      expect(steps.every((step) => Boolean(step.msgKey || step.msg))).toBe(true);
    }
  });
});
