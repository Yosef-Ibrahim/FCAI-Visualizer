export type TreeNodeId = string | number;

export interface TreeLayoutInputNode {
  id: TreeNodeId;
  children?: TreeNodeId[];
  left?: TreeNodeId | null;
  right?: TreeNodeId | null;
}

export interface TreeLayoutInputEdge {
  from: TreeNodeId;
  to: TreeNodeId;
  side?: 'left' | 'right' | null;
}

export interface ComputeTreeLayoutOptions {
  nodes: TreeLayoutInputNode[];
  edges?: TreeLayoutInputEdge[];
  rootId?: TreeNodeId | null;
  nodeSize?: number;
  nodeWidths?: Map<TreeNodeId, number> | null;
  gap?: number;
  levelHeight?: number;
}

export interface TreeNodePosition {
  x: number;
  y: number;
  depth: number;
}

export interface TreeLayoutBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  width: number;
  height: number;
}

export interface TreeLayoutResult {
  positions: Map<TreeNodeId, TreeNodePosition>;
  bounds: TreeLayoutBounds;
}

// Deterministic tidy layout shared by every tree scene.
// Input is a plain graph: nodes carry either ordered `children` ids or
// `left`/`right` ids, and edges may name the `side` of a single child.
// The result never depends on the DOM, the viewport or React state.
export const TREE_CAMERA_ORIGIN = Object.freeze({ x: 300, y: 180 });

export const DEFAULT_NODE_SIZE = 20;
export const DEFAULT_GAP = 32;
export const DEFAULT_LEVEL_HEIGHT = 78;

/**
 * @param {{
 *   nodes: Array<{ id: string|number, children?: Array<string|number>, left?: string|number, right?: string|number }>,
 *   edges?: Array<{ from: string|number, to: string|number, side?: 'left'|'right' }>,
 *   rootId: string|number,
 *   nodeSize?: number,
 *   nodeWidths?: Map<string|number, number>,
 *   gap?: number,
 *   levelHeight?: number,
 * }} options
 * @returns {{ positions: Map<string|number, {x:number,y:number,depth:number}>, bounds: {minX:number,maxX:number,minY:number,maxY:number,width:number,height:number} }}
 */
export function computeTreeLayout({
  nodes,
  edges = [],
  rootId,
  nodeSize = DEFAULT_NODE_SIZE,
  nodeWidths = null,
  gap = DEFAULT_GAP,
  levelHeight = DEFAULT_LEVEL_HEIGHT,
}: ComputeTreeLayoutOptions): TreeLayoutResult {
  const byId = new Map<TreeNodeId, TreeLayoutInputNode>(nodes.map((node) => [node.id, node]));
  const widthOf = (id: TreeNodeId): number => nodeWidths?.get(id) ?? nodeSize;

  const childrenOf = (id: TreeNodeId): Array<{ id: TreeNodeId; side: 'left' | 'right' | null }> => {
    const node = byId.get(id);
    if (!node) return [];
    if (Array.isArray(node.children)) {
      return node.children.map((childId) => ({ id: childId, side: null }));
    }
    if (node.left !== undefined || node.right !== undefined) {
      const result: Array<{ id: TreeNodeId; side: 'left' | 'right' | null }> = [];
      if (node.left !== undefined && node.left !== null) result.push({ id: node.left, side: 'left' });
      if (node.right !== undefined && node.right !== null) result.push({ id: node.right, side: 'right' });
      return result;
    }
    return edges
      .filter((edge) => edge.from === id)
      .map((edge) => ({ id: edge.to, side: edge.side ?? null }));
  };

  const widths = new Map<TreeNodeId, number>();
  const measure = (id: TreeNodeId): number => {
    if (widths.has(id)) return widths.get(id)!;
    const children = childrenOf(id);
    const own = widthOf(id);
    let width = own;
    if (children.length === 1) {
      const childWidth = measure(children[0].id);
      width = children[0].side === 'left' || children[0].side === 'right'
        ? childWidth + own + gap / 2
        : Math.max(own, childWidth);
    } else if (children.length > 1) {
      const total = children.reduce((sum, child) => sum + measure(child.id), 0)
        + gap * (children.length - 1);
      width = Math.max(own, total);
    }
    widths.set(id, width);
    return width;
  };

  const positions = new Map<TreeNodeId, TreeNodePosition>();
  const place = (id: TreeNodeId, left: number, depth: number): void => {
    const children = childrenOf(id);
    const width = measure(id);
    const own = widthOf(id);
    let x;
    if (children.length === 0) {
      x = left + width / 2;
    } else if (children.length === 1) {
      const child = children[0];
      const childWidth = measure(child.id);
      if (child.side === 'left') {
        place(child.id, left, depth + 1);
        x = left + childWidth + gap / 2 + own / 2;
      } else if (child.side === 'right') {
        x = left + own / 2;
        place(child.id, left + own + gap / 2, depth + 1);
      } else {
        x = left + width / 2;
        place(child.id, left + (width - childWidth) / 2, depth + 1);
      }
    } else {
      const totalWidth = children.reduce((sum, child) => sum + measure(child.id), 0)
        + gap * (children.length - 1);
      let cursor = left + Math.max(0, (width - totalWidth) / 2);
      const centers = children.map((child) => {
        const childWidth = measure(child.id);
        place(child.id, cursor, depth + 1);
        const center = cursor + childWidth / 2;
        cursor += childWidth + gap;
        return center;
      });
      x = (centers[0] + centers[centers.length - 1]) / 2;
    }
    positions.set(id, { x, y: depth * levelHeight, depth });
  };

  if (rootId !== null && rootId !== undefined && byId.has(rootId)) {
    measure(rootId);
    place(rootId, 0, 0);
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  positions.forEach(({ x, y }, id) => {
    const halfWidth = widthOf(id) / 2;
    minX = Math.min(minX, x - halfWidth);
    maxX = Math.max(maxX, x + halfWidth);
    minY = Math.min(minY, y - nodeSize / 2);
    maxY = Math.max(maxY, y + nodeSize / 2);
  });

  if (!positions.size) {
    minX = 0; maxX = 0; minY = 0; maxY = 0;
  }

  return {
    positions,
    bounds: {
      minX,
      maxX,
      minY,
      maxY,
      width: maxX - minX,
      height: maxY - minY,
    },
  };
}

export interface BinarySnapshotNode {
  value: string | number;
  left?: BinarySnapshotNode | null;
  right?: BinarySnapshotNode | null;
}

/** Project a binary snapshot into the generic layout input. */
export function binaryLayoutInput(root: BinarySnapshotNode | null | undefined, { prefix = 'n' } = {}) {
  const nodes: Array<{ id: string; left: string | null; right: string | null }> = [];
  const edges: Array<{ from: string; to: string; side: 'left' | 'right' | null }> = [];
  const walk = (node: BinarySnapshotNode | null | undefined, parentId: string | null = null, side: 'left' | 'right' | null = null): string | null => {
    if (!node) return null;
    const id = `${prefix}${node.value}`;
    nodes.push({ id, left: null, right: null });
    if (parentId !== null) edges.push({ from: parentId, to: id, side });
    const entry = nodes[nodes.length - 1];
    entry.left = walk(node.left, id, 'left');
    entry.right = walk(node.right, id, 'right');
    return id;
  };
  const rootId = walk(root);
  return { nodes, edges, rootId };
}
