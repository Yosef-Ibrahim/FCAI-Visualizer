// Deterministic layout for the complete segment tree. Geometry is a pure
// function of the padded leaf count m, so the tree never depends on the DOM.
import { computeTreeLayout } from '../../../shared/layout/treeLayout';
import type {
  TreeLayoutInputNode,
  TreeLayoutResult,
  TreeNodeId,
  TreeNodePosition,
} from '../../../shared/layout/treeLayout';

export const SEGMENT_NODE_WIDTH = 60;
export const SEGMENT_NODE_HEIGHT = 52;
export const SEGMENT_LEVEL_HEIGHT = 82;
export const SEGMENT_GAP = 8;
const PADDING = 16;

export interface SegmentLayout {
  positions: Map<TreeNodeId, TreeNodePosition>;
  originX: number;
  originY: number;
  width: number;
  height: number;
}

export function layoutSegmentTree(m: number): SegmentLayout {
  const nodes: TreeLayoutInputNode[] = [];
  for (let id = 1; id <= 2 * m - 1; id += 1) {
    if (id < m) nodes.push({ id, left: id * 2, right: id * 2 + 1 });
    else nodes.push({ id, left: null, right: null });
  }
  const nodeWidths = new Map<TreeNodeId, number>();
  for (let id = 1; id <= 2 * m - 1; id += 1) nodeWidths.set(id, SEGMENT_NODE_WIDTH);
  const result: TreeLayoutResult = computeTreeLayout({
    nodes,
    rootId: 1,
    nodeSize: SEGMENT_NODE_HEIGHT,
    nodeWidths,
    gap: SEGMENT_GAP,
    levelHeight: SEGMENT_LEVEL_HEIGHT,
  });
  const { positions, bounds } = result;
  return {
    positions,
    originX: PADDING - bounds.minX,
    originY: PADDING - bounds.minY,
    width: Math.max(160, bounds.width + PADDING * 2),
    height: Math.max(160, bounds.height + PADDING * 2),
  };
}
