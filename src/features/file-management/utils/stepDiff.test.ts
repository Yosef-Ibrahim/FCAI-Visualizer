// @ts-check

import { describe, it, expect } from 'vitest';
import { formatTombstone } from '../engine/encoding';
import { createInitialFileState } from '../engine/presets';
import { deleteRecord, insertRecord, updateRecord } from '../engine/unifiedFileEngine';
import { detectLabelRewrites, detectSplit } from './stepDiff';

describe('detectSplit', () => {
  it('reports the external hole a reuse leaves behind, with its tombstone cost', () => {
    const base = createInitialFileState();
    const removed = deleteRecord(base, 2);
    const reused = insertRecord(removed.state, { pk: 'ZZ1', composer: 'MOZART', title: 'Solo' });

    const lastDelete = removed.steps[removed.steps.length - 1];
    const split = detectSplit(lastDelete, reused.state);

    expect(split).not.toBeNull();
    expect(split?.policy).toBe('external');
    expect(split?.forced).toBe(false);
    expect(split?.remainderBytes).toBeGreaterThan(0);
    expect(split?.recordBytes).toBeGreaterThan(0);
    expect(split?.fromBytes).toBe((split?.recordBytes ?? 0) + (split?.remainderBytes ?? 0));
  });

  it('reports the padded slit when the policy keeps the remainder internal', () => {
    const base = createInitialFileState({ remainderPolicy: 'internal' });
    const removed = deleteRecord(base, 2);
    const reused = insertRecord(removed.state, { pk: 'ZZ2', composer: 'MOZART', title: 'Solo' });

    const lastDelete = removed.steps[removed.steps.length - 1];
    const split = detectSplit(lastDelete, reused.state);

    expect(split?.policy).toBe('internal');
    expect(split?.remainderBytes).toBeGreaterThan(0);
    expect(split?.recordBytes).toBe((split?.fromBytes ?? 0) - (split?.remainderBytes ?? 0));
    expect(formatTombstone(reused.state.availHeader, Math.max(split?.remainderBytes ?? 1, 1))).toContain('|');
  });

  it('never reports a split for an append at end of file', () => {
    const base = createInitialFileState();
    const appended = insertRecord(base, { pk: 'ZZ3', composer: 'MOZART', title: 'Solo' });
    expect(detectSplit(base, appended.state)).toBeNull();
  });

  it('tolerates a missing snapshot', () => {
    expect(detectSplit(null, createInitialFileState())).toBeNull();
    expect(detectSplit(createInitialFileState(), undefined)).toBeNull();
  });
});

describe('detectLabelRewrites', () => {
  it('finds no edits when a relocated record is late-bound', () => {
    const base = createInitialFileState({ binding: 'late' });
    const moved = updateRecord(base, 2, { composer: 'COREA', title: 'Touchstone — relocated' });
    expect(detectLabelRewrites(base, moved.state)).toEqual([]);
  });

  it('reports the rewritten reference when a relocated record is early-bound', () => {
    const base = createInitialFileState({ binding: 'early' });
    const moved = updateRecord(base, 2, { composer: 'COREA', title: 'Touchstone — relocated' });
    const rewrites = detectLabelRewrites(base, moved.state);

    // Only the node that owns the moved bytes changes; every other ref is stable.
    expect(rewrites).toHaveLength(1);
    const [rewrite] = rewrites;
    const newOffset = moved.state.slots.find((slot) => !slot.deleted && slot.pk === rewrite.pk)?.offset;
    expect(rewrite.fromRef).toBe(base.labelList.find((node) => node.idx === rewrite.idx)?.ref);
    expect(rewrite.fromRef.startsWith('@')).toBe(true);
    expect(rewrite.toRef).toBe(`@${newOffset}`);
    expect(rewrite.fromRef).not.toBe(rewrite.toRef);
  });

  it('stays quiet while a hole is merely reused', () => {
    const base = createInitialFileState({ binding: 'early' });
    const removed = deleteRecord(base, 2);
    const reused = insertRecord(removed.state, { pk: 'ZZ5', composer: 'MOZART', title: 'Solo' });
    expect(detectLabelRewrites(removed.state, reused.state)).toEqual([]);
  });

  it('ignores the mass rewrite caused by switching the binding mode', () => {
    const base = createInitialFileState({ binding: 'late' });
    const switched = { ...base, binding: 'early', labelList: base.labelList.map((node) => ({ ...node, ref: `@${node.offset}` })) };
    expect(detectLabelRewrites(base, switched)).toEqual([]);
  });
});
