import type { LockDecision, LockRequest, Protocol, World } from '../types';
import { blockersOf, describe, grantOutcome } from './deadlockCommon';

/**
 * Cautious-Wait. A transaction may wait only when the holder it waits for is
 * not itself waiting; a request that could close a cycle is rolled back instead.
 * So the only waits that exist never chain into a cycle.
 */
function decide(world: World, request: LockRequest): LockDecision {
  const blockers = blockersOf(world, request);
  if (blockers.length === 0) return grantOutcome(world, request);

  const alreadyWaiting = blockers.filter((holder) => world.pending.has(holder));
  if (alreadyWaiting.length > 0) {
    return {
      action: 'abort',
      rule: 'cautious-abort',
      reason: `T${request.tx} would wait for ${describe(world, alreadyWaiting)}, which ${alreadyWaiting.length > 1 ? 'are' : 'is'} already waiting, so the wait could close a cycle and T${request.tx} is rolled back.`,
    };
  }

  return {
    action: 'queue',
    rule: 'cautious-wait',
    reason: `${describe(world, blockers)} ${blockers.length > 1 ? 'hold' : 'holds'} ${request.item} and ${blockers.length > 1 ? 'are' : 'is'} not waiting, so T${request.tx} may wait for it.`,
  };
}

export const cautiousWait: Protocol = {
  id: 'cautious-wait',
  family: 'deadlock',
  label: 'Cautious-Wait',
  autoLock: true,
  hold: 'none',
  detectDeadlock: false,
  onLock: (request, world) => decide(world, request),
};
