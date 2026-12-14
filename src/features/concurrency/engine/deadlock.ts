// Wait-for cycle detection and victim selection.
//
// The graph is rebuilt from the queues after every step, so an aborted
// transaction disappears from it automatically.

import type { WaitForEdge } from './types';

const WHITE = 0;
const GREY = 1;
const BLACK = 2;

/**
 * First cycle found by a depth-first search, as the cycle members in wait
 * order. For edges T1 -> T3, T3 -> T2, T2 -> T1 the result is `[1, 3, 2]`.
 * Neighbours are visited in ascending transaction order so the answer is
 * deterministic.
 */
export function findCycle(edges: readonly WaitForEdge[]): number[] | null {
  const adjacency = new Map<number, number[]>();
  const nodes = new Set<number>();
  for (const edge of edges) {
    nodes.add(edge.from);
    nodes.add(edge.to);
    const list = adjacency.get(edge.from) ?? [];
    if (!list.includes(edge.to)) list.push(edge.to);
    adjacency.set(edge.from, list);
  }
  for (const list of adjacency.values()) list.sort((left, right) => left - right);

  const colour = new Map<number, number>();
  const stack: number[] = [];

  const visit = (node: number): number[] | null => {
    colour.set(node, GREY);
    stack.push(node);
    for (const next of adjacency.get(node) ?? []) {
      const state = colour.get(next) ?? WHITE;
      if (state === GREY) return stack.slice(stack.indexOf(next));
      if (state === WHITE) {
        const found = visit(next);
        if (found) return found;
      }
    }
    stack.pop();
    colour.set(node, BLACK);
    return null;
  };

  for (const node of [...nodes].sort((left, right) => left - right)) {
    if ((colour.get(node) ?? WHITE) === WHITE) {
      const found = visit(node);
      if (found) return found;
    }
  }
  return null;
}

/** A transaction with this many finished writes is expensive to roll back. */
const MANY_WRITES = 3;

export interface VictimInfo {
  ts: Record<number, number>;
  writesDone: Record<number, number>;
}

/**
 * Prefer the youngest transaction, but spare a transaction that is the oldest
 * in the cycle or has already done a lot of work. If every member is protected,
 * the youngest still dies (the cycle has to be broken).
 */
export function pickVictim(cycle: readonly number[], info: VictimInfo): number {
  const byAge = [...cycle].sort((left, right) => (
    (info.ts[right] ?? 0) - (info.ts[left] ?? 0) || right - left
  ));
  const oldest = [...cycle].sort((left, right) => (
    (info.ts[left] ?? 0) - (info.ts[right] ?? 0) || left - right
  ))[0];
  const spared = byAge.find((tx) => tx !== oldest && (info.writesDone[tx] ?? 0) < MANY_WRITES);
  return spared ?? byAge[0];
}
