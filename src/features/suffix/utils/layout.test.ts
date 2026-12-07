import { describe, expect, it } from 'vitest';
import { buildSuffixTree } from '../engine/SuffixTree';
import { buildSuffixTrie } from '../engine/SuffixTrie';
import { estimatePillWidth, formatEdgeLabel, layoutSuffixTree, layoutSuffixTrie } from './layout';

function countNodes(node: { children: Array<unknown> } | null | undefined): number {
  if (!node) return 0;
  return 1 + (node.children as Array<{ children: Array<{ children: unknown[] }> }>).reduce((sum, child) => sum + countNodes(child), 0);
}

function countEdges(node: { children: Array<unknown> } | null | undefined): number {
  if (!node) return 0;
  return (node.children as Array<{ children: Array<{ children: unknown[] }> }>).reduce((sum, child) => sum + 1 + countEdges(child), 0);
}

describe('layoutSuffixTrie', () => {
  const root = buildSuffixTrie('banana').root;

  it('places every trie node and edge with finite coordinates', () => {
    const layout = layoutSuffixTrie(root);
    expect(layout.nodes).toHaveLength(countNodes(root));
    expect(layout.edges).toHaveLength(countEdges(root));
    expect(layout.width).toBeGreaterThanOrEqual(560);
    expect(layout.height).toBeGreaterThanOrEqual(320);
    for (const node of layout.nodes) {
      expect(Number.isFinite(node.x)).toBe(true);
      expect(Number.isFinite(node.y)).toBe(true);
    }
    for (const edge of layout.edges) {
      expect(Number.isFinite(edge.fromX)).toBe(true);
      expect(Number.isFinite(edge.toY)).toBe(true);
    }
  });

  it('marks the root and leaf nodes', () => {
    const layout = layoutSuffixTrie(root);
    expect(layout.nodes.filter((node) => node.isRoot)).toHaveLength(1);
    expect(layout.nodes.some((node) => node.isLeaf)).toBe(true);
    for (const node of layout.nodes) {
      expect(Number.isFinite(node.depth)).toBe(true);
      expect(typeof node.char).toBe('string');
    }
  });

  it('returns an empty canvas for a missing root', () => {
    const layout = layoutSuffixTrie(null);
    expect(layout).toEqual({ width: 640, height: 320, nodes: [], edges: [] });
  });
});

describe('layoutSuffixTree', () => {
  const root = buildSuffixTree('banana').root;

  it('uses edge labels for pills and per-node widths', () => {
    const layout = layoutSuffixTree(root, false);
    expect(layout.nodes).toHaveLength(countNodes(root));
    expect(layout.edges.length).toBeGreaterThan(0);
    for (const edge of layout.edges) {
      expect(edge.pillW).toBeGreaterThan(0);
      expect(edge.labelText).toBe(edge.edge.label);
      expect(Number.isFinite(edge.midX)).toBe(true);
      expect(Number.isFinite(edge.midY)).toBe(true);
    }
    expect(layout.width).toBeGreaterThanOrEqual(640);
    expect(layout.height).toBeGreaterThanOrEqual(360);
  });

  it('switches to compact [start,end] labels', () => {
    const layout = layoutSuffixTree(root, true);
    for (const edge of layout.edges) {
      expect(edge.labelText).toBe(`[${edge.edge.start},${edge.edge.end}]`);
      expect(edge.pillW).toBeGreaterThan(0);
    }
  });

  it('returns an empty canvas for a missing root', () => {
    const layout = layoutSuffixTree(null, false);
    expect(layout).toEqual({ width: 680, height: 360, nodes: [], edges: [] });
  });
});

describe('label helpers', () => {
  it('keeps a minimum pill width and grows with the label', () => {
    expect(estimatePillWidth('')).toBe(38);
    expect(estimatePillWidth('b')).toBe(38);
    expect(estimatePillWidth('banana')).toBeGreaterThan(estimatePillWidth('b'));
  });

  it('formats full and compact edge labels', () => {
    const edge = { start: 2, end: 4, label: 'ana' };
    expect(formatEdgeLabel(edge, false)).toBe('ana');
    expect(formatEdgeLabel(edge, true)).toBe('[2,4]');
    expect(formatEdgeLabel(null, false)).toBe('');
  });
});
