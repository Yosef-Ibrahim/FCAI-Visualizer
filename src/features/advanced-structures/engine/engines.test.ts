import { describe, expect, it } from 'vitest';
import { runDisjointSets, parseOperations, defaultOperations } from './disjointSets';
import { BLOOM_BITS, BLOOM_HASHES, bloomPositions, parseBloomItems, runBloomFilter } from './bloomFilter';
import { buildKd, queryKd } from './kdTree';
import { buildRange, queryRange } from './rangeTree';
import { parsePoints, parseRectangle } from './shared';
import type { Point, Rect } from './shared';

const LECTURE_POINTS: Point[] = [[1, 4], [2, 7], [3, 6], [4, 8], [5, 2], [6, 3], [7, 1], [8, 5]];
const LECTURE_RECT: Rect = [0, 4, 5, 7.5];

describe('disjoint sets engine', () => {
  it('replays the lecture unions with the weight rule', () => {
    const result = runDisjointSets('5', 'u 1 2; u 3 4; u 0 1; u 1 3; f 4; f 0');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.sets).toBe(1);
    expect(result.height).toBeLessThanOrEqual(3);
    expect(result.snapshot.parent).toEqual([1, 1, 1, 1, 3]);
    expect(result.snapshot.size[1]).toBe(5);
    expect(result.steps[0].phase).toBe('init');
    expect(result.steps.some((step) => step.phase === 'compare')).toBe(true);
    expect(result.steps.some((step) => step.phase === 'link')).toBe(true);
    expect(result.steps[result.steps.length - 1].phase).toBe('done');
  });

  it('does not change a snapshot when a later step links roots', () => {
    const result = runDisjointSets('4', 'u 0 1; u 2 3; u 0 2');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const linkSteps = result.steps.filter((step) => step.phase === 'link');
    expect(linkSteps.length).toBe(3);
    expect(linkSteps[0].parent).toEqual([0, 0, 2, 3]);
    expect(linkSteps[1].parent).toEqual([0, 0, 2, 2]);
    expect(linkSteps[2].parent).toEqual([0, 0, 0, 2]);
  });

  it('reports a union that already shares a root', () => {
    const result = runDisjointSets('3', 'u 0 1; u 1 0');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.steps.some((step) => step.phase === 'same')).toBe(true);
    expect(result.sets).toBe(2);
  });

  it('rejects malformed operations and out-of-range elements', () => {
    expect(parseOperations('u 1;')).toEqual({ ok: false, errorKey: 'errors.opsFormat' });
    expect(parseOperations('union 2 2')).toEqual({ ok: false, errorKey: 'errors.opsSameElement' });
    expect(runDisjointSets('3', 'u 0 5')).toEqual({ ok: false, errorKey: 'errors.opsElementRange' });
    expect(runDisjointSets('1', 'f 0')).toEqual({ ok: false, errorKey: 'errors.dsuCountRange' });
    expect(runDisjointSets('abc', 'f 0')).toEqual({ ok: false, errorKey: 'errors.dsuCountFormat' });
  });

  it('builds a default script for every element count', () => {
    const result = runDisjointSets('6', defaultOperations(6));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.sets).toBe(1);
    expect(result.steps.every((step) => step.msgKey.startsWith('advancedStructures:steps.'))).toBe(true);
  });
});

describe('bloom filter engine', () => {
  it('sets every hash position of an inserted item', () => {
    const result = runBloomFilter('cat, dog', 'cat');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.result).toBe('maybe');
    for (const item of ['cat', 'dog']) {
      for (const position of bloomPositions(item)) {
        expect(result.snapshot.bits[position]).toBe(1);
      }
    }
    expect(result.snapshot.bits).toHaveLength(BLOOM_BITS);
    expect(result.snapshot.items).toEqual(['cat', 'dog']);
    expect(result.steps.some((step) => step.phase === 'check' && step.position === bloomPositions('cat')[0])).toBe(true);
  });

  it('returns absent as soon as one hash position is still zero', () => {
    const inserted = runBloomFilter('cat', 'cat');
    expect(inserted.ok).toBe(true);
    if (!inserted.ok) return;
    const candidates = ['apple', 'zebra', 'kiwi', 'moon', 'river', 'cloud', 'pencil', 'window'];
    const absent = candidates.find((word) => {
      const probe = runBloomFilter('cat', word);
      return probe.ok && probe.result === 'absent';
    });
    expect(absent).toBeDefined();
    const probe = runBloomFilter('cat', absent as string);
    expect(probe.ok).toBe(true);
    if (!probe.ok) return;
    expect(probe.result).toBe('absent');
    expect(probe.snapshot.bits).toEqual(inserted.snapshot.bits);
    const last = probe.steps[probe.steps.length - 1];
    expect(last.phase).toBe('absent');
    expect(last.result).toBe('absent');
  });

  it('uses k deterministic hash positions inside the bit array', () => {
    const positions = bloomPositions('banana');
    expect(positions).toHaveLength(BLOOM_HASHES);
    expect(positions.every((position) => position >= 0 && position < BLOOM_BITS)).toBe(true);
    expect(bloomPositions('banana')).toEqual(positions);
    expect(bloomPositions('banana', 32, 5)).toHaveLength(5);
    expect(bloomPositions('banana', 32, 5).every((position) => position < 32)).toBe(true);
  });

  it('validates the item list and the query word', () => {
    expect(parseBloomItems('')).toEqual({ ok: false, errorKey: 'errors.itemsEmpty' });
    expect(parseBloomItems('a b')).toEqual({ ok: false, errorKey: 'errors.itemsFormat' });
    expect(runBloomFilter('cat', '  ')).toEqual({ ok: false, errorKey: 'errors.queryEmpty' });
    expect(runBloomFilter('cat', 'dog', 16, 3).ok).toBe(true);
  });
});

