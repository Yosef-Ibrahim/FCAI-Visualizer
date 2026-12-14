// The one deterministic simulation loop. Protocols only answer policy
// questions; every state change (locks, queues, timestamps, aborts) happens here
// so the snapshot stream stays consistent across all twelve protocols.

import { classify } from './classify';
import { findCycle, pickVictim } from './deadlock';
import {
  blockingHolders,
  canGrant,
  cloneTable,
  covers,
  enqueue,
  grant,
  queueHeads,
  release,
  releaseItem,
  type LockTable,
} from './lockManager';
import { scheduleItems, transactionItems } from './parseSchedule';
import { getProtocol } from './protocols';
import type {
  DeadlockInfo,
  ItemTs,
  LockRequest,
  Op,
  Protocol,
  ProtocolId,
  RuleId,
  Snapshot,
  TxState,
  Verdict,
  WaitForEdge,
  World,
} from './types';

export interface SimulateOptions {
  /** Transaction timestamps; missing ones default to first-appearance order. */
  ts?: Record<number, number>;
}

interface Pending {
  op: Op;
  item: string;
  mode: 'S' | 'X';
}

interface DelayedOp {
  op: Op;
  item: string;
  writer: number;
}

interface Outcome {
  verdict: Verdict;
  rule: RuleId;
  reason: string;
  resumed?: Op[];
}

interface Context {
  protocol: Protocol;
  ts: Record<number, number>;
  locks: LockTable;
  itemTs: Record<string, ItemTs>;
  txState: Record<number, TxState>;
  opsDone: Record<number, number>;
  writesDone: Record<number, number>;
  lastWriter: Record<string, number>;
  pending: Map<number, Pending>;
  delayed: DelayedOp[];
  prelocked: Set<number>;
  prelockNote: string | null;
  deadlock: DeadlockInfo | null;
  currentOp: Op | null;
}

const bump = (record: Record<number, number>, key: number): void => {
  record[key] = (record[key] ?? 0) + 1;
};

/** Timestamps from `opts.ts`, falling back to first-appearance order (1..n). */
export function resolveTimestamps(
  schedule: readonly Op[],
  given: Record<number, number> = {},
): Record<number, number> {
  const order: number[] = [];
  for (const op of schedule) {
    if (!order.includes(op.tx)) order.push(op.tx);
  }
  const ts: Record<number, number> = {};
  order.forEach((tx, index) => {
    ts[tx] = given[tx] ?? index + 1;
  });
  return ts;
}

function createContext(protocol: Protocol, ts: Record<number, number>, schedule: readonly Op[]): Context {
  const itemTs: Record<string, ItemTs> = {};
  for (const item of scheduleItems(schedule)) itemTs[item] = { readTS: 0, writeTS: 0 };
  return {
    protocol,
    ts,
    locks: {},
    itemTs,
    txState: {},
    opsDone: {},
    writesDone: {},
    lastWriter: {},
    pending: new Map(),
    delayed: [],
    prelocked: new Set(),
    prelockNote: null,
    deadlock: null,
    currentOp: null,
  };
}

function worldOf(ctx: Context): World {
  return {
    ts: ctx.ts,
    txState: ctx.txState,
    locks: ctx.locks,
    pending: ctx.pending,
    writesDone: ctx.writesDone,
    lastWriter: ctx.lastWriter,
    itemTs: ctx.itemTs,
  };
}

/** Wait-for edges are derived from the queues, so aborts remove them for free. */
function waitForOf(ctx: Context): WaitForEdge[] {
  const edges: WaitForEdge[] = [];
  const entries = [...ctx.pending.entries()].sort((left, right) => left[0] - right[0]);
  for (const [tx, pending] of entries) {
    for (const holder of blockingHolders(ctx.locks[pending.item], tx, pending.mode)) {
      edges.push({ from: tx, to: holder, item: pending.item });
    }
  }
  edges.sort((left, right) => left.from - right.from || left.to - right.to);
  return edges;
}

function markGrowing(ctx: Context, tx: number): void {
  const state = ctx.txState[tx];
  if (state === undefined || state === 'active') ctx.txState[tx] = 'growing';
}

function applyAccess(ctx: Context, op: Op, item: string): void {
  bump(ctx.opsDone, op.tx);
  if (op.kind !== 'w') return;
  bump(ctx.writesDone, op.tx);
  ctx.lastWriter[item] = op.tx;
}

/** Store a timestamp-protocol access and apply its bookkeeping. */
function applyTimestamp(ctx: Context, op: Op, item: string): void {
  const entry = ctx.itemTs[item] ?? { readTS: 0, writeTS: 0 };
  ctx.itemTs[item] = entry;
  const stamp = ctx.ts[op.tx] ?? 0;
  if (op.kind === 'w') entry.writeTS = stamp;
  else entry.readTS = Math.max(entry.readTS, stamp);
  applyAccess(ctx, op, item);
}

