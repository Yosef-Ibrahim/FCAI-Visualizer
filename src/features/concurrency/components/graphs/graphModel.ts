// Deterministic geometry for the two relation boards. No force simulation and
// no random numbers: the same schedule always produces the same picture, which
// is what makes stepping and comparing readable.

export interface RelationEdge {
  from: number;
  to: number;
  /** Data item the edge is labelled with, when it has one. */
  item?: string;
}

export interface Point {
  x: number;
  y: number;
}

/** Which side of a node box an edge leaves from or enters. */
export type HandleSide = 'top' | 'right' | 'bottom' | 'left';

const RADIUS_STEP = 32;
const MIN_RADIUS = 62;
const MAX_RADIUS = 132;
const PADDING = 34;

/** Stable edge id: a pair can carry several item labels. */
export const edgeId = (edge: RelationEdge, index: number): string => (
  `${edge.from}>${edge.to}>${edge.item ?? '-'}#${index}`
);

/** Every transaction that appears on either end of an edge, in reading order. */
export function transactionsOf(edges: readonly RelationEdge[]): number[] {
  const seen = new Set<number>();
  for (const edge of edges) {
    seen.add(edge.from);
    seen.add(edge.to);
  }
  return [...seen].sort((left, right) => left - right);
}

/** Place `txs` evenly on a circle, first node at the top. */
export function circularLayout(txs: readonly number[]): Record<number, Point> {
  const radius = Math.min(MAX_RADIUS, Math.max(MIN_RADIUS, txs.length * RADIUS_STEP));
  const centre = radius + PADDING;
  const points: Record<number, Point> = {};

  txs.forEach((tx, index) => {
    const angle = (2 * Math.PI * index) / Math.max(txs.length, 1) - Math.PI / 2;
    points[tx] = {
      x: Math.round(centre + radius * Math.cos(angle)),
      y: Math.round(centre + radius * Math.sin(angle)),
    };
  });

  return points;
}

/**
 * Pick the node sides an arrow should leave and enter, from the relative
 * position of the two boxes. Two transactions never share a side pair unless
 * they really are diagonal, so opposite arrows bow apart instead of overlapping.
 */
export function edgeSides(
  from: Point,
  to: Point,
): { source: HandleSide; target: HandleSide } {
  const dx = to.x - from.x;
  const dy = to.y - from.y;

  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0
      ? { source: 'right', target: 'left' }
      : { source: 'left', target: 'right' };
  }
  return dy >= 0
    ? { source: 'bottom', target: 'top' }
    : { source: 'top', target: 'bottom' };
}

/**
 * Ids of the edges that lie on a directed cycle: an edge `a -> b` is cyclic
 * when `b` can reach `a` again.
 */
export function cyclicEdgeIds(edges: readonly RelationEdge[]): Set<string> {
  const adjacency = new Map<number, Set<number>>();
  for (const edge of edges) {
    const targets = adjacency.get(edge.from) ?? new Set<number>();
    targets.add(edge.to);
    adjacency.set(edge.from, targets);
  }

  const reaches = (start: number, target: number): boolean => {
    if (start === target) return true;
    const seen = new Set<number>([start]);
    const queue = [start];
    while (queue.length > 0) {
      const node = queue.shift() as number;
      for (const next of adjacency.get(node) ?? []) {
        if (next === target) return true;
        if (seen.has(next)) continue;
        seen.add(next);
        queue.push(next);
      }
    }
    return false;
  };

  const ids = new Set<string>();
  edges.forEach((edge, index) => {
    if (reaches(edge.to, edge.from)) ids.add(edgeId(edge, index));
  });
  return ids;
}
