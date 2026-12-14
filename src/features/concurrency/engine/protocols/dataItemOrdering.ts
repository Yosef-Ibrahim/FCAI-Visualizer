import type { LockDecision, LockRequest, Protocol, World } from '../types';
import { blockersOf, grantOutcome } from './deadlockCommon';

/**
 * Data Item Ordering. Every transaction locks data items in one global order
 * (alphabetical here); a transaction that asks for an item out of that order is
 * rolled back. Since all transactions acquire in the same order, no wait-for
 * cycle can form and conflicting requests may simply queue.
 *
 * The slides call the out-of-order verdict "rejected". That is modelled as an
 * abort rather than a dropped request: ignoring the lock would leave the
 * operation stuck with no way forward.
 */
function itemsHeld(world: World, tx: number): string[] {
  return Object.keys(world.locks)
    .filter((item) => world.locks[item].holders.includes(tx))
    .sort();
}

function decide(world: World, request: LockRequest): LockDecision {
  const held = itemsHeld(world, request.tx);
  const highest = held[held.length - 1];
  if (highest !== undefined && request.item < highest) {
    return {
      action: 'abort',
      rule: 'item-order',
      reason: `T${request.tx} already locks ${highest}, and data item ordering only allows locks in ascending order, so ${request.item} is out of order and T${request.tx} is rolled back.`,
    };
  }

  const blockers = blockersOf(world, request);
  if (blockers.length === 0) return grantOutcome(world, request);

  return {
    action: 'queue',
    rule: 'queue',
    reason: `T${request.tx} asks for ${request.item} in the right order, but ${blockers.map((tx) => `T${tx}`).join(' and ')} still hold${blockers.length > 1 ? '' : 's'} it, so it waits.`,
  };
}

export const dataItemOrdering: Protocol = {
  id: 'data-item-ordering',
  family: 'deadlock',
  label: 'Data Item Ordering',
  autoLock: true,
  hold: 'none',
  detectDeadlock: false,
  onLock: (request, world) => decide(world, request),
};
