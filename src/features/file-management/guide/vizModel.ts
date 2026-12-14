// @ts-check

/**
 * Teaching model for the two guide explainers.
 *
 * The numbers are fixed (a 44-byte slot, a 30-byte record) so the diagram is
 * legible no matter what the workbench currently holds, but every byte string
 * is produced by the engine helpers, so a change to the tombstone format
 * reaches the diagram instead of drifting from it.
 *
 * Pure data only: no React, no i18n. Nodes carry i18n keys for their captions
 * and plain byte strings for their code, so the view translates the text and
 * the tests assert on code and geometry.
 */

import { formatTombstone, minTombstoneLength } from '../engine/encoding';

export type VizTone = 'accent' | 'muted' | 'plain' | 'danger';
export type VizSide = 'top' | 'right' | 'bottom' | 'left';

export interface VizNode {
  id: string;
  x: number;
  y: number;
  tone: VizTone;
  /** i18n key (relative to `fileManagement`) for the node caption. */
  labelKey: string;
  /** Byte-level text shown under the caption; never translated. */
  code?: string;
  /** Dashed chrome marks a "what if" box rather than a real structure. */
  ghost?: boolean;
}

export interface VizEdge {
  id: string;
  from: string;
  to: string;
  fromSide: VizSide;
  toSide: VizSide;
  tone: VizTone;
  /** i18n key for the edge caption, when the arrow needs one. */
  labelKey?: string;
  dashed?: boolean;
}

export interface VizGraph {
  nodes: VizNode[];
  edges: VizEdge[];
}

export interface VizStripCell {
  /** Also the i18n key suffix: `guide.viz.remainder.<id>`. */
  id: 'slot' | 'record' | 'hole' | 'pad';
  /** Byte-cell skin from `fmxBcellClass`. */
  kind: 'data' | 'star' | 'pad';
  size: number;
}

export interface RemainderScenario {
  policy: string;
  slotBytes: number;
  recordBytes: number;
  remainder: number;
  /** Byte length the slit would need to hold its own tombstone. */
  minHeader: number;
  tombstone: string;
  /** True when the slit is big enough to become a hole of its own. */
  externalAllowed: boolean;
  /** True when the active policy actually externalises the slit. */
  split: boolean;
  stripBefore: VizStripCell[];
  stripAfter: VizStripCell[];
  graph: VizGraph;
  noteKey: string;
}

export interface BindingScenario {
  mode: string;
  /** What the Label ID List stores under this binding. */
  labelRef: string;
  offsetBefore: number;
  offsetAfter: number;
  /** Index probes a read needs before it reaches the data. */
  hops: number;
  /** Nodes the relocation has to rewrite. */
  rewriteTargets: string[];
  graph: VizGraph;
  noteKey: string;
}

export const REMAINDER_SLOT_BYTES = 44;
export const REMAINDER_RECORD_BYTES = 30;
export const REMAINDER_PREV_HEAD = -1;

export const BINDING_PK = 'ANG3795';
export const BINDING_OFFSET_BEFORE = 68;
export const BINDING_OFFSET_AFTER = 120;

const AVAIL_HEADER_NODE = 'avail';
const HOLE_NODE = 'hole';

function chainGraph(policy: string): VizGraph {
  const nodes: VizNode[] = [
    { id: AVAIL_HEADER_NODE, x: 0, y: 0, tone: 'accent', labelKey: 'guide.viz.remainder.headerNode', code: String(REMAINDER_PREV_HEAD) },
  ];
  const edges: VizEdge[] = [];
  if (policy === 'external') {
    nodes.push({
      id: HOLE_NODE,
      x: 260,
      y: 0,
      tone: 'plain',
      labelKey: 'guide.viz.remainder.hole',
      code: formatTombstone(REMAINDER_PREV_HEAD, REMAINDER_SLOT_BYTES - REMAINDER_RECORD_BYTES),
    });
    edges.push({
      id: 'avail-hole',
      from: AVAIL_HEADER_NODE,
      to: HOLE_NODE,
      fromSide: 'right',
      toSide: 'left',
      tone: 'accent',
      labelKey: 'guide.viz.remainder.nextEdge',
    });
  }
  return { nodes, edges };
}

/**
 * Split a 44-byte slot with a 30-byte record and describe the 14-byte slit.
 *
 * @param {string} policy one of `REMAINDER_POLICIES`
 * @returns {RemainderScenario}
 */
export function remainderScenario(policy: string): RemainderScenario {
  const remainder = REMAINDER_SLOT_BYTES - REMAINDER_RECORD_BYTES;
  const tombstone = formatTombstone(REMAINDER_PREV_HEAD, remainder);
  const minHeader = minTombstoneLength(REMAINDER_PREV_HEAD, remainder);
  const externalAllowed = remainder >= minHeader;
  const split = policy === 'external' && externalAllowed;
  const record: VizStripCell = { id: 'record', kind: 'data', size: REMAINDER_RECORD_BYTES };

  return {
    policy,
    slotBytes: REMAINDER_SLOT_BYTES,
    recordBytes: REMAINDER_RECORD_BYTES,
    remainder,
    minHeader,
    tombstone,
    externalAllowed,
    split,
    stripBefore: [{ id: 'slot', kind: 'star', size: REMAINDER_SLOT_BYTES }],
    stripAfter: split
      ? [record, { id: 'hole', kind: 'star', size: remainder }]
      : [record, { id: 'pad', kind: 'pad', size: remainder }],
    graph: chainGraph(split ? 'external' : 'internal'),
    noteKey: split ? 'guide.viz.remainder.tombstoneNote' : 'guide.viz.remainder.internalNote',
  };
}