/**
 * Grant queued requests in FIFO order while the heads stay compatible. The
 * operation under the current step is left for the caller, which reports it as
 * this step's snapshot instead of a resumed one.
 */
function settle(ctx: Context): Op[] {
  const resumed: Op[] = [];
  let progressed = true;
  while (progressed) {
    progressed = false;
    for (const head of queueHeads(ctx.locks)) {
      const pending = ctx.pending.get(head.tx);
      const slot = ctx.locks[head.item];
      if (!slot || !pending) {
        ctx.pending.delete(head.tx);
        if (slot) slot.queue = slot.queue.filter((queued) => queued !== head.tx);
        progressed = true;
        continue;
      }
      if (!canGrant(slot, head.tx, pending.mode)) continue;
      slot.queue = slot.queue.filter((queued) => queued !== head.tx);
      grant(ctx.locks, head.item, head.tx, pending.mode);
      ctx.pending.delete(head.tx);
      progressed = true;
      if (pending.op !== ctx.currentOp) {
        applyAccess(ctx, pending.op, head.item);
        resumed.push(pending.op);
      }
    }
  }
  return resumed;
}

/** Release everything a finished transaction held, then wake the queues. */
function endTx(ctx: Context, tx: number, state: 'committed' | 'aborted'): Op[] {
  ctx.txState[tx] = state;
  ctx.pending.delete(tx);
  release(ctx.locks, tx);
  return settle(ctx);
}

/**
 * Strict TO: retry accesses that were delayed by an unfinished writer. The
 * decision is taken again, because the writer may have committed (the access is
 * then obsolete and the transaction rolls back) or aborted (the access is fine).
 */
function resumeDelayed(ctx: Context): Op[] {
  const resumed: Op[] = [];
  const remaining: DelayedOp[] = [];

  for (const entry of ctx.delayed) {
    const writerState = ctx.txState[entry.writer];
    if (writerState !== 'committed' && writerState !== 'aborted') {
      remaining.push(entry);
      continue;
    }

    const handler = entry.op.kind === 'w' ? ctx.protocol.onWrite : ctx.protocol.onRead;
    const decision = handler?.(entry.op.tx, entry.item, worldOf(ctx));
    if (decision?.action === 'delay') {
      remaining.push({ ...entry, writer: decision.writer });
      continue;
    }
    if (decision?.action === 'abort') {
      ctx.txState[entry.op.tx] = 'aborted';
      ctx.pending.delete(entry.op.tx);
    } else if (!decision || decision.action === 'execute') {
      applyTimestamp(ctx, entry.op, entry.item);
    }
    resumed.push(entry.op);
  }

  const finished = (tx: number): boolean => ctx.txState[tx] === 'committed' || ctx.txState[tx] === 'aborted';
  ctx.delayed = remaining.filter((entry) => !finished(entry.op.tx));
  return resumed;
}

function abortTx(ctx: Context, tx: number): Outcome {
  const resumed = endTx(ctx, tx, 'aborted');
  return { verdict: 'aborted', rule: 'abort', reason: `T${tx} aborts and its locks are released.`, resumed: [...resumed, ...resumeDelayed(ctx)] };
}

const withResumed = (outcome: Outcome, resumed: Op[]): Outcome => (
  resumed.length > 0 ? { ...outcome, resumed } : outcome
);

const describeCycle = (cycle: readonly number[]): string => (
  [...cycle, cycle[0]].map((tx) => `T${tx}`).join(' -> ')
);

function ignoredLockOp(op: Op): Outcome {
  return {
    verdict: 'ignored',
    rule: 'lock-op-ignored',
    reason: `Timestamp ordering does not take locks, so ${op.raw} is ignored.`,
  };
}

