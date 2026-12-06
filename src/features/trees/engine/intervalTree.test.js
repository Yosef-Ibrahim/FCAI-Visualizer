import { describe, expect, it } from 'vitest';
import {
  INTERVAL_STRATEGIES,
  countNodes,
  createTree,
  fromArray,
  inOrder,
  insert,
  remove,
  searchOverlaps,
  validateTree,
} from './intervalTree.js';

const SAMPLE = [
  { start: 15, end: 20 },
  { start: 10, end: 30 },
  { start: 17, end: 19 },
  { start: 5, end: 20 },
  { start: 12, end: 15 },
  { start: 30, end: 40 },
];

describe.each(INTERVAL_STRATEGIES)('%s interval tree', (strategy) => {
  it('inserts unique intervals and keeps max endpoints and balancing invariants valid', () => {
    let tree = createTree(strategy);
    for (const interval of [...SAMPLE].reverse()) {
      const result = insert(tree, interval, strategy);
      tree = result.tree;
      expect(result.inserted).toBe(true);
      expect(validateTree(tree)).toEqual([]);
    }

    expect(countNodes(tree.root)).toBe(SAMPLE.length);
    expect(inOrder(tree)).toEqual([...SAMPLE].sort((a, b) => a.start - b.start || a.end - b.end));
  });

  it('ignores exact duplicates but allows intervals with a shared start', () => {
    const tree = fromArray([{ start: 2, end: 5 }], strategy);
    const duplicate = insert(tree, { start: 2, end: 5 }, strategy);
    const sharedStart = insert(tree, { start: 2, end: 8 }, strategy);

    expect(duplicate.inserted).toBe(false);
    expect(duplicate.steps.at(-1).kind).toBe('duplicate');
    expect(inOrder(sharedStart.tree)).toEqual([
      { start: 2, end: 5 },
      { start: 2, end: 8 },
    ]);
  });

  it('deletes only an exact interval and refreshes augmentation', () => {
    const tree = fromArray(SAMPLE, strategy);
    const result = remove(tree, { start: 10, end: 30 }, strategy);

    expect(result.deleted).toBe(true);
    expect(inOrder(result.tree)).toEqual(
      SAMPLE.filter((interval) => !(interval.start === 10 && interval.end === 30))
        .sort((a, b) => a.start - b.start || a.end - b.end),
    );
    expect(validateTree(result.tree)).toEqual([]);

    const missing = remove(result.tree, { start: 10, end: 31 }, strategy);
    expect(missing.deleted).toBe(false);
    expect(missing.tree).toBe(result.tree);
  });

  it('finds closed-endpoint overlaps in start/end order and supports first-match mode', () => {
    const tree = fromArray(SAMPLE, strategy);
    const all = searchOverlaps(tree, { start: 20, end: 30 }, 'all');
    const first = searchOverlaps(tree, { start: 20, end: 30 }, 'first');

    expect(all.matches).toEqual([
      { start: 5, end: 20 },
      { start: 10, end: 30 },
      { start: 15, end: 20 },
      { start: 30, end: 40 },
    ]);
    expect(first.matches).toHaveLength(1);
    expect(all.found).toBe(true);
    expect(searchOverlaps(tree, { start: 41, end: 50 }).matches).toEqual([]);
    expect(searchOverlaps(tree, { start: 20, end: 20 }).matches).toEqual([
      { start: 5, end: 20 },
      { start: 10, end: 30 },
      { start: 15, end: 20 },
    ]);
  });

  it('does not mutate the source tree and rejects invalid intervals', () => {
    const tree = fromArray(SAMPLE, strategy);
    const original = JSON.parse(JSON.stringify(tree));

    insert(tree, { start: 1, end: 2 }, strategy);
    remove(tree, { start: 10, end: 30 }, strategy);
    expect(tree).toEqual(original);

    expect(() => insert(tree, { start: 3, end: 2 }, strategy)).toThrow(TypeError);
    expect(() => searchOverlaps(tree, { start: 0, end: Infinity })).toThrow(TypeError);
  });

  it('preserves strategy invariants through a deterministic mixed workload', () => {
    const intervals = Array.from({ length: 48 }, (_, index) => {
      const start = (index * 37) % 101;
      return { start, end: start + (index % 13) };
    });
    let tree = createTree(strategy);

    for (const interval of intervals) {
      tree = insert(tree, interval, strategy).tree;
      expect(validateTree(tree)).toEqual([]);
    }

    for (const interval of intervals.filter((_, index) => index % 3 === 0).reverse()) {
      tree = remove(tree, interval, strategy).tree;
      expect(validateTree(tree)).toEqual([]);
    }
    expect(countNodes(tree.root)).toBe(intervals.length - Math.ceil(intervals.length / 3));
  });
});
