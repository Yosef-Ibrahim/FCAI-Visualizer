// @ts-check

import { describe, it, expect } from 'vitest';
import { createInitialFileState } from '../engine/presets';
import { buildRelocationDemo, buildSplitDemo } from './demos';
import { detectLabelRewrites, detectSplit } from './stepDiff';
import type { SnapshotLike } from './stepDiff';

/** Replay a demo trace step by step and return the first split it produces. */
function firstSplit(base: SnapshotLike, steps: SnapshotLike[]) {
  let prev = base;
  for (const state of steps) {
    const split = detectSplit(prev, state);
    if (split) return split;
    prev = state;
  }
  return null;
}

describe('buildSplitDemo', () => {
  it('produces a trace that visibly splits a hole under the external policy', () => {
    const outcome = buildSplitDemo(createInitialFileState());
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;

    expect(outcome.steps.length).toBeGreaterThan(1);
    const split = firstSplit(createInitialFileState(), outcome.steps);
    expect(split?.policy).toBe('external');
    expect(split?.remainderBytes).toBeGreaterThan(0);
  });

  it('produces a padded slit under the internal policy', () => {
    const outcome = buildSplitDemo(createInitialFileState({ remainderPolicy: 'internal' }));
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;

    const split = firstSplit(createInitialFileState({ remainderPolicy: 'internal' }), outcome.steps);
    expect(split?.policy).toBe('internal');
    expect(split?.remainderBytes).toBeGreaterThan(0);
  });

  it('refuses to pretend when fixed widths leave no slit', () => {
    const outcome = buildSplitDemo(createInitialFileState({ fieldMode: 'fixed' }));
    expect(outcome.ok).toBe(false);
    if (outcome.ok) return;
    expect(outcome.noticeKey).toBe('fileManagement:demo.needsVariableFields');
  });
});

describe('buildRelocationDemo', () => {
  it('moves the record and rewrites nothing under late binding', () => {
    const base = createInitialFileState({ binding: 'late' });
    const outcome = buildRelocationDemo(base);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;

    const before = base.slots.find((slot) => !slot.deleted && slot.pk === outcome.selectPk);
    const after = outcome.state.slots.find((slot) => !slot.deleted && slot.pk === outcome.selectPk);
    expect(after?.offset).not.toBe(before?.offset);
    expect(detectLabelRewrites(base, outcome.state)).toEqual([]);
  });

  it('rewrites the stored reference under early binding', () => {
    const base = createInitialFileState({ binding: 'early' });
    const outcome = buildRelocationDemo(base);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;

    const rewrites = detectLabelRewrites(base, outcome.state);
    expect(rewrites.length).toBeGreaterThan(0);
    expect(rewrites[0].pk).toBe(outcome.selectPk);
    expect(rewrites[0].fromRef).not.toBe(rewrites[0].toRef);
  });

  it('refuses to pretend when fixed widths cannot grow', () => {
    const outcome = buildRelocationDemo(createInitialFileState({ fieldMode: 'fixed' }));
    expect(outcome.ok).toBe(false);
    if (outcome.ok) return;
    expect(outcome.noticeKey).toBe('fileManagement:demo.needsVariableFields');
  });
});
