// Lock table primitives. A slot is created only while an item is locked or has
// a queue; `holders` is ordered (S holders) and `queue` is FIFO.

import type { LockSlot } from './types';

export type LockTable = Record<string, LockSlot>;

/** S-S compatible; S-X, X-S and X-X conflict. */
export function isCompatible(requested: 'S' | 'X', held: 'S' | 'X'): boolean {
  return requested === 'S' && held === 'S';
}

/** True when `tx` already holds a lock that covers the requested mode. */
export function covers(slot: LockSlot | undefined, tx: number, mode: 'S' | 'X'): boolean {
  if (!slot || !slot.holders.includes(tx)) return false;
  return mode === 'S' || slot.mode === 'X';
}

/** True when a holder other than `tx` conflicts with the requested mode. */
export function hasConflict(slot: LockSlot | undefined, tx: number, mode: 'S' | 'X'): boolean {
  if (!slot) return false;
  return slot.holders.some((holder) => holder !== tx && !isCompatible(mode, slot.mode));
}

/** True when the request could be granted against the current holders. */
export function canGrant(slot: LockSlot | undefined, tx: number, mode: 'S' | 'X'): boolean {
  return !hasConflict(slot, tx, mode);
}

/** Holders other than `tx` that block it — the sources of wait-for edges. */
export function blockingHolders(slot: LockSlot | undefined, tx: number, mode: 'S' | 'X'): number[] {
  if (!slot) return [];
  return slot.holders.filter((holder) => holder !== tx && !isCompatible(mode, slot.mode));
}

/**
 * Give `tx` the lock. An existing holder that asks for X upgrades in place.
 * Callers must have checked compatibility first.
 */
export function grant(table: LockTable, item: string, tx: number, mode: 'S' | 'X'): void {
  const slot = table[item];
  if (!slot) {
    table[item] = { mode, holders: [tx], queue: [] };
    return;
  }
  // An empty slot (every holder left, a queue may remain) takes the new mode.
  if (slot.holders.length === 0) {
    slot.mode = mode;
    slot.holders = [tx];
    return;
  }
  if (!slot.holders.includes(tx)) slot.holders.push(tx);
  if (mode === 'X') slot.mode = 'X';
}

/** Append `tx` to the FIFO queue of an item. */
export function enqueue(table: LockTable, item: string, tx: number): void {
  const slot = table[item] ?? { mode: 'S', holders: [], queue: [] };
  if (!slot.queue.includes(tx)) slot.queue.push(tx);
  table[item] = slot;
}

/** Drop a single transaction from every holder list and every queue. */
export function release(table: LockTable, tx: number): string[] {
  const released: string[] = [];
  for (const item of Object.keys(table)) {
    const slot = table[item];
    slot.queue = slot.queue.filter((queued) => queued !== tx);
    if (slot.holders.includes(tx)) {
      slot.holders = slot.holders.filter((holder) => holder !== tx);
      released.push(item);
    }
    if (slot.holders.length === 0 && slot.queue.length === 0) delete table[item];
  }
  return released;
}

/** Release one item for one transaction; returns true when it was held. */
export function releaseItem(table: LockTable, item: string, tx: number): boolean {
  const slot = table[item];
  if (!slot || !slot.holders.includes(tx)) return false;
  slot.holders = slot.holders.filter((holder) => holder !== tx);
  if (slot.holders.length === 0 && slot.queue.length === 0) delete table[item];
  return true;
}

/** Head of each item queue — the only transaction a release may unblock. */
export function queueHeads(table: LockTable): Array<{ item: string; tx: number }> {
  const heads: Array<{ item: string; tx: number }> = [];
  for (const item of Object.keys(table).sort()) {
    const head = table[item].queue[0];
    if (head !== undefined) heads.push({ item, tx: head });
  }
  return heads;
}

/** Deep copy for immutable snapshots. */
export function cloneTable(table: LockTable): Record<string, LockSlot> {
  const copy: Record<string, LockSlot> = {};
  for (const [item, slot] of Object.entries(table)) {
    copy[item] = { mode: slot.mode, holders: [...slot.holders], queue: [...slot.queue] };
  }
  return copy;
}
