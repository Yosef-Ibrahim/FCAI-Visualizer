// Pure types for the concurrency-control engine.
//
// Nothing in `engine/` imports React, `Date` or `Math.random`: a schedule plus a
// protocol always produces the same snapshots, which is what makes stepping
// backward and scrubbing free for the UI.

/**
 * Operation kinds.
 *
 * `start` is the transaction-start marker the course slides write as `s1`.
 * A bare `s1` has no data item, so it never collides with the shared lock
 * `S1(x)`, which always carries one.
 */
export type OpKind = 'r' | 'w' | 'S' | 'X' | 'U' | 'c' | 'a' | 'start';

export interface Op {
  /** Transaction number, e.g. 2 for `w2(x)`. */
  tx: number;
  kind: OpKind;
  /** Data item, normalised to lower case. Absent for `c`, `a` and `start`. */
  item?: string;
  /** Index of the operation in the parsed schedule. */
  pos: number;
  /** Source text of the operation, used by the UI chips. */
  raw: string;
}

export type Verdict = 'granted' | 'waiting' | 'aborted' | 'ignored' | 'delayed';

/**
 * Per-transaction state. `growing`/`shrinking` are the two 2PL phases; a
 * protocol that does not enforce phases still reports them so the lane bands
 * stay meaningful.
 */
export type TxState = 'active' | 'growing' | 'shrinking' | 'committed' | 'aborted';

export interface LockSlot {
  mode: 'S' | 'X';
  holders: number[];
  /** FIFO wait queue: `queue[0]` is the next transaction to consider. */
  queue: number[];
}

export interface ItemTs {
  readTS: number;
  writeTS: number;
}

export interface WaitForEdge {
  /** The blocked transaction. */
  from: number;
  /** The transaction holding the lock it waits for. */
  to: number;
  item: string;
}

/** A precedence-graph edge: `from` touched the item before `to` did. */
export interface PrecedenceEdge {
  from: number;
  to: number;
  item: string;
}

/** Identifies the rule that produced a verdict, for tests and tooltips. */
export type RuleId =
  | 'start'
  | 'commit'
  | 'abort'
  | 'unlock'
  | 'tx-finished'
  | 'tx-blocked'
  | 'lock-op-ignored'
  | 'compatible'
  | 'upgrade'
  | 'granted-from-queue'
  | 'queue'
  | 'phase-violation'
  | 'hold-x-locks'
  | 'hold-all-locks'
  | 'conservative-prelock'
  | 'item-order'
  | 'no-wait'
  | 'wait-die-wait'
  | 'wait-die-die'
  | 'wound-wait-wait'
  | 'wound-wait-wound'
  | 'cautious-wait'
  | 'cautious-abort'
  | 'deadlock-victim'
  | 'to-read-ok'
  | 'to-read-abort'
  | 'to-write-ok'
  | 'to-write-abort'
  | 'strict-to-delay'
  | 'strict-to-resume'
  | 'thomas-ignore'
  | 'thomas-abort'
  | 'thomas-ok';

export type ScheduleBadge = 'serializable' | 'recoverable' | 'cascadeless' | 'strict' | 'deadlock';

export interface ScheduleSummary {
  serializable: boolean;
  recoverable: boolean;
  cascadeless: boolean;
  strict: boolean;
  deadlock: boolean;
  /** Why a badge is red, in one sentence per badge. */
  notes: Partial<Record<ScheduleBadge, string>>;
  /** Transactions still blocked when the schedule ran out of operations. */
  blocked: number[];
}

export interface DeadlockInfo {
  /** Cycle members in wait order, e.g. `[1, 3, 2]` for T1 -> T3 -> T2 -> T1. */
  cycle: number[];
  victim: number;
}