function requestLock(ctx: Context, request: LockRequest, source: Op): Outcome {
  const decision = ctx.protocol.onLock(request, worldOf(ctx));

  if (decision.action === 'grant') {
    grant(ctx.locks, request.item, request.tx, request.mode);
    markGrowing(ctx, request.tx);
    return { verdict: 'granted', rule: decision.rule, reason: decision.reason };
  }
  if (decision.action === 'ignore') {
    return { verdict: 'ignored', rule: decision.rule, reason: decision.reason };
  }
  if (decision.action === 'abort') {
    const outcome = abortTx(ctx, request.tx);
    return { ...outcome, rule: decision.rule, reason: decision.reason };
  }
  if (decision.action === 'wound') {
    const resumed: Op[] = [];
    for (const victim of decision.victims) {
      const state = ctx.txState[victim];
      if (state === 'aborted' || state === 'committed') continue;
      resumed.push(...(abortTx(ctx, victim).resumed ?? []));
    }
    grant(ctx.locks, request.item, request.tx, request.mode);
    markGrowing(ctx, request.tx);
    return withResumed({ verdict: 'granted', rule: decision.rule, reason: decision.reason }, resumed);
  }

  enqueue(ctx.locks, request.item, request.tx);
  ctx.pending.set(request.tx, { op: source, item: request.item, mode: request.mode });

  let verdict: Verdict = 'waiting';
  let rule = decision.rule;
  let reason = decision.reason;
  let resumed: Op[] = [];

  const cycle = ctx.protocol.detectDeadlock ? findCycle(waitForOf(ctx)) : null;
  if (cycle) {
    const victim = pickVictim(cycle, { ts: ctx.ts, writesDone: ctx.writesDone });
    ctx.deadlock = { cycle, victim };
    const aborted = abortTx(ctx, victim);
    resumed = aborted.resumed ?? [];
    rule = 'deadlock-victim';
    reason = `Waiting for ${request.item} closes the cycle ${describeCycle(cycle)}, so T${victim} is chosen as the victim and aborts.`;
    if (victim === request.tx) {
      verdict = 'aborted';
    } else if (covers(ctx.locks[request.item], request.tx, request.mode)) {
      verdict = 'granted';
    }
  }

  return withResumed({ verdict, rule, reason }, resumed);
}

/** Conservative 2PL: take every lock the transaction will ever need, in order. */
function prelockTx(ctx: Context, op: Op, schedule: readonly Op[]): Outcome | null {
  ctx.prelocked.add(op.tx);
  const items = [...transactionItems(schedule, op.tx)].sort();
  const taken: string[] = [];

  for (const item of items) {
    const mode: 'S' | 'X' = schedule.some((other) => (
      other.tx === op.tx && other.kind === 'w' && other.item === item
    )) ? 'X' : 'S';
    const label = `${mode}(${item})`;
    if (covers(ctx.locks[item], op.tx, mode)) {
      taken.push(label);
      continue;
    }
    const outcome = requestLock(ctx, { tx: op.tx, item, mode, purpose: 'lock', prelock: true }, op);
    if (outcome.verdict !== 'granted') {
      return { ...outcome, reason: `Conservative 2PL takes every lock before the first operation: ${outcome.reason}` };
    }
    taken.push(label);
  }

  ctx.prelockNote = `After taking ${taken.join(', ')} up front (conservative 2PL),`;
  return null;
}

function timestampAccess(ctx: Context, op: Op, item: string): Outcome {
  const handler = op.kind === 'w' ? ctx.protocol.onWrite : ctx.protocol.onRead;
  if (!handler) {
    applyTimestamp(ctx, op, item);
    return {
      verdict: 'granted',
      rule: op.kind === 'w' ? 'to-write-ok' : 'to-read-ok',
      reason: `T${op.tx} ${op.kind === 'w' ? 'writes' : 'reads'} ${item}.`,
    };
  }

  const decision = handler(op.tx, item, worldOf(ctx));
  switch (decision.action) {
    case 'execute':
      applyTimestamp(ctx, op, item);
      return { verdict: 'granted', rule: decision.rule, reason: decision.reason };
    case 'ignore':
      return { verdict: 'ignored', rule: decision.rule, reason: decision.reason };
    case 'abort': {
      const outcome = abortTx(ctx, op.tx);
      return { ...outcome, rule: decision.rule, reason: decision.reason };
    }
    case 'delay':
      ctx.delayed.push({ op, item, writer: decision.writer });
      return { verdict: 'delayed', rule: decision.rule, reason: decision.reason };
  }
}

