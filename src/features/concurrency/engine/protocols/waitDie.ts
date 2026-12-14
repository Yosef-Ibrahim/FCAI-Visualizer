import type { LockDecision, LockRequest, Protocol, World } from '../types';
import { blockersOf, describe, grantOutcome, olderThan, stampOf } from './deadlockCommon';

/**
 * Wait-Die (non-preemptive). An older requester waits for a younger holder, but
 * a younger requester is rolled back instead of waiting. Every wait edge then
 * points from an older transaction to a younger one, so no cycle can form:
 * deadlocks are prevented, never detected.
 */
function decide(world: World, request: LockRequest): LockDecision {
  const blockers = blockersOf(world, request);
  if (blockers.length === 0) return grantOutcome(world, request);

  // Any holder that is older than the requester makes the requester the younger
  // party, and only older requesters are allowed to wait.
  const older = blockers.filter((holder) => olderThan(world, holder, request.tx));
  if (older.length > 0) {
    return {
      action: 'abort',
      rule: 'wait-die-die',
      reason: `T${request.tx} (TS ${stampOf(world, request.tx)}) is younger than ${describe(world, older)}, so wait-die rolls it back instead of letting it wait.`,
    };
  }

  return {
    action: 'queue',
    rule: 'wait-die-wait',
    reason: `T${request.tx} (TS ${stampOf(world, request.tx)}) is older than ${describe(world, blockers)}, so it waits for ${request.item}.`,
  };
}

export const waitDie: Protocol = {
  id: 'wait-die',
  family: 'deadlock',
  label: 'Wait-Die',
  autoLock: true,
  hold: 'none',
  detectDeadlock: false,
  onLock: (request, world) => decide(world, request),
};
