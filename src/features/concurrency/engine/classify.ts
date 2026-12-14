// Schedule classification, computed from the executed snapshots:
// conflict-serializable, recoverable, cascadeless, strict, deadlock.
//
// Only committed transactions are projected into the precedence graph: an
// aborted transaction is rolled back, so its operations do not count.

import type { PrecedenceEdge, ScheduleBadge, ScheduleSummary, Snapshot } from './types';

interface Event {
  order: number;
  tx: number;
  kind: 'r' | 'w' | 'c' | 'a';
  item?: string;
}

function collect(snapshots: readonly Snapshot[]): Event[] {
  const events: Event[] = [];
  let order = 0;
  const pushAccess = (op: { tx: number; kind: string; item?: string }): void => {
    if (op.kind !== 'r' && op.kind !== 'w') return;
    events.push({ order: order++, tx: op.tx, kind: op.kind, item: op.item });
  };

  for (const snapshot of snapshots) {
    const { op, verdict } = snapshot;
    if ((op.kind === 'c' || op.kind === 'a') && verdict === 'granted') {
      events.push({ order: order++, tx: op.tx, kind: op.kind });
    } else if (verdict === 'granted') {
      pushAccess(op);
    }
    for (const resumed of snapshot.resumed ?? []) pushAccess(resumed);
  }
  return events;
}

function addEdge(edges: Map<number, Set<number>>, from: number, to: number): void {
  const targets = edges.get(from) ?? new Set<number>();
  targets.add(to);
  edges.set(from, targets);
}

function findGraphCycle(edges: Map<number, Set<number>>): number[] | null {
  const grey = new Set<number>();
  const black = new Set<number>();
  const stack: number[] = [];

  const visit = (node: number): number[] | null => {
    grey.add(node);
    stack.push(node);
    for (const next of edges.get(node) ?? []) {
      if (grey.has(next)) return stack.slice(stack.indexOf(next));
      if (!black.has(next)) {
        const found = visit(next);
        if (found) return found;
      }
    }
    stack.pop();
    grey.delete(node);
    black.add(node);
    return null;
  };

  for (const node of [...edges.keys()].sort((left, right) => left - right)) {
    if (black.has(node)) continue;
    const found = visit(node);
    if (found) return found;
  }
  return null;
}

const txPath = (cycle: readonly number[]): string => [...cycle, cycle[0]].map((tx) => `T${tx}`).join(' -> ');

/**
 * The conflict edges between committed transactions, labelled with the item.
 * Shared with the precedence-graph panel so the drawing and the badge can
 * never disagree.
 */
export function precedenceEdges(snapshots: readonly Snapshot[]): PrecedenceEdge[] {
  const events = collect(snapshots);
  const committed = new Set<number>();
  for (const event of events) {
    if (event.kind === 'c') committed.add(event.tx);
  }

  const history = new Map<string, Array<{ tx: number; kind: 'r' | 'w' }>>();
  const seen = new Set<string>();
  const edges: PrecedenceEdge[] = [];

  for (const event of events) {
    if (event.kind === 'c' || event.kind === 'a' || !event.item) continue;
    if (!committed.has(event.tx)) continue;
    const prior = history.get(event.item) ?? [];
    for (const other of prior) {
      if (other.tx === event.tx) continue;
      if (other.kind !== 'w' && event.kind !== 'w') continue;
      const key = `${other.tx}>${event.tx}>${event.item}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ from: other.tx, to: event.tx, item: event.item });
    }
    prior.push({ tx: event.tx, kind: event.kind });
    history.set(event.item, prior);
  }

  return edges.sort((left, right) => (
    left.from - right.from || left.to - right.to || left.item.localeCompare(right.item)
  ));
}

/** Classify the schedule the snapshots describe. */
export function classify(snapshots: readonly Snapshot[]): ScheduleSummary {
  const events = collect(snapshots);
  const commitOrder = new Map<number, number>();
  for (const event of events) {
    if (event.kind === 'c') commitOrder.set(event.tx, event.order);
  }
  const notes: Partial<Record<ScheduleBadge, string>> = {};

  // ── conflict-serializable: acyclic precedence graph ──────────────────────
  const edges = new Map<number, Set<number>>();
  for (const edge of precedenceEdges(snapshots)) addEdge(edges, edge.from, edge.to);
  const cycle = findGraphCycle(edges);
  if (cycle) {
    notes.serializable = `Conflicting accesses form the cycle ${txPath(cycle)} in the precedence graph.`;
  }

  // ── recoverable / cascadeless / strict ───────────────────────────────────
  const lastWriter = new Map<string, { tx: number; order: number }>();
  let recoverable = true;
  let cascadeless = true;
  let strict = true;

  for (const event of events) {
    if (event.kind === 'c') continue;
    if (!event.item) {
      // Abort: the transaction's writes disappear from the database.
      if (event.kind === 'a') {
        for (const [item, writer] of lastWriter) {
          if (writer.tx === event.tx) lastWriter.delete(item);
        }
      }
      continue;
    }

    const writer = lastWriter.get(event.item);
    if (event.kind === 'w') {
      const writerCommit = writer ? commitOrder.get(writer.tx) : undefined;
      if (writer && writer.tx !== event.tx && (writerCommit === undefined || writerCommit > event.order)) {
        strict = false;
        notes.strict ??= `T${event.tx} overwrote ${event.item} while T${writer.tx} had not committed yet (dirty write).`;
      }
      lastWriter.set(event.item, { tx: event.tx, order: event.order });
      continue;
    }

    if (!writer || writer.tx === event.tx) continue;
    const writerCommit = commitOrder.get(writer.tx);
    if (writerCommit === undefined || writerCommit > event.order) {
      // Either the writer never commits, or it commits only after this read:
      // both are reads of data that was still uncommitted.
      cascadeless = false;
      strict = false;
      notes.cascadeless ??= `T${event.tx} read ${event.item} before T${writer.tx} committed (dirty read).`;
      notes.strict ??= `T${event.tx} read ${event.item} while T${writer.tx} had not committed yet.`;
      if (writerCommit === undefined) continue;
    }
    const readerCommit = commitOrder.get(event.tx);
    if (readerCommit !== undefined && readerCommit < writerCommit) {
      recoverable = false;
      notes.recoverable ??= `T${event.tx} read ${event.item} from T${writer.tx} but committed before it.`;
    }
  }

  // ── deadlock + still-blocked transactions ────────────────────────────────
  const deadlockSnapshot = snapshots.find((snapshot) => snapshot.deadlock);
  const deadlock = Boolean(deadlockSnapshot);
  if (deadlockSnapshot?.deadlock) {
    notes.deadlock = `A wait-for cycle was broken by aborting T${deadlockSnapshot.deadlock.victim}.`;
  }

  const last = snapshots[snapshots.length - 1];
  const queued = last ? Object.values(last.locks).flatMap((slot) => slot.queue) : [];

  // Strict TO delays instead of queueing, so a delayed access that no later step
  // resumed leaves its transaction active and unfinished too.
  const resumedAt = new Set<number>();
  for (const snapshot of snapshots) {
    for (const op of snapshot.resumed ?? []) resumedAt.add(op.pos);
  }
  const delayed = snapshots
    .filter((snapshot) => snapshot.verdict === 'delayed' && !resumedAt.has(snapshot.op.pos))
    .map((snapshot) => snapshot.op.tx);

  const blocked = [...new Set([...queued, ...delayed])].sort((left, right) => left - right);

  return {
    serializable: cycle === null,
    recoverable,
    cascadeless,
    strict,
    deadlock,
    notes,
    blocked,
  };
}
