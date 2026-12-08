// Project engine snapshots into the shared tidy-layout input.
// Every projection is pure and deterministic: ids come from stable values
// (binary values, B-tree node ids, trie node ids), never from the DOM.
import { computeTreeLayout } from '../../../shared/layout/treeLayout';
import type {
  TreeLayoutBounds,
  TreeLayoutInputEdge,
  TreeLayoutInputNode,
  TreeLayoutResult,
  TreeNodeId,
  TreeNodePosition,
} from '../../../shared/layout/treeLayout';
import type { BinaryTree, BinaryTreeNode } from '../engine/common';
import type { BTree, BTreeNode } from '../engine/bTree';
import type { IntervalTree, IntervalTreeNode } from '../engine/intervalTree';
import { intervalId, intervalLabel } from '../engine/intervalTree';
import type { TrieSnapshot } from '../engine/trie';

const PADDING = 40;

export interface WrappedLayout {
  positions: Map<TreeNodeId, TreeNodePosition>;
  bounds: TreeLayoutBounds;
  originX: number;
  originY: number;
  width: number;
  height: number;
}

export interface TreeSceneLayout extends WrappedLayout {
  nodes: TreeLayoutInputNode[];
  edges: TreeLayoutInputEdge[];
  rootId: TreeNodeId | null;
  nodeWidths?: Map<TreeNodeId, number>;
}

export interface WeightedTreeSceneLayout extends TreeSceneLayout {
  nodeWidths: Map<TreeNodeId, number>;
}

export type DisplayedTree =
  | BinaryTree
  | Pick<BTree, 'root'>
  | Pick<IntervalTree, 'root'>
  | TrieSnapshot;

function wrap(result: TreeLayoutResult): WrappedLayout {
  const { positions, bounds } = result;
  return {
    positions,
    bounds,
    originX: PADDING - bounds.minX,
    originY: PADDING - bounds.minY,
    width: Math.max(160, bounds.width + PADDING * 2),
    height: Math.max(160, bounds.height + PADDING * 2),
  };
}

export function binaryNodeId(value: number | string): string {
  return `n${value}`;
}

function isBinaryTreeNode(value: unknown): value is BinaryTreeNode {
  return typeof value === 'object' && value !== null && 'value' in value;
}

/** Binary search / AVL / red-black snapshot (nodes expose `value`). */
export function layoutBinary(root: BinaryTreeNode | null | unknown): TreeSceneLayout {
  const nodes: TreeLayoutInputNode[] = [];
  const edges: TreeLayoutInputEdge[] = [];
  const walk = (
    node: BinaryTreeNode | null,
    side: 'left' | 'right' | null = null,
    parentId: string | null = null,
  ): string | null => {
    if (!node) return null;
    const id = binaryNodeId(node.value);
    const entry: TreeLayoutInputNode = { id, left: null, right: null };
    nodes.push(entry);
    if (parentId !== null) edges.push({ from: parentId, to: id, side });
    entry.left = walk(node.left, 'left', id);
    entry.right = walk(node.right, 'right', id);
    return id;
  };
  const rootId = walk(isBinaryTreeNode(root) ? root : null);
  const result = computeTreeLayout({
    nodes,
    edges,
    rootId,
    nodeSize: 22,
    gap: 26,
    levelHeight: 82,
  });
  return { ...wrap(result), nodes, edges, rootId };
}

/** Interval nodes use stable interval keys and widths sized for both labels. */
export function layoutIntervalTree(root: IntervalTreeNode | null): WeightedTreeSceneLayout {
  const nodes: TreeLayoutInputNode[] = [];
  const edges: TreeLayoutInputEdge[] = [];
  const nodeWidths = new Map<TreeNodeId, number>();
  const walk = (
    node: IntervalTreeNode | null,
    parentId: string | null = null,
    side: 'left' | 'right' | null = null,
  ): string | null => {
    if (!node) return null;
    const id = intervalId(node.interval);
    const entry: TreeLayoutInputNode = { id, left: null, right: null };
    nodes.push(entry);
    if (parentId !== null) edges.push({ from: parentId, to: id, side });
    nodeWidths.set(
      id,
      Math.max(intervalLabel(node.interval).length, `max ${node.maxEnd}`.length) * 8 + 30,
    );
    entry.left = walk(node.left, id, 'left');
    entry.right = walk(node.right, id, 'right');
    return id;
  };
  const rootId = walk(root);
  const result = computeTreeLayout({
    nodes,
    edges,
    rootId,
    nodeSize: 56,
    nodeWidths,
    gap: 44,
    levelHeight: 112,
  });
  return { ...wrap(result), nodes, edges, rootId, nodeWidths };
}

/** Multi-way B-tree snapshot: one key bar per node. */
export function layoutBTree(root: BTreeNode | null): WeightedTreeSceneLayout {
  const nodes: TreeLayoutInputNode[] = [];
  const edges: TreeLayoutInputEdge[] = [];
  const nodeWidths = new Map<TreeNodeId, number>();
  const walk = (node: BTreeNode | null, parentId: string | null = null): string | null => {
    if (!node) return null;
    const id = `b${node.id}`;
    const childIds = node.children.map((child) => walk(child, id));
    nodes.push({ id, children: childIds.filter((childId): childId is string => childId !== null) });
    nodeWidths.set(id, Math.max(62, node.keys.length * 44 + 14));
    if (parentId !== null) edges.push({ from: parentId, to: id });
    return id;
  };
  const rootId = walk(root);
  const result = computeTreeLayout({
    nodes,
    edges,
    rootId,
    nodeSize: 44,
    nodeWidths,
    gap: 56,
    levelHeight: 120,
  });
  return { ...wrap(result), nodes, edges, rootId, nodeWidths };
}

/** Trie snapshot (`{ nodes, edges }` with `fromId`/`toId`). */
export function layoutTrie(snapshot: TrieSnapshot | null | undefined): TreeSceneLayout {
  const nodes: TreeLayoutInputNode[] = (snapshot?.nodes ?? []).map((node) => ({ id: node.id }));
  const edges: TreeLayoutInputEdge[] = (snapshot?.edges ?? []).map((edge) => ({ from: edge.fromId, to: edge.toId }));
  const rootId = snapshot?.nodes?.[0]?.id ?? null;
  const result = computeTreeLayout({
    nodes,
    edges,
    rootId,
    nodeSize: 38,
    gap: 14,
    levelHeight: 76,
  });
  return { ...wrap(result), nodes, edges, rootId };
}

/** Pick the projection that matches the active tree type. */
export function layoutFor(type: string, tree: DisplayedTree | null | undefined): TreeSceneLayout {
  if (type === 'trie') {
    return layoutTrie(tree && 'nodes' in tree ? tree : null);
  }
  const root = tree && 'root' in tree ? tree.root : null;
  if (type === 'btree') return layoutBTree(root as BTreeNode | null);
  if (type === 'interval') return layoutIntervalTree(root as IntervalTreeNode | null);
  return layoutBinary(root as BinaryTreeNode | null);
}
