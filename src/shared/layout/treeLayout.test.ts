import { describe, expect, it } from 'vitest';
import type { BinarySnapshotNode } from './treeLayout';
import {
  TREE_CAMERA_ORIGIN,
  binaryLayoutInput,
  computeTreeLayout,
} from './treeLayout';

const NODE_SIZE = 20;

function binaryFixture() {
  return {
    value: 8,
    left: {
      value: 4,
      left: { value: 2, left: null, right: null },
      right: { value: 6, left: null, right: null },
    },
    right: {
      value: 12,
      left: { value: 10, left: null, right: null },
      right: { value: 14, left: null, right: null },
    },
  };
}

function layoutFor(root: BinarySnapshotNode | null) {
  const input = binaryLayoutInput(root);
  return { input, layout: computeTreeLayout({ ...input, rootId: input.rootId ?? undefined, nodeSize: NODE_SIZE }) };
}

describe('computeTreeLayout', () => {
  it('produces finite, unique positions that grow downward with depth', () => {
    const { layout } = layoutFor(binaryFixture());

    expect(layout.positions.size).toBe(7);
    const seen = new Set();
    layout.positions.forEach(({ x, y }) => {
      expect(Number.isFinite(x)).toBe(true);
      expect(Number.isFinite(y)).toBe(true);
      expect(seen.has(`${x},${y}`)).toBe(false);
      seen.add(`${x},${y}`);
    });

    expect(layout.positions.get('n8')!.y).toBe(0);
    expect(layout.positions.get('n4')!.y).toBe(78);
    expect(layout.positions.get('n2')!.y).toBe(156);
  });

  it('keeps every left child left of its parent and every right child right of it', () => {
    const fixture = binaryFixture();
    const { layout } = layoutFor(fixture);

    const check = (node: BinarySnapshotNode | null | undefined, id: string) => {
      if (!node) return;
      const parent = layout.positions.get(id)!;
      if (node.left) {
        expect(layout.positions.get(`n${node.left.value}`)!.x).toBeLessThan(parent.x);
        check(node.left, `n${node.left.value}`);
      }
      if (node.right) {
        expect(layout.positions.get(`n${node.right.value}`)!.x).toBeGreaterThan(parent.x);
        check(node.right, `n${node.right.value}`);
      }
    };
    check(fixture, 'n8');
  });

  it('places a parent between its two children', () => {
    const { layout } = layoutFor(binaryFixture());

    const parent = layout.positions.get('n8')!;
    const left = layout.positions.get('n4')!;
    const right = layout.positions.get('n12')!;
    expect(left.x).toBeLessThan(parent.x);
    expect(parent.x).toBeLessThan(right.x);

    const inner = layout.positions.get('n4')!;
    expect(layout.positions.get('n2')!.x).toBeLessThan(inner.x);
    expect(inner.x).toBeLessThan(layout.positions.get('n6')!.x);
  });

  it('never overlaps nodes on the same level at the requested node size', () => {
    const { layout } = layoutFor(binaryFixture());
    const levels = new Map();
    layout.positions.forEach(({ x, y }) => {
      if (!levels.has(y)) levels.set(y, []);
      levels.get(y).push(x);
    });
    levels.forEach((xs) => {
      const sorted = [...xs].sort((a, b) => a - b);
      for (let index = 1; index < sorted.length; index += 1) {
        expect(sorted[index] - sorted[index - 1]).toBeGreaterThanOrEqual(NODE_SIZE);
      }
    });
  });

  it('lays out a skewed chain without collapsing siblings onto each other', () => {
    const chain = { value: 1, left: null, right: { value: 2, left: null, right: { value: 3, left: null, right: { value: 4, left: null, right: null } } } };
    const { layout } = layoutFor(chain);

    const xs = ['n1', 'n2', 'n3', 'n4'].map((id) => layout.positions.get(id)!.x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    expect(layout.bounds.width).toBeGreaterThan(0);
    expect(layout.bounds.height).toBe(3 * 78 + NODE_SIZE);
  });

  it('supports ordered multiway children such as B-Tree nodes', () => {
    const nodes = [
      { id: 'root', children: ['a', 'b', 'c'] },
      { id: 'a', children: [] },
      { id: 'b', children: [] },
      { id: 'c', children: [] },
    ];
    const layout = computeTreeLayout({ nodes, rootId: 'root', nodeSize: NODE_SIZE });
    const root = layout.positions.get('root')!;
    const children = ['a', 'b', 'c'].map((id) => layout.positions.get(id)!);

    expect(children[0].x).toBeLessThan(children[1].x);
    expect(children[1].x).toBeLessThan(children[2].x);
    expect(root.x).toBeCloseTo(children[1].x);
    expect(children.every((child) => child.y === 78)).toBe(true);
  });

  it('keeps a single sided child on the correct side of its parent', () => {
    const nodes = [{ id: 'p' }, { id: 'left' }, { id: 'right' }];
    const leftLayout = computeTreeLayout({
      nodes,
      edges: [{ from: 'p', to: 'left', side: 'left' }],
      rootId: 'p',
      nodeSize: NODE_SIZE,
    });
    const rightLayout = computeTreeLayout({
      nodes,
      edges: [{ from: 'p', to: 'right', side: 'right' }],
      rootId: 'p',
      nodeSize: NODE_SIZE,
    });

    expect(leftLayout.positions.get('left')!.x).toBeLessThan(leftLayout.positions.get('p')!.x);
    expect(rightLayout.positions.get('right')!.x).toBeGreaterThan(rightLayout.positions.get('p')!.x);
  });

  it('returns empty bounds for a missing root', () => {
    const layout = computeTreeLayout({ nodes: [], rootId: undefined });
    expect(layout.positions.size).toBe(0);
    expect(layout.bounds).toEqual({ minX: 0, maxX: 0, minY: 0, maxY: 0, width: 0, height: 0 });
  });

  it('keeps the stable camera origin used by tree visualizers', () => {
    expect(TREE_CAMERA_ORIGIN).toEqual({ x: 300, y: 180 });
  });
});
