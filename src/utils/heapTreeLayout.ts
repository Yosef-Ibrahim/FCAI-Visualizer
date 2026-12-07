// @ts-check

/**
 * @typedef {Object} HeapTreeNodeCoord
 * @property {number} index 0-based heap index.
 * @property {number} depth 0-based tree depth.
 * @property {number} x Deterministic horizontal coordinate.
 * @property {number} y Deterministic vertical coordinate.
 */

/**
 * @typedef {Object} HeapTreeEdge
 * @property {string} source Source node ID.
 * @property {string} target Target node ID.
 */

/**
 * @typedef {Object} HeapTreeLayout
 * @property {HeapTreeNodeCoord[]} nodes Node coordinates for `0..heapSize-1`.
 * @property {HeapTreeEdge[]} edges Parent-to-child edges within `heapSize`.
 */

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
export function computeHeapTreeLayout(heapSize: number, options: { levelHeight?: number; minLeafSpacing?: number } = {}) {
  const levelHeight = options.levelHeight ?? 88;
  const minLeafSpacing = options.minLeafSpacing ?? 54;

  if (heapSize <= 0) {
    return { nodes: [], edges: [] };
  }

  const maxDepth = Math.floor(Math.log2(heapSize));
  const maxLeaves = Math.pow(2, maxDepth);
  const totalWidth = Math.max(480, maxLeaves * minLeafSpacing);

  /** @type {HeapTreeNodeCoord[]} */
  const nodes = [];
  /** @type {HeapTreeEdge[]} */
  const edges = [];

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
