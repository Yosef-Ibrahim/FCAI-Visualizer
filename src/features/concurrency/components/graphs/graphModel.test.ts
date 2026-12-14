import { describe, expect, it } from 'vitest';
import {
  circularLayout,
  cyclicEdgeIds,
  edgeId,
  edgeSides,
  transactionsOf,
  type RelationEdge,
} from './graphModel';

describe('transactionsOf', () => {
  it('collects both ends once, in ascending order', () => {
    const edges: RelationEdge[] = [
      { from: 4, to: 2, item: 'x' },
      { from: 2, to: 7, item: 'y' },
      { from: 7, to: 4, item: 'x' },
    ];
    expect(transactionsOf(edges)).toEqual([2, 4, 7]);
  });

  it('is empty for an empty graph', () => {
    expect(transactionsOf([])).toEqual([]);
  });
});

describe('circularLayout', () => {
  it('puts the first transaction at the top of the circle', () => {
    const points = circularLayout([2, 4, 7, 9]);
    // radius = 4 * 32 = 128, centre = 128 + 34 = 162
    expect(points[2]).toEqual({ x: 162, y: 34 });
  });

  it('places every node on one circle, all distinct', () => {
    const points = circularLayout([1, 2, 3]);
    const centre = 3 * 32 + 34;
    const radius = 3 * 32;

    for (const point of Object.values(points)) {
      const distance = Math.hypot(point.x - centre, point.y - centre);
      expect(Math.abs(distance - radius)).toBeLessThan(1);
      expect(Number.isInteger(point.x)).toBe(true);
      expect(Number.isInteger(point.y)).toBe(true);
    }

    const unique = new Set(Object.values(points).map((point) => `${point.x},${point.y}`));
    expect(unique.size).toBe(3);
  });

  it('keeps the radius inside its bounds for one and for many nodes', () => {
    expect(circularLayout([1])[1]).toEqual({ x: 96, y: 34 }); // radius clamped up to 62
    const wide = circularLayout([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const maxY = Math.max(...Object.values(wide).map((point) => point.y));
    expect(maxY).toBeLessThanOrEqual(2 * 132 + 34);
  });
});

describe('edgeId', () => {
  it('separates parallel edges with different items', () => {
    const first = edgeId({ from: 1, to: 2, item: 'x' }, 0);
    const second = edgeId({ from: 1, to: 2, item: 'y' }, 1);
    expect(first).not.toBe(second);
  });
});

describe('edgeSides', () => {
  it('leaves right and enters left when the target is to the right', () => {
    expect(edgeSides({ x: 0, y: 0 }, { x: 100, y: 10 })).toEqual({ source: 'right', target: 'left' });
  });

  it('mirrors when the target is to the left', () => {
    expect(edgeSides({ x: 0, y: 0 }, { x: -100, y: -10 })).toEqual({ source: 'left', target: 'right' });
  });

  it('uses the vertical sides for a mostly vertical pair', () => {
    expect(edgeSides({ x: 0, y: 0 }, { x: 10, y: 100 })).toEqual({ source: 'bottom', target: 'top' });
    expect(edgeSides({ x: 0, y: 0 }, { x: -10, y: -100 })).toEqual({ source: 'top', target: 'bottom' });
  });

  it('never sends an arrow back out of the side it came in, in both directions', () => {
    const there = edgeSides({ x: 0, y: 0 }, { x: 80, y: 0 });
    const back = edgeSides({ x: 80, y: 0 }, { x: 0, y: 0 });
    expect(there.source).not.toBe(back.source);
    expect(there.target).not.toBe(back.target);
  });
});

describe('cyclicEdgeIds', () => {
  it('marks both edges of a two-node cycle', () => {
    const edges: RelationEdge[] = [
      { from: 1, to: 2, item: 'x' },
      { from: 2, to: 1, item: 'y' },
    ];
    expect(cyclicEdgeIds(edges)).toEqual(new Set([edgeId(edges[0], 0), edgeId(edges[1], 1)]));
  });

  it('marks the edges of a three-node cycle it is given', () => {
    const edges: RelationEdge[] = [
      { from: 1, to: 3 },
      { from: 3, to: 2 },
      { from: 2, to: 1 },
      { from: 1, to: 2 },
    ];
    const cyclic = cyclicEdgeIds(edges);
    // The direct 1 -> 2 edge closes 2 -> 1, so it is on a cycle as well.
    expect(cyclic.size).toBe(4);
  });

  it('leaves an acyclic chain alone', () => {
    const edges: RelationEdge[] = [
      { from: 1, to: 2, item: 'x' },
      { from: 2, to: 3, item: 'y' },
      { from: 1, to: 3, item: 'z' },
    ];
    expect(cyclicEdgeIds(edges).size).toBe(0);
  });

  it('treats a self loop as a cycle', () => {
    const edges: RelationEdge[] = [{ from: 5, to: 5, item: 'x' }];
    expect(cyclicEdgeIds(edges).size).toBe(1);
  });
});