function runOp(ctx: Context, op: Op, schedule: readonly Op[]): Outcome {
  // The parser guarantees an item for r/w/S/X/U; '' never reaches the lock table.
  const item = op.item ?? '';
  const state = ctx.txState[op.tx];

  if (op.kind === 'start') {
    if (state === undefined) ctx.txState[op.tx] = 'active';
    return { verdict: 'granted', rule: 'start', reason: `T${op.tx} starts.` };
  }
  if (state === 'committed' || state === 'aborted') {
    return {
      verdict: 'ignored',
      rule: 'tx-finished',
      reason: `T${op.tx} has already ${state === 'committed' ? 'committed' : 'aborted'}, so ${op.raw} is ignored.`,
    };
  }
  if (ctx.pending.has(op.tx)) {
    return {
      verdict: 'waiting',
      rule: 'tx-blocked',
      reason: `T${op.tx} is still queued for a lock, so ${op.raw} cannot run yet.`,
    };
  }
  if (ctx.txState[op.tx] === undefined) ctx.txState[op.tx] = 'active';

  if (ctx.protocol.prelockAll && !ctx.prelocked.has(op.tx)) {
    const blocked = prelockTx(ctx, op, schedule);
    if (blocked) return blocked;
  }
  const note = ctx.prelockNote;
  ctx.prelockNote = null;
  const withNote = (outcome: Outcome): Outcome => (note ? { ...outcome, reason: `${note} ${outcome.reason}` } : outcome);

  switch (op.kind) {
    case 'c': {
      const resumed = endTx(ctx, op.tx, 'committed');
      return withNote(withResumed(
        { verdict: 'granted', rule: 'commit', reason: `T${op.tx} commits, releases its locks and wakes the queue.` },
        [...resumed, ...resumeDelayed(ctx)],
      ));
    }
    case 'a':
      return withNote(abortTx(ctx, op.tx));
    case 'U': {
      if (ctx.protocol.family === 'timestamp') return ignoredLockOp(op);
      const slot = ctx.locks[item];
      if (!slot || !slot.holders.includes(op.tx)) {
        return { verdict: 'ignored', rule: 'unlock', reason: `T${op.tx} does not hold a lock on ${item}, so ${op.raw} does nothing.` };
      }
      if (ctx.protocol.hold !== 'none' && (ctx.protocol.hold === 'all' || slot.mode === 'X')) {
        return {
          verdict: 'ignored',
          rule: ctx.protocol.hold === 'all' ? 'hold-all-locks' : 'hold-x-locks',
          reason: ctx.protocol.hold === 'all'
            ? `Rigorous 2PL holds every lock until commit, so T${op.tx} cannot release ${item}.`
            : `Strict 2PL holds X locks until commit, so T${op.tx} cannot release its exclusive lock on ${item}.`,
        };
      }
      releaseItem(ctx.locks, item, op.tx);
      ctx.txState[op.tx] = 'shrinking';
      return withResumed(
        { verdict: 'granted', rule: 'unlock', reason: `T${op.tx} releases ${item} and enters its shrinking phase.` },
        settle(ctx),
      );
    }
    case 'S':
    case 'X': {
      if (ctx.protocol.family === 'timestamp') return ignoredLockOp(op);
      return withNote(requestLock(ctx, { tx: op.tx, item, mode: op.kind, purpose: 'lock' }, op));
    }
    case 'r':
    case 'w': {
      if (ctx.protocol.family === 'timestamp') return withNote(timestampAccess(ctx, op, item));
      const mode: 'S' | 'X' = op.kind === 'w' ? 'X' : 'S';
      if (covers(ctx.locks[item], op.tx, mode)) {
        applyAccess(ctx, op, item);
        return withNote({
          verdict: 'granted',
          rule: 'compatible',
          reason: `T${op.tx} already holds a covering lock on ${item} and ${op.kind === 'w' ? 'writes' : 'reads'} it.`,
        });
      }
      const acquired = requestLock(ctx, {
        tx: op.tx,
        item,
        mode,
        purpose: op.kind === 'w' ? 'write' : 'read',
      }, op);
      if (acquired.verdict !== 'granted') return withNote(acquired);
      applyAccess(ctx, op, item);
      return withNote(acquired);
    }
    default:
      return { verdict: 'ignored', rule: 'tx-finished', reason: `${op.raw} is not a runnable operation.` };
  }
}

function makeSnapshot(ctx: Context, op: Op, outcome: Outcome): Snapshot {
  const ts: Record<string, ItemTs> = {};
  for (const [item, entry] of Object.entries(ctx.itemTs)) {
    ts[item] = { readTS: entry.readTS, writeTS: entry.writeTS };
  }
  const snapshot: Snapshot = {
    step: op.pos,
    op,
    verdict: outcome.verdict,
    reason: outcome.reason,
    rule: outcome.rule,
    locks: cloneTable(ctx.locks),
    ts,
    waitFor: waitForOf(ctx),
    txState: { ...ctx.txState },
  };
  if (ctx.deadlock) snapshot.deadlock = ctx.deadlock;
  if (outcome.resumed && outcome.resumed.length > 0) snapshot.resumed = outcome.resumed;
  return snapshot;
}

/**
 * Run a schedule under a protocol. One snapshot per operation; the last one
 * also carries the schedule classification.
 */
export function simulate(
  schedule: readonly Op[],
  protocolId: ProtocolId,
  opts: SimulateOptions = {},
): Snapshot[] {
  const protocol = getProtocol(protocolId);
  const ctx = createContext(protocol, resolveTimestamps(schedule, opts.ts), schedule);
  const snapshots: Snapshot[] = [];

  for (const op of schedule) {
    ctx.currentOp = op;
    ctx.deadlock = null;
    snapshots.push(makeSnapshot(ctx, op, runOp(ctx, op, schedule)));
  }
  ctx.currentOp = null;

  const summary = classify(snapshots);
  const last = snapshots[snapshots.length - 1];
  if (last) snapshots[snapshots.length - 1] = { ...last, summary };
  return snapshots;
}
