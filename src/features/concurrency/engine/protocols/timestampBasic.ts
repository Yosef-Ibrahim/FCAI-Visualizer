import type { AccessDecision, Protocol, World } from '../types';
import { noLocks, readBlocksWrite, readOutcome, writeOk } from './timestampCommon';

/**
 * Basic Timestamp Ordering. A transaction only ever touches items whose
 * timestamps are older than itself.
 *
 * A write checks read-TS only. That is the textbook definition (Silberschatz),
 * and it leaves one hole: an older transaction may still overwrite a newer
 * write, which is exactly the anomaly Thomas's write rule fixes. The schedule
 * comparison in the playground shows Basic and Thomas side by side for that
 * reason.
 */
function onWrite(tx: number, item: string, world: World): AccessDecision {
  return readBlocksWrite(world, tx, item, 'to-write-abort') ?? writeOk(world, tx, item);
}

export const timestampBasic: Protocol = {
  id: 'basic-to',
  family: 'timestamp',
  label: 'Basic Timestamp Ordering',
  autoLock: false,
  hold: 'none',
  detectDeadlock: false,
  onLock: noLocks,
  onRead: (tx, item, world) => readOutcome(world, tx, item),
  onWrite,
};
