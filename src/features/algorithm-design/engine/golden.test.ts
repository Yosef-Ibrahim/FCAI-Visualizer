// @ts-check

import { describe, it, expect } from 'vitest';
import golden from './__fixtures__/golden.json';
import { getStrategy, FAMILY_STRATEGIES } from './index';

/**
 * Inputs used to capture the fixtures from the class implementations.
 * `null` means "use the strategy default input".
 *
 * @type {Record<string, Record<string, unknown>>}
 */
const SCENARIOS = {
  'fibonacci-dp': {
    default: null,
    n1: { n: 1 },
    n12: { n: 12 },
  },
  'knapsack-01': {
    default: null,
    small: {
      capacity: 5,
      items: [
        { name: 'X', weight: 2, value: 3 },
        { name: 'Y', weight: 3, value: 4 },
      ],
    },
    zero: { capacity: 0, items: [{ name: 'A', weight: 1, value: 5 }] },
  },
  lcs: {
    default: null,
    short: { a: 'ABC', b: 'AC' },
    empty: { a: '', b: 'XY' },
  },
  'coin-change-dp': {
    default: null,
    unreachable: { coins: [2], amount: 5 },
    duplicate: { coins: [5, 2, 2], amount: 11 },
  },
  'activity-selection': {
    default: null,
    pair: {
      activities: [
        { name: 'X', start: 1, end: 2 },
        { name: 'Y', start: 2, end: 3 },
      ],
    },
    single: { activities: [{ start: 0, end: 1 }] },
  },
  'fractional-knapsack': {
    default: null,
    partial: {
      capacity: 10,
      items: [
        { name: 'A', weight: 6, value: 10 },
        { name: 'B', weight: 5, value: 9 },
      ],
    },
    one: { capacity: 7, items: [{ name: 'A', weight: 2, value: 4 }] },
  },
  'greedy-coin-change': {
    default: null,
    failing: { coins: [1, 3, 4], amount: 6 },
    impossible: { coins: [5], amount: 3 },
  },
};

describe('functional engines reproduce the class traces', () => {
  for (const [family, strategies] of Object.entries(FAMILY_STRATEGIES)) {
    for (const [id, strategy] of Object.entries(strategies)) {
      describe(id, () => {
        for (const [name, input] of Object.entries((SCENARIOS as Record<string, Record<string, Record<string, unknown> | null>>)[id] ?? {})) {
          it(`matches golden steps for "${name}"`, () => {
            const steps = strategy.generateSteps(input ?? strategy.defaultInput());
            const serialized = JSON.parse(JSON.stringify(steps));
            expect(serialized).toEqual((golden as Record<string, Record<string, unknown>>)[id][name]);
            expect(getStrategy(family as 'dp' | 'greedy', id)).toBe(strategy);
          });
        }
      });
    }
  }
});
