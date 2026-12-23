import { describe, expect, it } from 'vitest';
import {
  BRANCH_SCHEMES,
  LOOP_OUTCOMES,
  PREDICTOR_INITIAL,
  predictionRows,
  predictionSummary,
  predictorTrace,
} from './controlHazards';

describe('branch penalty schemes', () => {
  it('flushes three stages when the branch resolves in MEM and one in ID', () => {
    const mem = BRANCH_SCHEMES.find((scheme) => scheme.id === 'mem');
    const id = BRANCH_SCHEMES.find((scheme) => scheme.id === 'id');
    expect(mem).toMatchObject({ penalty: 3, flushed: ['IF', 'ID', 'EX'] });
    expect(id).toMatchObject({ penalty: 1, flushed: ['IF'] });
  });
});

describe('the book’s loop branch', () => {
  it('is taken nine times and then not taken once', () => {
    expect(LOOP_OUTCOMES).toHaveLength(10);
    expect(LOOP_OUTCOMES.filter((outcome) => outcome === 'taken')).toHaveLength(9);
    expect(LOOP_OUTCOMES.at(-1)).toBe('notTaken');
  });
});

describe('1-bit predictor', () => {
  const trace = predictorTrace(1);

  it('gets eight of ten outcomes right on the loop', () => {
    expect(PREDICTOR_INITIAL[1]).toBe('0');
    expect(trace.hits).toBe(8);
    expect(trace.total).toBe(10);
    expect(trace.accuracy).toBeCloseTo(0.8, 5);
  });

  it('misses on entering and leaving the loop', () => {
    expect(trace.steps[0]).toMatchObject({
      outcome: 'taken', predicted: 'notTaken', hit: false, stateBefore: '0', stateAfter: '1',
    });
    expect(trace.steps[1]).toMatchObject({ outcome: 'taken', predicted: 'taken', hit: true });
    expect(trace.steps[9]).toMatchObject({
      outcome: 'notTaken', predicted: 'taken', hit: false, stateBefore: '1', stateAfter: '0',
    });
  });
});

describe('2-bit predictor', () => {
  const trace = predictorTrace(2);

  it('gets nine of ten outcomes right on the loop', () => {
    expect(PREDICTOR_INITIAL[2]).toBe('10');
    expect(trace.hits).toBe(9);
    expect(trace.total).toBe(10);
    expect(trace.accuracy).toBeCloseTo(0.9, 5);
  });

  it('stays in strongly taken while the loop runs and steps back on exit', () => {
    expect(trace.steps[0]).toMatchObject({
      outcome: 'taken', predicted: 'taken', hit: true, stateBefore: '10', stateAfter: '11',
    });
    expect(trace.steps[8]).toMatchObject({
      outcome: 'taken', predicted: 'taken', hit: true, stateBefore: '11', stateAfter: '11',
    });
    expect(trace.steps[9]).toMatchObject({
      outcome: 'notTaken', predicted: 'taken', hit: false, stateBefore: '11', stateAfter: '10',
    });
  });

  it('changes its prediction only after two misses', () => {
    const misses = predictorTrace(2, ['notTaken', 'notTaken', 'notTaken'], '11');
    expect(misses.steps.map((step) => step.predicted)).toEqual(['taken', 'taken', 'notTaken']);
    expect(misses.steps.map((step) => step.stateAfter)).toEqual(['10', '01', '00']);
    expect(misses.steps.map((step) => step.hit)).toEqual([false, false, true]);
  });
});

describe('prediction rows', () => {
  it('pairs both predictors on every outcome', () => {
    const rows = predictionRows();
    expect(rows).toHaveLength(10);
    expect(rows[0]).toMatchObject({ index: 1, outcome: 'taken' });
    expect(rows[0].oneBit.hit).toBe(false);
    expect(rows[0].twoBit.hit).toBe(true);
    expect(rows[9]).toMatchObject({ index: 10, outcome: 'notTaken' });
    expect(rows[9].oneBit.hit).toBe(false);
    expect(rows[9].twoBit.hit).toBe(false);
  });

  it('summarises final accuracies for the summary cards', () => {
    const summary = predictionSummary();
    expect(summary.oneBit.hits).toBe(8);
    expect(summary.twoBit.hits).toBe(9);
  });
});
