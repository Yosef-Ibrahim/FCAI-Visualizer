// Shared helpers for the deadlock-prevention lock policies.
//
// These are lock policies, not 2PL variants: they decide who may wait. None of
// them enforces the growing/shrinking phases, so a transaction may still take a
// lock after releasing one. The slides present them as alternatives to 2PL's
// deadlock handling, and that is what is modelled here.

import { blockingHolders } from '../lockManager';
import type { LockDecision, LockRequest, World } from '../types';

const MODE_NAME = { S: 'shared', X: 'exclusive' } as const;
const ACCESS = { read: 'read', write: 'write', lock: 'lock' } as const;

/** A smaller timestamp is older; an unknown transaction ranks as youngest. */
export const stampOf = (world: World, tx: number): number => world.ts[tx] ?? Number.MAX_SAFE_INTEGER;

export const olderThan = (world: World, left: number, right: number): boolean =>
  stampOf(world, left) < stampOf(world, right);

/** "T1 (TS 1), T3 (TS 3)" — timestamps make the verdict readable. */
export const describe = (world: World, txs: readonly number[]): string =>
  txs.map((tx) => `T${tx} (TS ${stampOf(world, tx)})`).join(', ');

/** Holders other than the requester that conflict with the request. */
export const blockersOf = (world: World, request: LockRequest): number[] =>
  blockingHolders(world.locks[request.item], request.tx, request.mode);

/** Nobody conflicts, so the lock is taken (or upgraded) straight away. */
export function grantOutcome(world: World, request: LockRequest): LockDecision {
  const slot = world.locks[request.item];
  if (slot?.holders.includes(request.tx)) {
    return {
      action: 'grant',
      rule: slot.mode === 'S' && request.mode === 'X' ? 'upgrade' : 'compatible',
      reason: `T${request.tx} already holds a lock on ${request.item} for its ${ACCESS[request.purpose]}.`,
    };
  }
  return {
    action: 'grant',
    rule: 'compatible',
    reason: `No other transaction holds ${request.item}, so T${request.tx} takes a ${MODE_NAME[request.mode]} lock for its ${ACCESS[request.purpose]}.`,
  };
}
