// ── Control hazards and branch prediction (§4.8, Figures 4.61–4.63) ─────────
// Two pieces of the section: how many cycles a taken branch costs depending on
// the stage that resolves it, and the 1-bit / 2-bit prediction buffers run on
// the book's loop branch (taken nine times, then not taken once).

import type { Stage } from './pipeline';

export type BranchResolution = 'mem' | 'id';

export interface BranchScheme {
  id: BranchResolution;
  /** Clock cycles lost when the branch is taken. */
  penalty: number;
  /** Stages of the instructions fetched behind the branch that are flushed. */
  flushed: readonly Stage[];
}

export const BRANCH_SCHEMES: readonly BranchScheme[] = [
  { id: 'mem', penalty: 3, flushed: ['IF', 'ID', 'EX'] },
  { id: 'id', penalty: 1, flushed: ['IF'] },
];

export type BranchOutcome = 'taken' | 'notTaken';
export type PredictorMode = 1 | 2;

/** The book's loop branch: taken nine times in a row, then not taken once. */
export const LOOP_OUTCOMES: readonly BranchOutcome[] = [
  ...Array.from({ length: 9 }, () => 'taken' as const),
  'notTaken',
];

/**
 * Steady-state starting states before one pass of the loop. After a loop exit
 * the 1-bit predictor has flipped to "not taken"; the 2-bit predictor steps
 * back one state and still sits in weakly taken (10).
 */
export const PREDICTOR_INITIAL: Record<PredictorMode, string> = { 1: '0', 2: '10' };

export interface PredictorStep {
  outcome: BranchOutcome;
  predicted: BranchOutcome;
  hit: boolean;
  stateBefore: string;
  stateAfter: string;
  hits: number;
  total: number;
  accuracy: number;
}

export interface PredictorTrace {
  mode: PredictorMode;
  steps: PredictorStep[];
  hits: number;
  total: number;
  accuracy: number;
}

/**
 * Run one outcome sequence through the 1-bit or 2-bit predictor.
 * 1-bit states are '0' (not taken) and '1' (taken).
 * 2-bit states are the saturating counter 00, 01, 10, 11; 10 and 11 predict taken.
 */
export function predictorTrace(
  mode: PredictorMode,
  outcomes: readonly BranchOutcome[] = LOOP_OUTCOMES,
  initial: string = PREDICTOR_INITIAL[mode],
): PredictorTrace {
  let state = initial;
  let hits = 0;
  const steps = outcomes.map((outcome, position) => {
    const predicted: BranchOutcome = mode === 1
      ? (state === '1' ? 'taken' : 'notTaken')
      : ((parseInt(state, 2) >= 2) ? 'taken' : 'notTaken');
    const stateBefore = state;
    if (mode === 1) {
      state = outcome === 'taken' ? '1' : '0';
    } else {
      const value = parseInt(state, 2);
      const next = outcome === 'taken' ? Math.min(3, value + 1) : Math.max(0, value - 1);
      state = next.toString(2).padStart(2, '0');
    }
    const hit = predicted === outcome;
    if (hit) hits += 1;
    const total = position + 1;
    return {
      outcome,
      predicted,
      hit,
      stateBefore,
      stateAfter: state,
      hits,
      total,
      accuracy: hits / total,
    };
  });
  const total = steps.length;
  return { mode, steps, hits, total, accuracy: total ? hits / total : 0 };
}

export interface PredictionRow {
  /** 1-based outcome number. */
  index: number;
  outcome: BranchOutcome;
  oneBit: PredictorStep;
  twoBit: PredictorStep;
}

/** Both predictors walking the same outcomes, one row per outcome. */
export function predictionRows(outcomes: readonly BranchOutcome[] = LOOP_OUTCOMES): PredictionRow[] {
  const oneBit = predictorTrace(1, outcomes);
  const twoBit = predictorTrace(2, outcomes);
  return outcomes.map((outcome, offset) => ({
    index: offset + 1,
    outcome,
    oneBit: oneBit.steps[offset],
    twoBit: twoBit.steps[offset],
  }));
}

/** Final score for each predictor, used by the summary cards. */
export function predictionSummary(
  outcomes: readonly BranchOutcome[] = LOOP_OUTCOMES,
): { oneBit: PredictorTrace; twoBit: PredictorTrace } {
  return { oneBit: predictorTrace(1, outcomes), twoBit: predictorTrace(2, outcomes) };
}
