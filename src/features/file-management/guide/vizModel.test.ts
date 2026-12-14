// @ts-check

import { describe, it, expect } from 'vitest';
import { formatTombstone } from '../engine/encoding';
import {
  BINDING_OFFSET_AFTER,
  BINDING_OFFSET_BEFORE,
  BINDING_PK,
  FORCED_SLIT,
  REMAINDER_RECORD_BYTES,
  REMAINDER_SLOT_BYTES,
  bindingScenario,
  remainderScenario,
} from './vizModel';

const total = (cells: { size: number }[]) => cells.reduce((sum, cell) => sum + cell.size, 0);

describe('remainderScenario', () => {
  it('externalises a 14-byte slit whose tombstone only needs 7 bytes', () => {
    const scenario = remainderScenario('external');
    expect(scenario.remainder).toBe(REMAINDER_SLOT_BYTES - REMAINDER_RECORD_BYTES);
    expect(scenario.tombstone).toBe(formatTombstone(-1, scenario.remainder));
    expect(scenario.minHeader).toBe(scenario.tombstone.length);
    expect(scenario.externalAllowed).toBe(true);
    expect(scenario.split).toBe(true);
    expect(scenario.stripAfter.map((cell) => cell.id)).toEqual(['record', 'hole']);
    expect(scenario.stripAfter.map((cell) => cell.kind)).toEqual(['data', 'star']);
  });

  it('grows the AVAIL chain by exactly one hole node on the external policy', () => {
    const external = remainderScenario('external');
    const internal = remainderScenario('internal');
    expect(external.graph.nodes).toHaveLength(internal.graph.nodes.length + 1);
    expect(external.graph.edges).toHaveLength(internal.graph.edges.length + 1);

    const hole = external.graph.nodes.find((node) => node.id === 'hole');
    expect(hole?.code).toBe(formatTombstone(-1, external.remainder));
    expect(internal.graph.nodes.some((node) => node.id === 'hole')).toBe(false);
  });

  it('keeps the slit inside the slot on the internal policy', () => {
    const scenario = remainderScenario('internal');
    expect(scenario.split).toBe(false);
    expect(scenario.externalAllowed).toBe(true);
    expect(scenario.stripAfter.map((cell) => cell.id)).toEqual(['record', 'pad']);
    expect(scenario.noteKey).toBe('guide.viz.remainder.internalNote');
    expect(total(scenario.stripAfter)).toBe(REMAINDER_SLOT_BYTES);
  });

  it('never loses a byte across the split', () => {
    expect(total(remainderScenario('external').stripBefore)).toBe(REMAINDER_SLOT_BYTES);
    expect(total(remainderScenario('external').stripAfter)).toBe(REMAINDER_SLOT_BYTES);
    expect(total(remainderScenario('internal').stripAfter)).toBe(REMAINDER_SLOT_BYTES);
  });

  it('proves a slit shorter than its tombstone can never be external', () => {
    expect(FORCED_SLIT.externalAllowed).toBe(false);
    expect(FORCED_SLIT.tombstone).toBe(formatTombstone(FORCED_SLIT.prevHead, FORCED_SLIT.remainder));
    expect(FORCED_SLIT.minHeader).toBe(FORCED_SLIT.tombstone.length);
    expect(FORCED_SLIT.minHeader).toBeGreaterThan(FORCED_SLIT.remainder);
  });
});

describe('bindingScenario', () => {
  it('stores the PK under late binding and rewrites only the index row', () => {
    const scenario = bindingScenario('late');
    expect(scenario.labelRef).toBe(BINDING_PK);
    expect(scenario.hops).toBe(2);
    expect(scenario.rewriteTargets).toEqual(['index']);
    expect(scenario.graph.nodes.some((node) => node.id === 'stale')).toBe(false);
    expect(scenario.graph.edges.some((edge) => edge.id === 'rewrite')).toBe(true);
    expect(scenario.noteKey).toBe('guide.viz.binding.lateNote');
  });

  it('stores the offset under early binding and rewrites every label node', () => {
    const scenario = bindingScenario('early');
    expect(scenario.labelRef).toBe(`@${BINDING_OFFSET_BEFORE}`);
    expect(scenario.hops).toBe(1);
    expect(scenario.rewriteTargets).toEqual(['label-a', 'label-b']);

    const labels = scenario.graph.nodes.filter((node) => node.labelKey === 'guide.viz.binding.labelList');
    expect(labels).toHaveLength(2);
    expect(labels.every((node) => node.code === `@${BINDING_OFFSET_BEFORE}`)).toBe(true);
  });

  it('shows the moved slot and the stale reference it leaves behind', () => {
    const scenario = bindingScenario('early');
    const slot = scenario.graph.nodes.find((node) => node.id === 'slot');
    const stale = scenario.graph.nodes.find((node) => node.id === 'stale');
    expect(slot?.code).toBe(`@${BINDING_OFFSET_AFTER}`);
    expect(stale?.code).toBe(`@${BINDING_OFFSET_BEFORE}`);
    expect(stale?.ghost).toBe(true);
    expect(stale?.tone).toBe('danger');
  });

  it('falls back to late binding for an unknown mode', () => {
    expect(bindingScenario('nonsense').mode).toBe('late');
  });
});
