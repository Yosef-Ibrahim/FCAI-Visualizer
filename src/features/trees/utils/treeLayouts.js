// Project engine snapshots into the shared tidy-layout input.
// Every projection is pure and deterministic: ids come from stable values
// (binary values, B-tree node ids, trie node ids), never from the DOM.
import { computeTreeLayout } from '../../../shared/layout/treeLayout.js';
import { intervalId, intervalLabel } from '../engine/intervalTree.js';

const PADDING = 40;

function wrap(result) {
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

export function binaryNodeId(value) {
  return `n${value}`;
}

/** Binary search / AVL / red-black snapshot (nodes expose `value`). */
export function layoutBinary(root) {
  const nodes = [];
  const edges = [];
  const walk = (node, side = null, parentId = null) => {
    if (!node) return null;
    const id = binaryNodeId(node.value);
    nodes.push({ id, left: null, right: null });
    if (parentId !== null) edges.push({ from: parentId, to: id, side });
    const entry = nodes[nodes.length - 1];
    entry.left = walk(node.left, 'left', id);
    entry.right = walk(node.right, 'right', id);
    return id;
  };
  const rootId = walk(root);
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
export function layoutIntervalTree(root) {
  const nodes = [];
  const edges = [];
  const nodeWidths = new Map();
  const walk = (node, parentId = null, side = null) => {
    if (!node) return null;
    const id = intervalId(node.interval);
    nodes.push({ id, left: null, right: null });
    if (parentId !== null) edges.push({ from: parentId, to: id, side });
    nodeWidths.set(
      id,
      Math.max(intervalLabel(node.interval).length, `max ${node.maxEnd}`.length) * 8 + 30,
    );
    const entry = nodes[nodes.length - 1];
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
export function layoutBTree(root) {
  const nodes = [];
  const edges = [];
  const nodeWidths = new Map();
  const walk = (node, parentId = null) => {
    if (!node) return null;
    const id = `b${node.id}`;
    const childIds = node.children.map((child) => walk(child, id));
    nodes.push({ id, children: childIds.filter((childId) => childId !== null) });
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
export function layoutTrie(snapshot) {
  const nodes = (snapshot?.nodes ?? []).map((node) => ({ id: node.id }));
  const edges = (snapshot?.edges ?? []).map((edge) => ({ from: edge.fromId, to: edge.toId }));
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
export function layoutFor(type, tree) {
  if (type === 'trie') return layoutTrie(tree);
  if (type === 'btree') return layoutBTree(tree.root);
  if (type === 'interval') return layoutIntervalTree(tree.root);
  return layoutBinary(tree.root);
}
