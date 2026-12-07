// @ts-check

// Suffix-specific projections over the shared tidy tree layout. Positions,
// widths and depth come from `shared/layout/treeLayout.js`; this module only
// flattens the suffix snapshots and adds suffix-only data (leaf suffixes and
// compressed-edge label pills).
import { computeTreeLayout } from '../../../shared/layout/treeLayout';

const TRIE_PAD_X = 48;
const TRIE_PAD_Y = 44;
const TRIE_LEVEL_GAP = 66;
const TRIE_NODE_WIDTH = 56;

const TREE_PAD_X = 48;
const TREE_PAD_Y = 44;
const TREE_LEVEL_GAP = 108;
const TREE_SIBLING_GAP = 18;

/**
 * @typedef {{ id: string, char?: string, depth: number, suffixIndex: number|null,
 *   edge?: { start: number, end: number, label: string }|null,
 *   children: SuffixNode[] }} SuffixNode
 */

/**
 * @param {SuffixNode|null} root
 */
interface SuffixLayoutNodeInput {
  id: string;
  char?: string;
  depth: number;
  suffixIndex: number | null;
  edge?: { start: number; end: number; label: string } | null;
  children: SuffixLayoutNodeInput[];
}

function flatten(root: SuffixLayoutNodeInput | null) {
  const snapshots = new Map<string, SuffixLayoutNodeInput>();
  const nodes: Array<{ id: string; children: string[] }> = [];
  const edges: Array<{ from: string; to: string }> = [];

  const walk = (node: SuffixLayoutNodeInput, parentId: string | null): string => {
    snapshots.set(node.id, node);
    nodes.push({ id: node.id, children: [] });
    const entry = nodes[nodes.length - 1];
    if (parentId !== null) edges.push({ from: parentId, to: node.id });
    entry.children = node.children.map((child) => walk(child, node.id));
    return node.id;
  };

  const rootId = root ? walk(root, null) : null;
  return { snapshots, nodes, edges, rootId };
}

/**
 * @param {number} text
 */
export function estimatePillWidth(text: string): number {
  return Math.max(38, Array.from(text).length * 8.4 + 18);
}

/**
 * @param {{ start: number, end: number, label: string }|null} edge
 */
export function formatEdgeLabel(edge: { start: number; end: number; label: string } | null | undefined, compactLabels: boolean): string {
  if (!edge) return '';
  if (compactLabels) return `[${edge.start},${edge.end}]`;
  return edge.label;
}

/**
 * Flatten a suffix-trie snapshot into the shared tidy layout.
 *
 * @param {SuffixNode|null} root
 * @returns {{ width: number, height: number,
 *   nodes: Array<{ id: string, char: string, depth: number, suffixIndex: number|null,
 *     x: number, y: number, isRoot: boolean, isLeaf: boolean }>,
 *   edges: Array<{ id: string, fromId: string, toId: string,
 *     fromX: number, fromY: number, toX: number, toY: number }> }}
 */
export function layoutSuffixTrie(root: import('../engine/SuffixTrie').SuffixTrieSnapshot | null) {
  if (!root) {
    return { width: 640, height: 320, nodes: [], edges: [] };
  }

  const { snapshots, nodes, edges, rootId } = flatten(root);
  const { positions, bounds } = computeTreeLayout({
    nodes,
    edges,
    rootId,
    nodeSize: TRIE_NODE_WIDTH,
    gap: 0,
    levelHeight: TRIE_LEVEL_GAP,
  });

  const width = Math.max(560, bounds.width + TRIE_PAD_X * 2);
  let maxDepth = 0;
  for (const node of snapshots.values()) maxDepth = Math.max(maxDepth, node.depth);
  const height = Math.max(320, maxDepth * TRIE_LEVEL_GAP + TRIE_PAD_Y * 2 + 52);
  const offsetX = TRIE_PAD_X - bounds.minX;
  const offsetY = TRIE_PAD_Y - bounds.minY;

  /** @type {Map<string, { x: number, y: number }>} */
  const placed = new Map();
  const laidOutNodes = Array.from(snapshots.values()).map((node) => {
    const position = positions.get(node.id) ?? { x: 0, y: node.depth * TRIE_LEVEL_GAP };
    const x = position.x + offsetX;
    const y = position.y + offsetY;
    placed.set(node.id, { x, y });
    return {
      id: node.id,
      char: node.char ?? '',
      depth: node.depth,
      suffixIndex: node.suffixIndex,
      x,
      y,
      isRoot: node.id === rootId,
      isLeaf: node.suffixIndex !== null,
    };
  });

  /** @type {Array<Record<string, unknown>>} */
  const laidOutEdges = [];
  for (const [parentId, parent] of snapshots) {
    const parentPos = placed.get(parentId);
    if (!parentPos) continue;
    for (const child of parent.children) {
      const childPos = placed.get((child as { id: string }).id);
      if (!childPos) continue;
      const parentIsRoot = parentId === rootId;
      laidOutEdges.push({
        id: `${parentId}:${(child as { id: string }).id}`,
        fromId: parentId,
        toId: (child as { id: string }).id,
        fromX: parentPos.x,
        fromY: parentPos.y + (parentIsRoot ? 19 : 17),
        toX: childPos.x,
        toY: childPos.y - 17,
      });
    }
  }

  return { width, height, nodes: laidOutNodes, edges: laidOutEdges };
}

