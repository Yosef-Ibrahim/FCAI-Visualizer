import type { LockDecision, LockRequest, Protocol, World } from '../types';
import { blockersOf, describe, grantOutcome, olderThan, stampOf } from './deadlockCommon';

/**
 * Wound-Wait (preemptive). An older requester "wounds" every younger holder —
 * they are rolled back and it takes the lock. A younger requester waits for the
 * older holder. Every wait edge points from a younger transaction to an older
 * one, the mirror image of wait-die, so cycles are impossible.
 */
function decide(world: World, request: LockRequest): LockDecision {
  const blockers = blockersOf(world, request);
  if (blockers.length === 0) return grantOutcome(world, request);

  const wounded = blockers.filter((holder) => olderThan(world, request.tx, holder));
  if (wounded.length === blockers.length) {
    return {
      action: 'wound',
      victims: wounded,
      rule: 'wound-wait-wound',
      reason: `T${request.tx} (TS ${stampOf(world, request.tx)}) is older than ${describe(world, wounded)}, so it wounds ${wounded.length > 1 ? 'them' : 'it'} and takes ${request.item}.`,
    };
  }

  return {
    action: 'queue',
    rule: 'wound-wait-wait',
    reason: `T${request.tx} (TS ${stampOf(world, request.tx)}) is younger than ${describe(world, blockers)}, so it waits for ${request.item}.`,
  };
}

export const woundWait: Protocol = {
  id: 'wound-wait',
  family: 'deadlock',
  label: 'Wound-Wait',
  autoLock: true,
  hold: 'none',
  detectDeadlock: false,
  onLock: (request, world) => decide(world, request),
};
