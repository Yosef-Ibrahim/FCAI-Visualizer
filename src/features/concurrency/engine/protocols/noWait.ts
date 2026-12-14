import type { LockDecision, LockRequest, Protocol, World } from '../types';
import { blockersOf, describe, grantOutcome } from './deadlockCommon';

/**
 * No-Wait. A transaction never waits: the first conflicting request rolls it
 * back. Trivially deadlock-free, but the same transactions may be restarted
 * again and again — the classic starvation problem the slides point out.
 */
function decide(world: World, request: LockRequest): LockDecision {
  const blockers = blockersOf(world, request);
  if (blockers.length === 0) return grantOutcome(world, request);

  return {
    action: 'abort',
    rule: 'no-wait',
    reason: `T${request.tx} cannot get ${request.item} because ${describe(world, blockers)} hold${blockers.length > 1 ? '' : 's'} it, and no-wait never waits, so it is rolled back.`,
  };
}

export const noWait: Protocol = {
  id: 'no-wait',
  family: 'deadlock',
  label: 'No-Wait',
  autoLock: true,
  hold: 'none',
  detectDeadlock: false,
  onLock: (request, world) => decide(world, request),
};