/**
 * Flatten a compressed suffix-tree snapshot into the shared tidy layout,
 * using per-node pill widths so sibling edge labels never collide.
 *
 * @param {SuffixNode|null} root
 * @param {boolean} compactLabels
 * @returns {{ width: number, height: number,
 *   nodes: Array<{ id: string, depth: number, suffixIndex: number|null,
 *     edge: { start: number, end: number, label: string }|null,
 *     x: number, y: number, isRoot: boolean, isLeaf: boolean }>,
 *   edges: Array<Record<string, unknown>> }}
 */
export function layoutSuffixTree(root: SuffixLayoutNodeInput | null, compactLabels = false) {
  if (!root) {
    return { width: 680, height: 360, nodes: [], edges: [] };
  }

  const { snapshots, nodes, edges, rootId } = flatten(root);
  /** @type {Map<string, number>} */
  const nodeWidths = new Map();
  /** @type {Map<string, { labelText: string, pillW: number }>} */
  const pillMeta = new Map();

  for (const node of snapshots.values()) {
    const labelText = formatEdgeLabel(node.edge ?? null, compactLabels);
    const pillW = node.edge ? estimatePillWidth(labelText) : 48;
    pillMeta.set(node.id, { labelText, pillW });
    nodeWidths.set(node.id, Math.max(54, pillW + 24));
  }

  const { positions, bounds } = computeTreeLayout({
    nodes,
    edges,
    rootId,
    nodeSize: 54,
    nodeWidths,
    gap: TREE_SIBLING_GAP,
    levelHeight: TREE_LEVEL_GAP,
  });

  const width = Math.max(640, bounds.width + TREE_PAD_X * 2);
  let maxDepth = 0;
  for (const node of snapshots.values()) maxDepth = Math.max(maxDepth, node.depth);
  const height = Math.max(360, maxDepth * TREE_LEVEL_GAP + TREE_PAD_Y * 2 + 36);
  const offsetX = TREE_PAD_X - bounds.minX;
  const offsetY = TREE_PAD_Y - bounds.minY;

  /** @type {Map<string, { x: number, y: number }>} */
  const placed = new Map();
  const laidOutNodes = Array.from(snapshots.values()).map((node) => {
    const position = positions.get(node.id) ?? { x: 0, y: node.depth * TREE_LEVEL_GAP };
    const x = position.x + offsetX;
    const y = position.y + offsetY;
    placed.set(node.id, { x, y });
    return {
      id: node.id,
      depth: node.depth,
      suffixIndex: node.suffixIndex,
      edge: node.edge ?? null,
      x,
      y,
      isRoot: node.id === rootId,
      isLeaf: node.suffixIndex !== null,
    };
  });

  /** @type {Array<Record<string, unknown>>} */
  const laidOutEdges = [];
  for (const [parentId, parent] of snapshots) {
    const parentPos = placed.get(parentId);
    if (!parentPos) continue;
    const parentIsRoot = parentId === rootId;
    for (const child of parent.children) {
      if (!child.edge) continue;
      const childPos = placed.get((child as { id: string }).id);
      if (!childPos) continue;
      const { labelText, pillW } = pillMeta.get((child as { id: string }).id) ?? { labelText: '', pillW: 38 };
      const fromY = parentPos.y + (parentIsRoot ? 14 : 8);
      const toY = childPos.y - (child.suffixIndex !== null ? 12 : 8);
      laidOutEdges.push({
        id: `${parentId}:${(child as { id: string }).id}`,
        fromId: parentId,
        toId: (child as { id: string }).id,
        fromX: parentPos.x,
        fromY,
        toX: childPos.x,
        toY,
        midX: (parentPos.x + childPos.x) / 2,
        midY: (fromY + toY) / 2,
        edge: child.edge,
        labelText,
        pillW,
      });
    }
  }

  return { width, height, nodes: laidOutNodes, edges: laidOutEdges };
}