describe('kd tree engine', () => {
  it('splits the lecture points on x first and alternates the axis', () => {
    const built = buildKd(LECTURE_POINTS);
    const root = built.snapshot.nodes[built.snapshot.root as string];
    expect(root.axis).toBe('x');
    expect(root.split).toBe(4.5);
    const left = built.snapshot.nodes[root.left as string];
    const right = built.snapshot.nodes[root.right as string];
    expect(left.axis).toBe('y');
    expect(right.axis).toBe('y');
    expect(Object.values(built.snapshot.nodes).filter((node) => node.point !== null)).toHaveLength(8);
    expect(Object.keys(built.snapshot.nodes)).toHaveLength(15);
    expect(built.steps[built.steps.length - 1].phase).toBe('done');
    expect(built.steps[0].msgKey).toBe('advancedStructures:steps.kdLeaf');
  });

  it('answers the lecture rectangle with the two points inside it', () => {
    const built = buildKd(LECTURE_POINTS);
    const result = queryKd(built.snapshot, LECTURE_RECT);
    expect(result.reported).toEqual([[3, 6], [2, 7]]);
    const last = result.steps[result.steps.length - 1];
    expect(last.phase).toBe('done');
    expect(last.msgParams).toMatchObject({ reported: 2 });
    expect(result.steps[0].branch).toBe('left');
  });

  it('descends both subtrees when the query crosses a separator', () => {
    const built = buildKd(LECTURE_POINTS);
    const result = queryKd(built.snapshot, [3, 6, 0, 9]);
    expect(result.steps.some((step) => step.branch === 'both')).toBe(true);
    expect(result.reported.every((point) => point[0] >= 3 && point[0] <= 6)).toBe(true);
  });
});

describe('range tree engine', () => {
  it('builds a balanced x tree with y-sorted lists at every node', () => {
    const built = buildRange(LECTURE_POINTS);
    const root = built.snapshot.nodes[built.snapshot.root as string];
    expect(root.xLo).toBe(1);
    expect(root.xHi).toBe(8);
    expect(root.key).toBe(5);
    expect(root.yList.map((point) => point[1])).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(Object.keys(built.snapshot.nodes)).toHaveLength(15);
    expect(built.sortedX.map((point) => point[0])).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('decomposes the x range and binary-searches the y list', () => {
    const built = buildRange(LECTURE_POINTS);
    const result = queryRange(built.snapshot, LECTURE_RECT);
    expect(result.canonical).toHaveLength(1);
    expect(result.reported).toEqual([[3, 6], [2, 7]]);
    expect(result.steps.some((step) => step.phase === 'y-search' && step.ySearch?.bound === 'low')).toBe(true);
    expect(result.steps.some((step) => step.phase === 'y-search' && step.ySearch?.bound === 'high')).toBe(true);
    expect(result.steps[result.steps.length - 1].phase).toBe('done');
  });

  it('reports nothing for a rectangle that misses every point', () => {
    const built = buildRange(LECTURE_POINTS);
    const result = queryRange(built.snapshot, [0, 1, 0, 1]);
    expect(result.reported).toEqual([]);
    expect(result.canonical).toEqual(['r0-1']);
    expect(result.steps.some((step) => step.phase === 'x-skip')).toBe(true);
    expect(result.steps.some((step) => step.phase === 'report' && step.msgKey === 'advancedStructures:steps.rangeReportEmpty')).toBe(true);
  });
});

describe('scene input parsing', () => {
  it('parses points and rectangles', () => {
    expect(parsePoints('1,4; 2,7; 3,6')).toEqual({ ok: true, points: [[1, 4], [2, 7], [3, 6]] });
    expect(parseRectangle('0, 4, 5, 7.5')).toEqual({ ok: true, rect: [0, 4, 5, 7.5] });
  });

  it('rejects bad shapes with readable error keys', () => {
    expect(parsePoints('1,4')).toEqual({ ok: false, errorKey: 'errors.pointsCount' });
    expect(parsePoints('1,4; 1,4')).toEqual({ ok: false, errorKey: 'errors.pointsDuplicate' });
    expect(parsePoints('1,4; a,7')).toEqual({ ok: false, errorKey: 'errors.pointsFormat' });
    expect(parseRectangle('0,4,5')).toEqual({ ok: false, errorKey: 'errors.rectFormat' });
    expect(parseRectangle('4,0,5,7')).toEqual({ ok: false, errorKey: 'errors.rectRange' });
  });
});
