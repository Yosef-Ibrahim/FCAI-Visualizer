// Shared policy for the four 2PL variants. The variants differ only in when
// locks may be requested and when they may be released, so they are four small
// files on top of this factory instead of four copy-pasted policies.

import { covers, hasConflict } from '../lockManager';
import type { LockDecision, LockRequest, Protocol, ProtocolId, World } from '../types';

export type TwoPhaseVariant = 'basic' | 'conservative' | 'strict' | 'rigorous';

const MODE_NAME = { S: 'shared', X: 'exclusive' } as const;
const PURPOSE = { read: 'read', write: 'write', lock: 'lock' } as const;

/** "T1", "T1 and T2", "T1, T2 and T3". */
export function holderText(holders: readonly number[]): string {
  const names = holders.map((holder) => `T${holder}`);
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

function decide(world: World, request: LockRequest, variant: TwoPhaseVariant): LockDecision {
  const { tx, item, mode } = request;
  const slot = world.locks[item];
  const purpose = PURPOSE[request.purpose];

  // Holding a lock that already covers the request is not a new request.
  if (covers(slot, tx, mode)) {
    const held = slot?.mode === 'X' ? 'an exclusive' : 'a shared';
    return {
      action: 'grant',
      rule: 'compatible',
      reason: `T${tx} already holds ${held} lock on ${item} for its ${purpose}.`,
    };
  }

  if (variant === 'basic' && world.txState[tx] === 'shrinking') {
    return {
      action: 'ignore',
      rule: 'phase-violation',
      reason: `T${tx} has already released a lock, so basic 2PL forbids requesting ${item}; the request is ignored.`,
    };
  }

  // Conservative 2PL forbids lock requests once the transaction has started —
  // only the up-front acquisitions it performs itself are allowed.
  if (variant === 'conservative' && !request.prelock) {
    return {
      action: 'ignore',
      rule: 'conservative-prelock',
      reason: `Conservative 2PL takes every lock before the first operation, so T${tx} cannot request ${item} now.`,
    };
  }

  if (!hasConflict(slot, tx, mode)) {
    const upgrading = Boolean(slot?.holders.includes(tx));
    return {
      action: 'grant',
      rule: upgrading ? 'upgrade' : 'compatible',
      reason: upgrading
        ? `T${tx} upgrades its shared lock on ${item} to exclusive for its ${purpose}.`
        : `T${tx} takes a ${MODE_NAME[mode]} lock on ${item} for its ${purpose}.`,
    };
  }

  const holders = slot?.holders ?? [];
  return {
    action: 'queue',
    rule: 'queue',
    reason: `${holderText(holders)} ${holders.length > 1 ? 'block' : 'blocks'} T${tx} on ${item}, so T${tx} waits in the queue.`,
  };
}

export interface TwoPhaseConfig {
  id: ProtocolId;
  label: string;
  variant: TwoPhaseVariant;
  hold: 'none' | 'exclusive' | 'all';
  detectDeadlock: boolean;
  prelockAll?: boolean;
}

export function createTwoPhase(config: TwoPhaseConfig): Protocol {
  return {
    id: config.id,
    family: 'two-phase',
    label: config.label,
    autoLock: true,
    hold: config.hold,
    detectDeadlock: config.detectDeadlock,
    prelockAll: config.prelockAll ?? false,
    onLock: (request, world) => decide(world, request, config.variant),
  };
}
