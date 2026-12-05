// @ts-check

import { describe, it, expect } from 'vitest';
import { formFromInput, parseForm } from './forms.js';

describe('formFromInput', () => {
  it('projects every algorithm input into its compact form', () => {
    expect(formFromInput('fibonacci-dp', { n: 7 })).toEqual({ n: '7' });
    expect(formFromInput('knapsack-01', { capacity: 5, items: [{ name: 'A', weight: 1, value: 2 }] }))
      .toEqual({ capacity: '5', itemsText: 'A:1:2' });
    expect(formFromInput('lcs', { a: 'AB', b: 'CD' })).toEqual({ a: 'AB', b: 'CD' });
    expect(formFromInput('coin-change-dp', { coins: [1, 3], amount: 6 }))
      .toEqual({ coinsText: '1, 3', amount: '6' });
    expect(formFromInput('activity-selection', { activities: [{ name: 'A1', start: 0, end: 2 }] }))
      .toEqual({ activitiesText: 'A1:0:2' });
    expect(formFromInput('fractional-knapsack', { capacity: 2.5, items: [{ name: 'A', weight: 1.5, value: 3 }] }))
      .toEqual({ capacity: '2.5', itemsText: 'A:1.5:3' });
    expect(formFromInput('greedy-coin-change', { coins: [25, 10], amount: 30 }))
      .toEqual({ coinsText: '25, 10', amount: '30' });
  });
});

describe('parseForm limits', () => {
  it('accepts DP defaults', () => {
    expect(parseForm('fibonacci-dp', { n: '7' })).toEqual({ input: { n: 7 } });
    expect(parseForm('lcs', { a: 'AB', b: 'CD' })).toEqual({ input: { a: 'AB', b: 'CD' } });
  });

  it('reports the legacy error keys', () => {
    expect(parseForm('fibonacci-dp', { n: '0' })).toEqual({ errorKey: 'errors.invalidInput' });
    expect(parseForm('knapsack-01', { capacity: '5', itemsText: 'A:1.5:2' }))
      .toEqual({ errorKey: 'errors.invalidItems' });
    expect(parseForm('lcs', { a: 'ABCDEFGHIJK', b: 'A' }))
      .toEqual({ errorKey: 'errors.invalidInput' });
    expect(parseForm('coin-change-dp', { coinsText: '1', amount: '21' }))
      .toEqual({ errorKey: 'errors.invalidCoins' });
    expect(parseForm('activity-selection', { activitiesText: 'A:2:1' }))
      .toEqual({ errorKey: 'errors.invalidActivities' });
    expect(parseForm('fractional-knapsack', { capacity: '0', itemsText: 'A:1:2' }))
      .toEqual({ errorKey: 'errors.invalidItems' });
    expect(parseForm('greedy-coin-change', { coinsText: '1', amount: '201' }))
      .toEqual({ errorKey: 'errors.invalidCoins' });
  });

  it('keeps the family-specific limits apart', () => {
    expect(parseForm('fractional-knapsack', { capacity: '10', itemsText: 'A:1.5:2' })).toHaveProperty('input');
    expect(parseForm('greedy-coin-change', { coinsText: '1,2,3,4,5,6,7,8', amount: '10' })).toHaveProperty('input');
    expect(parseForm('coin-change-dp', { coinsText: '1,2,3,4,5,6,7', amount: '10' }))
      .toEqual({ errorKey: 'errors.invalidCoins' });
  });
});