export interface Snapshot {
  /** Index of the operation this snapshot belongs to. */
  step: number;
  op: Op;
  verdict: Verdict;
  /** One plain-English sentence for the narration strip. */
  reason: string;
  rule: RuleId;
  locks: Readonly<Record<string, LockSlot>>;
  ts: Readonly<Record<string, ItemTs>>;
  waitFor: readonly WaitForEdge[];
  txState: Readonly<Record<number, TxState>>;
  /** Set on the step where a wait-for cycle was broken. */
  deadlock?: DeadlockInfo | null;
  /** Operations released by this step (waits that were granted, Strict TO). */
  resumed?: readonly Op[];
  /** Item values, filled in by the lost-update replayer only. */
  values?: Readonly<Record<string, number>>;
  /** Set on the last snapshot. */
  summary?: ScheduleSummary;
}

export type ProtocolFamily = 'two-phase' | 'deadlock' | 'timestamp';

export type ProtocolId =
  | 'basic-2pl'
  | 'conservative-2pl'
  | 'strict-2pl'
  | 'rigorous-2pl'
  | 'data-item-ordering'
  | 'wait-die'
  | 'wound-wait'
  | 'no-wait'
  | 'cautious-wait'
  | 'basic-to'
  | 'strict-to'
  | 'thomas-write';

export interface LockRequest {
  tx: number;
  item: string;
  mode: 'S' | 'X';
  /** What the lock is for, so the protocol can word its reason. */
  purpose: 'read' | 'write' | 'lock';
  /** Set for the up-front acquisitions conservative 2PL performs. */
  prelock?: boolean;
}

/** Read-only view of the simulation that a protocol policy may inspect. */
export interface World {
  readonly ts: Readonly<Record<number, number>>;
  readonly txState: Readonly<Record<number, TxState>>;
  readonly locks: Readonly<Record<string, LockSlot>>;
  /** Transactions currently waiting, with what they wait for. */
  readonly pending: ReadonlyMap<number, { item: string; mode: 'S' | 'X' }>;
  readonly writesDone: Readonly<Record<number, number>>;
  readonly lastWriter: Readonly<Record<string, number>>;
  readonly itemTs: Readonly<Record<string, ItemTs>>;
}

export type LockDecision =
  | { action: 'grant'; rule: RuleId; reason: string }
  | { action: 'queue'; rule: RuleId; reason: string }
  | { action: 'abort'; rule: RuleId; reason: string }
  /** Preemptive: the listed holders are rolled back and the requester wins. */
  | { action: 'wound'; victims: readonly number[]; rule: RuleId; reason: string }
  /** Dropped on purpose: a 2PL phase violation, flagged but not fatal. */
  | { action: 'ignore'; rule: RuleId; reason: string };

/**
 * Timestamp protocols answer read/write requests; the runner applies the
 * bookkeeping (readTS/writeTS updates) so every TO variant stays tiny.
 */
export type AccessDecision =
  | { action: 'execute'; rule: RuleId; reason: string }
  | { action: 'abort'; rule: RuleId; reason: string }
  | { action: 'delay'; rule: RuleId; reason: string; writer: number }
  | { action: 'ignore'; rule: RuleId; reason: string };

export interface Protocol {
  readonly id: ProtocolId;
  readonly family: ProtocolFamily;
  readonly label: string;
  /** Synthesise S/X locks from `r`/`w` operations. */
  readonly autoLock: boolean;
  /**
   * Which locks must survive until commit/abort:
   * `none`  - `U` releases anything (basic, conservative, deadlock protocols)
   * `exclusive` - X locks are held, S locks may go early (strict 2PL)
   * `all`   - nothing is released early (rigorous 2PL)
   */
  readonly hold: 'none' | 'exclusive' | 'all';
  readonly detectDeadlock: boolean;
  /** Conservative 2PL: take every lock, in item order, before the first op. */
  readonly prelockAll?: boolean;
  onLock(request: LockRequest, world: World): LockDecision;
  onRead?(tx: number, item: string, world: World): AccessDecision;
  onWrite?(tx: number, item: string, world: World): AccessDecision;
}
