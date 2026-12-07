// @ts-check

// Process editor helpers: strict integer parsing, pid assignment, the string
// draft model the inputs edit, and validation that produces i18n keys instead
// of translated strings (the UI owns translation).

import { MAX_PROCESSES } from '../engine/simulationCore';
import type {
  NormalizedSchedulingInput,
  ProcessInput,
  SchedulingInput,
} from '../engine/simulationCore';

export { MAX_PROCESSES };

/** Process counts offered by the workload selector. */
export const PROCESS_COUNTS: readonly number[] = Object.freeze([3, 4, 5, 6, 7]);

export interface DraftRow {
  pid: string;
  arrival: string;
  burst: string;
  priority: string;
  queue: number;
}

export interface Draft {
  rows: DraftRow[];
  quantum: string;
  preemptive: boolean;
  mlfqQ0: string;
  mlfqQ1: string;
}

export interface InputError {
  key: string;
  params?: Record<string, unknown>;
}

export type DraftValidationResult =
  | { ok: true; input: NormalizedSchedulingInput }
  | { ok: false; error: InputError };

/**
 * Parses an integer input value, rejecting blanks and fractions.
 */
export function parseStrictInt(raw: unknown): number | null {
  const trimmed = String(raw ?? '').trim();
  if (trimmed === '') return null;
  const num = Number(trimmed);
  if (!Number.isFinite(num) || !Number.isInteger(num)) return null;
  return num;
}

/**
 * Next free `P<n>` label for the editor.
 */
export function nextPid(rows: ReadonlyArray<{ pid: string }>): string {
  let maxNum = 0;
  for (const row of rows) {
    const match = String(row.pid || '').match(/\d+/);
    if (match) {
      const n = Number(match[0]);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }
  return `P${maxNum + 1}`;
}

/**
 * Projects a scheduling input into the string draft the editor edits.
 */
export function inputToDraft(input: SchedulingInput): Draft {
  return {
    rows: (input.processes || []).map((p) => ({
      pid: p.pid,
      arrival: String(p.arrival ?? 0),
      burst: String(p.burst ?? 1),
      priority: String(p.priority ?? 1),
      queue: p.queue === 1 ? 1 : 0,
    })),
    quantum: String(input.quantum ?? 4),
    preemptive: Boolean(input.preemptive),
    mlfqQ0: String(input.mlfqQuanta?.[0] ?? 8),
    mlfqQ1: String(input.mlfqQuanta?.[1] ?? 16),
  };
}

/**
 * Validates a draft for one algorithm and returns the engine input.
 */
export function validateDraft(draft: Draft, algoId: string): DraftValidationResult {
  const rows = draft.rows ?? [];
  if (rows.length < 1) return { ok: false, error: { key: 'errors.minProcesses' } };
  if (rows.length > MAX_PROCESSES) return { ok: false, error: { key: 'errors.maxProcesses' } };

  const processes: ProcessInput[] = [];
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    const pid = (row.pid || `P${i + 1}`).trim() || `P${i + 1}`;

    const arrival = parseStrictInt(row.arrival);
    if (arrival === null || arrival < 0) {
      return { ok: false, error: { key: 'errors.invalidArrival', params: { pid } } };
    }

    const burst = parseStrictInt(row.burst);
    if (burst === null || burst < 1 || burst > 100) {
      return { ok: false, error: { key: 'errors.invalidBurst', params: { pid } } };
    }

    const priority = algoId === 'priority'
      ? parseStrictInt(row.priority)
      : (parseStrictInt(row.priority) ?? 1);
    if (priority === null || priority < 1) {
      return { ok: false, error: { key: 'errors.invalidPriority', params: { pid } } };
    }

    processes.push({ pid, arrival, burst, priority, queue: row.queue === 1 ? 1 : 0 });
  }

  return {
    ok: true,
    input: {
      processes,
      quantum: parseStrictInt(draft.quantum) ?? 4,
      preemptive: algoId === 'priority' ? Boolean(draft.preemptive) : false,
      mlfqQuanta: [
        parseStrictInt(draft.mlfqQ0) ?? 8,
        parseStrictInt(draft.mlfqQ1) ?? 16,
      ],
    },
  };
}

/**
 * Validates just the numeric option (quantum / MLFQ quanta) for an algorithm.
 */
export function validateOptions(draft: Draft, algoId: string): InputError | null {
  if (algoId === 'round-robin' || algoId === 'mlq') {
    const q = parseStrictInt(draft.quantum);
    if (q === null || q < 1 || q > 30) return { key: 'errors.invalidQuantum' };
  }
  if (algoId === 'mlfq') {
    const q0 = parseStrictInt(draft.mlfqQ0);
    const q1 = parseStrictInt(draft.mlfqQ1);
    if (q0 === null || q1 === null || q0 < 1 || q0 > 30 || q1 < 1 || q1 > 30) {
      return { key: 'errors.invalidMlfqQuanta' };
    }
  }
  return null;
}
