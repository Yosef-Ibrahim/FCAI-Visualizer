// @ts-check

/** One node coordinate inside a complete binary heap layout. */
export interface HeapTreeNodeCoord {
  /** 0-based heap index. */
  index: number;
  /** 0-based tree depth. */
  depth: number;
  /** Deterministic horizontal coordinate. */
  x: number;
  /** Deterministic vertical coordinate. */
  y: number;
}

/** Parent-to-child edge between two heap nodes. */
export interface HeapTreeEdge {
  /** Source node ID. */
  source: string;
  /** Target node ID. */
  target: string;
}

/** Layout produced for a complete binary heap of `heapSize` nodes. */
export interface HeapTreeLayout {
  /** Node coordinates for `0..heapSize-1`. */
  nodes: HeapTreeNodeCoord[];
  /** Parent-to-child edges within `heapSize`. */
  edges: HeapTreeEdge[];
}

/**
 * Computes deterministic, centered (x, y) coordinates and edge list
 * for a complete binary heap of size `heapSize`.
 *
 * @param {number} heapSize
 * @param {Object} [options]
 * @param {number} [options.levelHeight] Vertical spacing between tree depths.
 * @param {number} [options.minLeafSpacing] Minimum horizontal spacing at the deepest level.
 * @returns {HeapTreeLayout}
 */
export function computeHeapTreeLayout(heapSize: number, options: { levelHeight?: number; minLeafSpacing?: number } = {}): HeapTreeLayout {
  const levelHeight = options.levelHeight ?? 88;
  const minLeafSpacing = options.minLeafSpacing ?? 54;

  if (heapSize <= 0) {
    return { nodes: [], edges: [] };
  }

  const maxDepth = Math.floor(Math.log2(heapSize));
  const maxLeaves = Math.pow(2, maxDepth);
  const totalWidth = Math.max(480, maxLeaves * minLeafSpacing);

  /** @type {HeapTreeNodeCoord[]} */
  const nodes: HeapTreeNodeCoord[] = [];
  /** @type {HeapTreeEdge[]} */
  const edges: HeapTreeEdge[] = [];

  for (let i = 0; i < heapSize; i++) {
    const depth = Math.floor(Math.log2(i + 1));
    const levelStart = Math.pow(2, depth) - 1;
    const posInLevel = i - levelStart;
    const nodesInLevel = Math.pow(2, depth);

    const x = ((posInLevel + 0.5) / nodesInLevel) * totalWidth;
    const y = depth * levelHeight;

    nodes.push({ index: i, depth, x, y });

    const left = 2 * i + 1;
    const right = 2 * i + 2;
    if (left < heapSize) {
      edges.push({ source: String(i), target: String(left) });
    }
    if (right < heapSize) {
      edges.push({ source: String(i), target: String(right) });
    }
  }

  return { nodes, edges };
}
