import type { AccessDecision, Protocol, World } from '../types';
import { entryOf, noLocks, readBlocksWrite, readOutcome, stampOf, writeOk } from './timestampCommon';

/**
 * Thomas's Write Rule. The read rule is Basic TO's; the write rule differs in
 * one place. When an older transaction writes an item that a newer transaction
 * has already written, Basic TO and Strict TO roll the older one back, but its
 * value would be overwritten anyway — so the write is simply ignored and the
 * transaction carries on.
 *
 * Ignoring the write still leaves the item's write-TS untouched, which is what
 * keeps the ordering invariant intact.
 */
function onWrite(tx: number, item: string, world: World): AccessDecision {
  const blocked = readBlocksWrite(world, tx, item, 'thomas-abort');
  if (blocked) return blocked;

  const entry = entryOf(world, item);
  const stamp = stampOf(world, tx);
  if (stamp < entry.writeTS) {
    return {
      action: 'ignore',
      rule: 'thomas-ignore',
      reason: `T${tx} (TS ${stamp}) wants to write ${item}, but TS ${entry.writeTS} already wrote it; Thomas's rule discards the obsolete write and T${tx} carries on.`,
    };
  }
  return writeOk(world, tx, item);
}

export const thomasWrite: Protocol = {
  id: 'thomas-write',
  family: 'timestamp',
  label: "Thomas's Write Rule",
  autoLock: false,
  hold: 'none',
  detectDeadlock: false,
  onLock: noLocks,
  onRead: (tx, item, world) => readOutcome(world, tx, item),
  onWrite,
};
