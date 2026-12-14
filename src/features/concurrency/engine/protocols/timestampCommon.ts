// Shared rules for the timestamp-ordering family.
//
// An item carries two timestamps: readTS is the largest timestamp of any
// transaction that read it, writeTS the timestamp of the transaction that wrote
// it last. A transaction whose timestamp is smaller than one of those is trying
// to act in the past — every TO variant stops it, and they differ only in *how*
// (roll back, wait, or discard the write).

import type { AccessDecision, ItemTs, LockDecision, World } from '../types';

const ZERO_TS: ItemTs = { readTS: 0, writeTS: 0 };

/** Timestamp ordering never takes locks, so any lock request is dropped. */
export const noLocks = (): LockDecision => ({
  action: 'ignore',
  rule: 'lock-op-ignored',
  reason: 'Timestamp ordering assigns no locks, so the request is dropped.',
});

export const entryOf = (world: World, item: string): ItemTs => world.itemTs[item] ?? ZERO_TS;

export const stampOf = (world: World, tx: number): number => world.ts[tx] ?? 0;

/** The transaction that wrote `item` last, if it has not finished yet. */
export function unfinishedWriter(world: World, item: string): number | undefined {
  const writer = world.lastWriter[item];
  if (writer === undefined) return undefined;
  const state = world.txState[writer];
  return state === 'committed' || state === 'aborted' ? undefined : writer;
}

/** Every variant rejects a read that is older than the last write of the item. */
export function readOutcome(world: World, tx: number, item: string): AccessDecision {
  const entry = entryOf(world, item);
  const stamp = stampOf(world, tx);
  if (stamp < entry.writeTS) {
    return {
      action: 'abort',
      rule: 'to-read-abort',
      reason: `T${tx} (TS ${stamp}) would read ${item}, but a transaction with TS ${entry.writeTS} already wrote it, so the read would see the past; T${tx} is rolled back.`,
    };
  }
  return {
    action: 'execute',
    rule: 'to-read-ok',
    reason: `T${tx} (TS ${stamp}) reads ${item} (write-TS ${entry.writeTS}) and raises its read-TS to ${Math.max(entry.readTS, stamp)}.`,
  };
}

/**
 * The check every variant makes before a write: a transaction may not overwrite
 * an item that a newer transaction has already read.
 */
export function readBlocksWrite(world: World, tx: number, item: string, rule: 'to-write-abort' | 'thomas-abort'): AccessDecision | null {
  const entry = entryOf(world, item);
  const stamp = stampOf(world, tx);
  if (stamp < entry.readTS) {
    return {
      action: 'abort',
      rule,
      reason: `T${tx} (TS ${stamp}) wants to write ${item}, but a transaction with TS ${entry.readTS} has already read it; T${tx} is rolled back.`,
    };
  }
  return null;
}

export const writeOk = (world: World, tx: number, item: string): AccessDecision => {
  const stamp = stampOf(world, tx);
  return {
    action: 'execute',
    rule: 'to-write-ok',
    reason: `T${tx} (TS ${stamp}) writes ${item} and sets its write-TS to ${stamp}.`,
  };
};