/**
 * A 5-byte slit whose tombstone would need 9 bytes: it can never be a hole,
 * whatever the policy says. Used as the rule line under the tabs.
 */
export const FORCED_SLIT = Object.freeze((() => {
  const remainder = 5;
  const prevHead = 1240;
  const minHeader = minTombstoneLength(prevHead, remainder);
  return {
    remainder,
    prevHead,
    minHeader,
    tombstone: formatTombstone(prevHead, remainder),
    externalAllowed: remainder >= minHeader,
  };
})());

const LABEL_A = 'label-a';
const LABEL_B = 'label-b';
const INDEX = 'index';
const SLOT = 'slot';
const STALE = 'stale';

function lateGraph(labelRef: string): VizGraph {
  return {
    nodes: [
      { id: LABEL_A, x: 0, y: 0, tone: 'plain', labelKey: 'guide.viz.binding.labelList', code: labelRef },
      { id: LABEL_B, x: 0, y: 84, tone: 'plain', labelKey: 'guide.viz.binding.labelList', code: labelRef },
      { id: INDEX, x: 240, y: 42, tone: 'accent', labelKey: 'guide.viz.binding.secondary', code: `${BINDING_PK} → @${BINDING_OFFSET_AFTER}` },
      { id: SLOT, x: 480, y: 42, tone: 'muted', labelKey: 'guide.viz.binding.slot', code: `@${BINDING_OFFSET_AFTER}` },
    ],
    edges: [
      { id: 'a-index', from: LABEL_A, to: INDEX, fromSide: 'right', toSide: 'left', tone: 'plain', labelKey: 'guide.viz.binding.hop' },
      { id: 'b-index', from: LABEL_B, to: INDEX, fromSide: 'right', toSide: 'left', tone: 'plain', labelKey: 'guide.viz.binding.hop' },
      { id: 'index-slot', from: INDEX, to: SLOT, fromSide: 'right', toSide: 'left', tone: 'accent' },
      { id: 'rewrite', from: SLOT, to: INDEX, fromSide: 'bottom', toSide: 'bottom', tone: 'muted', labelKey: 'guide.viz.binding.rewrite', dashed: true },
    ],
  };
}

function earlyGraph(labelRef: string): VizGraph {
  return {
    nodes: [
      { id: LABEL_A, x: 0, y: 0, tone: 'plain', labelKey: 'guide.viz.binding.labelList', code: labelRef },
      { id: LABEL_B, x: 0, y: 84, tone: 'plain', labelKey: 'guide.viz.binding.labelList', code: labelRef },
      { id: SLOT, x: 480, y: 42, tone: 'accent', labelKey: 'guide.viz.binding.slot', code: `@${BINDING_OFFSET_AFTER}` },
      { id: STALE, x: 480, y: 132, tone: 'danger', labelKey: 'guide.viz.binding.dangling', code: `@${BINDING_OFFSET_BEFORE}`, ghost: true },
    ],
    edges: [
      { id: 'a-slot', from: LABEL_A, to: SLOT, fromSide: 'right', toSide: 'left', tone: 'accent', labelKey: 'guide.viz.binding.rewrite', dashed: true },
      { id: 'b-slot', from: LABEL_B, to: SLOT, fromSide: 'right', toSide: 'left', tone: 'accent', labelKey: 'guide.viz.binding.rewrite', dashed: true },
      { id: 'a-stale', from: LABEL_A, to: STALE, fromSide: 'right', toSide: 'left', tone: 'danger', labelKey: 'guide.viz.binding.dangling', dashed: true },
    ],
  };
}

/**
 * Describe what the Label ID List stores and where a read lands, after the
 * record `ANG3795` has been relocated from offset 68 to offset 120.
 *
 * @param {string} mode one of `BINDING_MODES`
 * @returns {BindingScenario}
 */
export function bindingScenario(mode: string): BindingScenario {
  const late = mode !== 'early';
  const labelRef = late ? BINDING_PK : `@${BINDING_OFFSET_BEFORE}`;
  return {
    mode: late ? 'late' : 'early',
    labelRef,
    offsetBefore: BINDING_OFFSET_BEFORE,
    offsetAfter: BINDING_OFFSET_AFTER,
    hops: late ? 2 : 1,
    rewriteTargets: late ? [INDEX] : [LABEL_A, LABEL_B],
    graph: late ? lateGraph(labelRef) : earlyGraph(labelRef),
    noteKey: late ? 'guide.viz.binding.lateNote' : 'guide.viz.binding.earlyNote',
  };
}
