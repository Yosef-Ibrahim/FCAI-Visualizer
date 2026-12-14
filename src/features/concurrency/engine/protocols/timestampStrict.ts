import type { AccessDecision, Protocol, World } from '../types';
import {
  entryOf,
  noLocks,
  readBlocksWrite,
  readOutcome,
  stampOf,
  unfinishedWriter,
  writeOk,
} from './timestampCommon';

/**
 * Strict Timestamp Ordering. Same ordering rules as Basic TO, plus one promise:
 * a transaction never reads an item that another transaction has written but not
 * yet committed.
 *
 * Basic TO would happily read that uncommitted value when its own timestamp is
 * larger; Strict TO delays the access until the writer commits or rolls back and
 * then re-checks it. A write whose newer value is already committed is rolled
 * back instead of being silently applied as in Basic TO.
 */
function onRead(tx: number, item: string, world: World): AccessDecision {
  const entry = entryOf(world, item);
  const stamp = stampOf(world, tx);
  if (stamp >= entry.writeTS) {
    const writer = unfinishedWriter(world, item);
    if (writer !== undefined) {
      return {
        action: 'delay',
        rule: 'strict-to-delay',
        writer,
        reason: `T${tx} (TS ${stamp}) would read ${item} while T${writer} has not committed; strict TO delays it until T${writer} finishes.`,
      };
    }
  }
  return readOutcome(world, tx, item);
}

function onWrite(tx: number, item: string, world: World): AccessDecision {
  const blocked = readBlocksWrite(world, tx, item, 'to-write-abort');
  if (blocked) return blocked;

  const entry = entryOf(world, item);
  const stamp = stampOf(world, tx);
  if (stamp < entry.writeTS) {
    const writer = unfinishedWriter(world, item);
    if (writer !== undefined) {
      return {
        action: 'delay',
        rule: 'strict-to-delay',
        writer,
        reason: `T${tx} (TS ${stamp}) wants to write ${item}, but T${writer} (TS ${entry.writeTS}) has not finished; strict TO delays the write until it does.`,
      };
    }
    return {
      action: 'abort',
      rule: 'to-write-abort',
      reason: `T${tx} (TS ${stamp}) waited for ${item}, but the newer write (TS ${entry.writeTS}) is already committed, so this write is obsolete and T${tx} is rolled back.`,
    };
  }
  return writeOk(world, tx, item);
}

export const timestampStrict: Protocol = {
  id: 'strict-to',
  family: 'timestamp',
  label: 'Strict Timestamp Ordering',
  autoLock: false,
  hold: 'none',
  detectDeadlock: false,
  onLock: noLocks,
  onRead,
  onWrite,
};
