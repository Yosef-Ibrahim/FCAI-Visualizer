// @ts-check

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Xarrow, { Xwrapper, useXarrow } from 'react-xarrows';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useLocale } from '@/hooks/useLocale';
import { useT } from '@/hooks/useT';
import { stepText } from '@/i18n/stepText';
import { formatTombstone, getAvailChain } from '../engine/index';
import {
  ODOMETER_ENTER,
  ODOMETER_EXIT,
  ODOMETER_SETTLE,
  ROW_ENTER,
  ROW_EXIT,
  ROW_SETTLE,
  byteSweepTransition,
  odometerTransition,
  rowTransition,
} from '../utils/fileMotion';
import { detectLabelRewrites, detectSplit } from '../utils/stepDiff';
import {
  FMX_AVAIL_PILL_CLASS,
  FMX_AVAIL_PILL_KEY_CLASS,
  FMX_AVAIL_PILL_VAL_CLASS,
  FMX_AVAIL_SPLIT_RING_CLASS,
  FMX_BCELL_CH_CLASS,
  FMX_BCELL_CH_SPACE_CLASS,
  FMX_BCELL_OFF_CLASS,
  FMX_BS_TAGS_CLASS,
  FMX_BS_TAG_CLASS,
  FMX_BS_TAG_MID_CLASS,
  FMX_CANVAS_INNER_CLASS,
  FMX_CANVAS_SCROLL_CLASS,
  FMX_CANVAS_WRAP_CLASS,
  FMX_CARD_BADGE_ROW_CLASS,
  FMX_CARD_BODY_CLASS,
  FMX_CARD_CLASS,
  FMX_CARD_HEAD_CLASS,
  FMX_CARD_META_CLASS,
  FMX_CARD_TITLE_CLASS,
  FMX_CELL_TITLE_CLASS,
  FMX_CELL_TOMBSTONE_CLASS,
  FMX_CHIP_COBALT_CLASS,
  FMX_CHIP_CORAL_CLASS,
  FMX_CHIP_RAM_CLASS,
  FMX_CHIP_SAGE_CLASS,
  FMX_EDIT_CHIP_CLASS,
  FMX_GUIDE_CLASS,
  FMX_GUIDE_CONTENT_CLASS,
  FMX_GUIDE_ITEM_CLASS,
  FMX_GUIDE_TABLE_CELL_CLASS,
  FMX_GUIDE_TABLE_CLASS,
  FMX_GUIDE_TABLE_HEAD_CLASS,
  FMX_GUIDE_TABLE_ROW_CLASS,
  FMX_GUIDE_TABLE_SWATCH_CLASS,
  FMX_GUIDE_TRIGGER_CLASS,
  FMX_HINT_INLINE_CLASS,
  FMX_HOP_BADGE_CLASS,
  FMX_LEGEND_CLASS,
  FMX_LEGEND_ITEM_CLASS,
  FMX_LEGEND_LINE_CLASS,
  FMX_LEGEND_TONES,
  FMX_LEFT_STACK_CLASS,
  FMX_LINKED_GRID_CLASS,
  FMX_LIVE_BADGE_CLASS,
  FMX_LIVE_DOT_CLASS,
  FMX_RECLAIMABLE_CLASS,
  FMX_REWRITE_TAG_CLASS,
  FMX_RIGHT_STACK_CLASS,
  FMX_ROW_BTN_CLASS,
  FMX_SPLIT_BAR_CLASS,
  FMX_SPLIT_CALLOUT_CLASS,
  FMX_SPLIT_SEG_HOLE_CLASS,
  FMX_SPLIT_SEG_PAD_CLASS,
  FMX_SPLIT_SEG_RECORD_CLASS,
  FMX_STALE_TAG_CLASS,
  FMX_STAGE_CLASS,
  FMX_STATUS_GROUP_CLASS,
  FMX_STATUS_ROW_CLASS,
  FMX_STEP_BANNER_CLASS,
  FMX_STEP_BANNER_MSG_CLASS,
  FMX_TABLE_CLASS,
  FMX_TAPE_CELLS_CLASS,
  FMX_TAPE_GROUPS_CLASS,
  FMX_TAPE_GROUP_HEAD_CLASS,
  FMX_TAPE_WRAP_CLASS,
  FMX_TOGGLE_ITEM_CLASS,
  FMX_TOMBSTONE_CLASS,
  FMX_WASTE_TAG_CLASS,
  fmxBcellClass,
  fmxRowClass,
  fmxTapeGroupClass,
} from '../fmxStyles';

const TONE_COLOR = Object.freeze({
  coral: 'var(--fmx-coral)',
  accent: 'var(--accent)',
  cobalt: 'var(--fmx-cobalt)',
  sage: 'var(--fmx-sage)',
});

const AVAIL_DASH = Object.freeze({ strokeLen: 5, nonStrokeLen: 3 });

/** Swatches for the canvas guide; the characters match the real tape glyphs. */
const GUIDE_BYTE_SWATCHES = Object.freeze([
  { kind: 'delim', ch: '|' },
  { kind: 'prefix', ch: '07' },
  { kind: 'key', ch: 'k=' },
  { kind: 'pad', ch: '·' },
  { kind: 'star', ch: '*' },
]);

/**
 * @typedef {{
 *   key: string,
 *   start: string,
 *   end: string,
 *   kind: 'avail-header' | 'avail-next' | 'pi-df' | 'sec-lbl' | 'lbl-lbl' | 'lbl-pi' | 'lbl-df',
 *   tone: 'coral' | 'accent' | 'cobalt' | 'sage',
 *   dashed?: boolean,
 *   lane?: number,
 *   fromOffset?: number,
 *   toOffset?: number,
 * }} UnifiedArrowSpec
 */

/**
 * Assign non-overlapping vertical lanes to stacked AVAIL chain arrows using
 * greedy interval packing: short adjacent hops share the innermost rail, longer
 * jumps take wider outer rails, and `AVAIL Header` always gets the outermost rail.
 *
 * @param {UnifiedArrowSpec[]} availArrows
 * @param {Required<import('../engine/encoding').FileSlot>[]} slots
 * @returns {{ arrows: UnifiedArrowSpec[], laneCount: number }}
 */
interface UnifiedArrow {
  key: string;
  start: string;
  end: string;
  kind: string;
  tone?: string;
  dashed?: boolean;
  lane?: number;
  fromOffset?: number;
  toOffset?: number;
  /** Draw the connector once on mount, even for kinds that normally appear still. */
  pulse?: boolean;
  [key: string]: unknown;
}
function assignAvailLanes(availArrows: UnifiedArrow[], slots: Array<Required<import('../engine/encoding').FileSlot>>): { arrows: UnifiedArrow[]; laneCount: number } {
  if (!availArrows.length) return { arrows: [], laneCount: 0 };

  const rowByOffset = new Map<number, number>(slots.map((slot: { offset: number }, idx: number) => [slot.offset, idx]));
  const internal = availArrows
    .filter((arrow) => arrow.kind === 'avail-next')
    .map((arrow) => {
      const r1 = rowByOffset.get(arrow.fromOffset ?? -1) ?? 0;
      const r2 = rowByOffset.get(arrow.toOffset ?? -1) ?? 0;
      return {
        arrow,
        lo: Math.min(r1, r2),
        hi: Math.max(r1, r2),
        span: Math.abs(r2 - r1),
      };
    })
    .sort((a, b) => a.span - b.span || a.lo - b.lo);

  /** @type {Array<Array<{ lo: number, hi: number }>>} */
  const lanes: Array<Array<{ lo: number; hi: number }>> = [];
  /** @type {Map<string, number>} */
  const laneByKey = new Map();

  for (const item of internal) {
    let chosen = -1;
    for (let l = 0; l < lanes.length; l += 1) {
      const overlaps = lanes[l].some((iv) => item.lo < iv.hi && iv.lo < item.hi);
      if (!overlaps) {
        chosen = l;
        break;
      }
    }
    if (chosen === -1) {
      chosen = lanes.length;
      lanes.push([]);
    }
    lanes[chosen].push({ lo: item.lo, hi: item.hi });
    laneByKey.set(item.arrow.key, chosen);
  }

  const headerArrow = availArrows.find((arrow) => arrow.kind === 'avail-header');
  if (headerArrow) {
    laneByKey.set(headerArrow.key, lanes.length);
  }

  const laneCount = headerArrow ? lanes.length + 1 : lanes.length;
  return {
    laneCount,
    arrows: availArrows.map((arrow) => ({
      ...arrow,
      lane: laneByKey.get(arrow.key) ?? 0,
    })),
  };
}

/**
 * Resolve exact `react-xarrows` anchors, path type, and curve/rail offsets for
 * every connector type, adapting cleanly to LTR, Arabic RTL, and stacked layouts.
 *
 * @param {UnifiedArrowSpec} arrow
 * @param {boolean} isRTL
 * @param {boolean} isStacked
 */
function arrowGeometry(arrow: UnifiedArrow, isRTL: boolean, isStacked: boolean) {
  const outerLeft = isRTL ? 'right' : 'left';
  const outerRight = isRTL ? 'left' : 'right';
  const outwardSign = isRTL ? 1 : -1;
  const edgeGapX = isRTL ? 2 : -2;

  switch (arrow.kind) {
    case 'avail-header': {
      const railDepth = 11 + (arrow.lane ?? 0) * (isStacked ? 9 : 11);
      return {
        path: /** @type {const} */ ('grid'),
        gridRadius: 6,
        startAnchor: { position: outerLeft, offset: { x: edgeGapX, y: 0 } },
        endAnchor: { position: outerLeft, offset: { x: edgeGapX, y: -4 } },
        curveness: 0.4,
        cpx1: outwardSign * railDepth,
        cpx2: outwardSign * railDepth,
        strokeWidth: 2,
        headSize: 4.5,
        animateDrawing: false,
      };
    }
    case 'avail-next': {
      const railDepth = 11 + (arrow.lane ?? 0) * (isStacked ? 9 : 11);
      return {
        path: /** @type {const} */ ('grid'),
        gridRadius: 6,
        startAnchor: { position: outerLeft, offset: { x: edgeGapX, y: 4 } },
        endAnchor: { position: outerLeft, offset: { x: edgeGapX, y: -4 } },
        curveness: 0.4,
        cpx1: outwardSign * railDepth,
        cpx2: outwardSign * railDepth,
        strokeWidth: 1.75,
        headSize: 4,
        animateDrawing: false,
      };
    }
    case 'pi-df':
    case 'lbl-df':
      return isStacked
        ? {
          path: /** @type {const} */ ('smooth'),
          gridRadius: 0,
          startAnchor: /** @type {const} */ ('top'),
          endAnchor: /** @type {const} */ ('bottom'),
          curveness: 0.35,
          cpx1: 0,
          cpx2: 0,
          strokeWidth: 2,
          headSize: 5,
          animateDrawing: true,
        }
        : {
          path: /** @type {const} */ ('smooth'),
          gridRadius: 0,
          startAnchor: outerLeft,
          endAnchor: outerRight,
          curveness: 0.4,
          cpx1: 0,
          cpx2: 0,
          strokeWidth: 2,
          headSize: 5,
          animateDrawing: true,
        };
    case 'sec-lbl':
      return {
        path: /** @type {const} */ ('smooth'),
        gridRadius: 0,
        startAnchor: outerRight,
        endAnchor: outerRight,
        curveness: 0.45,
        cpx1: -outwardSign * 24,
        cpx2: -outwardSign * 24,
        strokeWidth: 2,
        headSize: 5,
        animateDrawing: true,
      };
    case 'lbl-lbl':
      return {
        path: /** @type {const} */ ('smooth'),
        gridRadius: 0,
        startAnchor: outerRight,
        endAnchor: outerRight,
        curveness: 0.5,
        cpx1: -outwardSign * 20,
        cpx2: -outwardSign * 20,
        strokeWidth: 2,
        headSize: 5,
        animateDrawing: true,
      };
    case 'lbl-pi':
    default:
      return {
        path: /** @type {const} */ ('smooth'),
        gridRadius: 0,
        startAnchor: outerLeft,
        endAnchor: outerLeft,
        curveness: 0.4,
        cpx1: outwardSign * 22,
        cpx2: outwardSign * 22,
        strokeWidth: 2,
        headSize: 5,
        animateDrawing: true,
      };
  }
}

/**
 * Renders every workbench arrow connector via `react-xarrows` inside `<Xwrapper>`
 * and keeps all anchors locked during table scroll, window resize, container resize,
 * and state/motion transitions.
 *
 * @param {{
 *   arrows: UnifiedArrowSpec[],
 *   scrollRootRef: import('react').RefObject<HTMLDivElement | null>,
 *   innerRef: import('react').RefObject<HTMLDivElement | null>,
 *   isRTL: boolean,
 *   reduceMotion: boolean,
 *   syncToken: string,
 * }} props
 */
interface UnifiedXarrowsLayerProps {
  arrows: UnifiedArrow[];
  scrollRootRef: import('react').RefObject<HTMLDivElement | null>;
  innerRef: import('react').RefObject<HTMLDivElement | null>;
  isRTL: boolean;
  reduceMotion: boolean;
  syncToken: string;
}
function UnifiedXarrowsLayer({
  arrows,
  scrollRootRef,
  innerRef,
  isRTL,
  reduceMotion,
  syncToken,
}: UnifiedXarrowsLayerProps) {
  const updateXarrow = useXarrow();
  const [isStacked, setIsStacked] = useState(() => (
    typeof window !== 'undefined' && window.matchMedia?.('(max-width: 960px)').matches
  ));

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(max-width: 960px)');
    const onChange = (event: MediaQueryListEvent) => {
      setIsStacked(event.matches);
      window.requestAnimationFrame(updateXarrow);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [updateXarrow]);

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const raf = window.requestAnimationFrame(updateXarrow);
    const settle = window.setTimeout(updateXarrow, 240);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(settle);
    };
  }, [arrows, isRTL, isStacked, syncToken, updateXarrow]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleSync = () => window.requestAnimationFrame(updateXarrow);

    window.addEventListener('resize', handleSync);
    const scrollRoot = scrollRootRef.current;
    scrollRoot?.addEventListener('scroll', handleSync, { capture: true, passive: true });

    let observer = null;
    if (innerRef.current && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(handleSync);
      observer.observe(innerRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleSync);
      scrollRoot?.removeEventListener('scroll', handleSync, { capture: true });
      observer?.disconnect();
    };
  }, [scrollRootRef, innerRef, updateXarrow]);

  if (!arrows.length) return null;

  return (
    <>
      {arrows.map((arrow) => {
        const geom = arrowGeometry(arrow, isRTL, isStacked);
        const anchorKey = `${arrow.lane ?? 0}-${isRTL ? 'rtl' : 'ltr'}-${isStacked ? 'stk' : 'row'}`;
        return (
          <Xarrow
            key={`${arrow.key}-${anchorKey}`}
            start={arrow.start}
            end={arrow.end}
            startAnchor={geom.startAnchor as never}
            endAnchor={geom.endAnchor as never}
            path={geom.path as "smooth" | "grid" | "straight"}
            gridRadius={geom.gridRadius}
            curveness={geom.curveness}
            _cpx1Offset={geom.cpx1}
            _cpx2Offset={geom.cpx2}
            color={(TONE_COLOR as Record<string, string>)[arrow.tone ?? 'accent']}
            strokeWidth={geom.strokeWidth}
            headSize={geom.headSize}
            dashness={arrow.dashed ? AVAIL_DASH : false}
            animateDrawing={!reduceMotion && (geom.animateDrawing || arrow.pulse) ? 0.26 : false}
            zIndex={7}
            divContainerStyle={{ pointerEvents: 'none' }}
            SVGcanvasStyle={{ pointerEvents: 'none' }}
          />
        );
      })}
    </>
  );
}

/**
 * Map an engine arrow `{ from, to, tone }` to a verified `UnifiedArrowSpec`.
 *
 * @param {{ from: string, to: string, tone: 'coral' | 'accent' | 'cobalt' | 'sage' }} item
 * @param {{
 *   validPks: Set<string>,
 *   validOffsets: Set<number>,
 *   validSecKeys: Set<string>,
 *   validLabelIdxs: Set<number>,
 *   secondaryView: 'linked' | 'flat',
 * }} guards
 * @returns {UnifiedArrowSpec | null}
 */
function toUnifiedArrow(item: import('../engine/unifiedFileEngine').StepArrow, guards: { validPks: Set<string>; validOffsets: Set<number>; validSecKeys: Set<string>; validLabelIdxs: Set<number>; secondaryView: string }): UnifiedArrow | null {
  const { from, to, tone } = item;
  if (guards.secondaryView === 'flat' && (from.startsWith('lbl-') || to.startsWith('lbl-'))) {
    return null;
  }

  if (from.startsWith('pi-') && to.startsWith('df-')) {
    const pk = from.slice(3);
    const offset = Number(to.slice(3));
    if (!guards.validPks.has(pk) || !guards.validOffsets.has(offset)) return null;
    return {
      key: `pi-df-${pk}-${offset}-${tone}`,
      start: `fmx-x-pi-${pk}`,
      end: `fmx-x-df-${offset}`,
      kind: 'pi-df',
      tone,
    };
  }

  if (from.startsWith('sec-') && to.startsWith('lbl-')) {
    const secKey = from.slice(4);
    const idx = Number(to.slice(4));
    if (!guards.validSecKeys.has(secKey) || !guards.validLabelIdxs.has(idx)) return null;
    return {
      key: `sec-lbl-${secKey}-${idx}-${tone}`,
      start: `fmx-x-sec-${secKey}`,
      end: `fmx-x-lbl-${idx}`,
      kind: 'sec-lbl',
      tone,
    };
  }

  if (from.startsWith('lbl-') && to.startsWith('lbl-')) {
    const fromIdx = Number(from.slice(4));
    const toIdx = Number(to.slice(4));
    if (!guards.validLabelIdxs.has(fromIdx) || !guards.validLabelIdxs.has(toIdx)) return null;
    return {
      key: `lbl-lbl-${fromIdx}-${toIdx}-${tone}`,
      start: `fmx-x-lbl-${fromIdx}`,
      end: `fmx-x-lbl-${toIdx}`,
      kind: 'lbl-lbl',
      tone,
    };
  }

  if (from.startsWith('lbl-') && to.startsWith('pi-')) {
    const idx = Number(from.slice(4));
    const pk = to.slice(3);
    if (!guards.validLabelIdxs.has(idx) || !guards.validPks.has(pk)) return null;
    return {
      key: `lbl-pi-${idx}-${pk}-${tone}`,
      start: `fmx-x-lbl-${idx}`,
      end: `fmx-x-pi-${pk}`,
      kind: 'lbl-pi',
      tone,
    };
  }

  if (from.startsWith('lbl-') && to.startsWith('df-')) {
    const idx = Number(from.slice(4));
    const offset = Number(to.slice(3));
    if (!guards.validLabelIdxs.has(idx) || !guards.validOffsets.has(offset)) return null;
    return {
      key: `lbl-df-${idx}-${offset}-${tone}`,
      start: `fmx-x-lbl-${idx}`,
      end: `fmx-x-df-${offset}`,
      kind: 'lbl-df',
      tone,
    };
  }

  return null;
}

/**
 * @param {{
 *   snapshot: {
 *     availHeader: number,
 *     syncOk: boolean,
 *     slots: Required<import('../engine/encoding').FileSlot>[],
 *     tape: import('../engine/encoding').TapeByte[],
 *     primaryIndex: import('../engine/presets').PrimaryIndexEntry[],
 *     secIndexRows: import('../engine/presets').SecondaryIndexRow[],
 *     labelList: import('../engine/presets').LabelListNode[],
 *     metrics: import('../engine/encoding').FileMetrics,
 *   },
 *   step: import('../engine/unifiedFileEngine').FileStep | null,
 *   fieldMode: string,
 *   binding: string,
 *   secondaryView: 'linked' | 'flat',
 *   selectedRowIdx: number,
 *   speed: number,
 *   onSecondaryViewChange: (view: 'linked' | 'flat') => void,
 *   onSelectRow: (index: number) => void,
 *   onSelectByPk: (pk: string) => void,
 *   onSelectByComposer: (composer: string) => void,
 * }} props
 */
export interface UnifiedFileStageProps {
  snapshot: import('../engine/presets').FileSystemState | import('../engine/unifiedFileEngine').FileStep;
  step: import('../engine/unifiedFileEngine').FileStep | null;
  /** The snapshot the previous step left behind, used to diff what just changed. */
  prevSnapshot?: import('../engine/presets').FileSystemState | import('../engine/unifiedFileEngine').FileStep | null;
  fieldMode: string;
  binding: string;
  secondaryView: string;
  selectedRowIdx: number | null;
  speed: number;
  onSecondaryViewChange: (view: string) => void;
  onSelectRow: (idx: number) => void;
  onSelectByPk: (pk: string) => void;
  onSelectByComposer: (composer: string) => void;
}
export default function UnifiedFileStage({
  snapshot,
  step,
  prevSnapshot = null,
  fieldMode,
  binding,
  secondaryView,
  selectedRowIdx,
  speed,
  onSecondaryViewChange,
  onSelectRow,
  onSelectByPk,
  onSelectByComposer,
}: UnifiedFileStageProps) {
  const t = useT('fileManagement');
  const { isRTL } = useLocale();
  const reduceMotion = Boolean(useReducedMotion());
  const rowSpring = useMemo(() => rowTransition(speed, reduceMotion), [speed, reduceMotion]);
  const flipSpring = useMemo(() => odometerTransition(speed, reduceMotion), [speed, reduceMotion]);

  const scrollRootRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  const availChain = useMemo(() => getAvailChain(snapshot), [snapshot]);

  const livePkSet = useMemo(
    () => new Set(snapshot.primaryIndex.map((entry) => entry.pk)),
    [snapshot.primaryIndex],
  );

  const hlSlotOffsets = useMemo(() => new Set(step?.hlSlotOffsets ?? []), [step]);
  const hlPks = useMemo(() => new Set(step?.hlPks ?? []), [step]);
  const hlSecKeys = useMemo(() => new Set(step?.hlSecKeys ?? []), [step]);
  const hlLabelIdxs = useMemo(() => new Set(step?.hlLabelIdxs ?? []), [step]);
  const staleLabelIdxs = useMemo(() => new Set(step?.staleLabelIdxs ?? []), [step]);

  // What the last operation actually did, read off the two snapshots instead of
  // being written into the step contract.
  const split = useMemo(() => detectSplit(prevSnapshot, snapshot), [prevSnapshot, snapshot]);
  const rewrites = useMemo(() => detectLabelRewrites(prevSnapshot, snapshot), [prevSnapshot, snapshot]);
  const rewriteByIdx = useMemo(() => new Map(rewrites.map((item) => [item.idx, item])), [rewrites]);
  const splitSlotIdx = split
    ? snapshot.slots.findIndex((slot) => !slot.deleted && slot.offset === split.offset)
    : -1;
  const isRelocation = Boolean(step && step.op === 'update' && String(step.msgKey ?? '').includes('updateRelocated'));
  const ioOrderMap = useMemo(() => {
    const map = new Map();
    (step?.ioOffsets ?? []).forEach((offset, rank) => {
      map.set(offset, rank);
    });
    return map;
  }, [step]);

  // Group physical tape bytes by slotIndex for readable record boundaries
  const tapeGroups = useMemo(() => {
    /** @type {Map<number, import('../engine/encoding').TapeByte[]>} */
    const map = new Map();
    for (const cell of snapshot.tape) {
      const list = map.get(cell.slotIndex);
      if (list) list.push(cell);
      else map.set(cell.slotIndex, [cell]);
    }
    return snapshot.slots.map((slot, slotIndex) => ({
      slot,
      slotIndex,
      cells: map.get(slotIndex) ?? [],
    }));
  }, [snapshot.slots, snapshot.tape]);

  const flatSecondaryRows = useMemo(
    () => [...snapshot.labelList].sort(
      (a, b) => a.secKey.localeCompare(b.secKey) || a.pk.localeCompare(b.pk),
    ),
    [snapshot.labelList],
  );

  // Build ALL arrows (AVAIL chain with non-overlapping lanes + Primary/Secondary/Label ID links)
  const availPulse = split?.policy === 'external';
  const { unifiedArrows, availLaneCount } = useMemo(() => {
    /** @type {UnifiedArrowSpec[]} */
    const rawAvail = [];
    const deletedOffsets = new Set(
      snapshot.slots.filter((slot) => slot.deleted).map((slot) => slot.offset),
    );

    // 1. AVAIL LIST header -> first * slot -> next * slots
    let cur = snapshot.availHeader;
    const seen = new Set();
    if (cur !== -1 && deletedOffsets.has(cur)) {
      rawAvail.push({
        // The split identity is part of the key, so a fresh header slot re-draws
        // the arrow instead of silently sliding the old one. Only an external
        // remainder joins the AVAIL chain, so only that policy pulses.
        key: `avail-hdr-${cur}${availPulse ? `-split-${split.offset}-${split.remainderBytes}` : ''}`,
        start: 'fmx-x-avail-header',
        end: `fmx-x-av-${cur}`,
        kind: 'avail-header',
        tone: 'coral',
        dashed: false,
        pulse: availPulse,
        toOffset: cur,
      });
    }
    while (cur !== -1 && !seen.has(cur)) {
      seen.add(cur);
      const slot = snapshot.slots.find((item) => item.offset === cur && item.deleted);
      if (!slot || slot.nextAvail === -1 || !deletedOffsets.has(slot.nextAvail)) break;
      rawAvail.push({
        key: `avail-next-${cur}-${slot.nextAvail}`,
        start: `fmx-x-av-${cur}`,
        end: `fmx-x-av-${slot.nextAvail}`,
        kind: 'avail-next',
        tone: 'coral',
        dashed: true,
        fromOffset: cur,
        toOffset: slot.nextAvail,
      });
      cur = slot.nextAvail;
    }

    const { arrows: lanedAvail, laneCount } = assignAvailLanes(rawAvail, snapshot.slots);
    /** @type {UnifiedArrowSpec[]} */
    const out = [...lanedAvail];

    // 2. Step-driven active arrows, or idle cross-table structural arrows for selected row
    const guards = {
      validPks: livePkSet,
      validOffsets: new Set(snapshot.slots.map((slot) => slot.offset)),
      validSecKeys: new Set(snapshot.secIndexRows.map((row) => row.secKey)),
      validLabelIdxs: new Set(snapshot.labelList.map((node) => node.idx)),
      secondaryView,
    };

    const activeArrows = step?.arrows ?? [];
    if (activeArrows.length > 0) {
      for (const item of activeArrows) {
        const mapped = toUnifiedArrow(item, guards);
        if (mapped) out.push(mapped);
      }
    } else {
      const selected = selectedRowIdx !== null ? snapshot.slots[selectedRowIdx] : undefined;
      if (selected && !selected.deleted && guards.validPks.has(selected.pk)) {
        out.push({
          key: `idle-pi-df-${selected.pk}-${selected.offset}`,
          start: `fmx-x-pi-${selected.pk}`,
          end: `fmx-x-df-${selected.offset}`,
          kind: 'pi-df',
          tone: 'accent',
        });

        if (secondaryView === 'linked') {
          const secRow = snapshot.secIndexRows.find((row) => row.secKey === selected.composer);
          if (secRow && secRow.headIdx !== -1 && guards.validLabelIdxs.has(secRow.headIdx)) {
            out.push({
              key: `idle-sec-lbl-${selected.composer}-${secRow.headIdx}`,
              start: `fmx-x-sec-${selected.composer}`,
              end: `fmx-x-lbl-${secRow.headIdx}`,
              kind: 'sec-lbl',
              tone: 'cobalt',
            });
          }

          // The rest of the read path: a late-bound label node reaches the slot
          // through the Primary Index, an early-bound one points at the bytes.
          const labelNode = snapshot.labelList.find((node) => node.pk === selected.pk);
          if (labelNode && guards.validLabelIdxs.has(labelNode.idx)) {
            out.push(binding === 'late'
              ? {
                key: `idle-lbl-pi-${labelNode.idx}-${selected.pk}`,
                start: `fmx-x-lbl-${labelNode.idx}`,
                end: `fmx-x-pi-${selected.pk}`,
                kind: 'lbl-pi',
                tone: 'sage',
              }
              : {
                key: `idle-lbl-df-${labelNode.idx}-${selected.offset}`,
                start: `fmx-x-lbl-${labelNode.idx}`,
                end: `fmx-x-df-${selected.offset}`,
                kind: 'lbl-df',
                tone: 'sage',
              });
          }
        }
      }
    }

    return { unifiedArrows: out, availLaneCount: laneCount };
  }, [snapshot, step, livePkSet, secondaryView, selectedRowIdx, binding, split, availPulse]);

  const xarrowSyncToken = useMemo(
    () => `${snapshot.slots.length}-${snapshot.availHeader}-${snapshot.tape.length}-${secondaryView}-${selectedRowIdx}-${step?.tagKey ?? 'idle'}`,
    [snapshot.slots.length, snapshot.availHeader, snapshot.tape.length, secondaryView, selectedRowIdx, step],
  );

  const narration = step ? stepText(step) : t('stage.idleMessage');
  const tagLabel = step?.tagKey ? t(step.tagKey.replace(/^fileManagement:/, '')) : t('tags.ready');
  const ramBufferText = step?.ramBuffer || t('stage.ramIdle');
  const splitText = split
    ? t(
      split.policy === 'external'
        ? 'stage.splitExternal'
        : split.forced ? 'stage.splitForced' : 'stage.splitInternal',
      {
        from: split.fromBytes,
        record: split.recordBytes,
        remainder: split.remainderBytes,
        min: formatTombstone(snapshot.availHeader, Math.max(split.remainderBytes, 1)).length,
      },
    )
    : '';
  const hopCount = binding === 'late' ? 2 : 1;

  return (
    <section className={FMX_STAGE_CLASS} aria-label={t('stage.ariaLabel')}>
      <div className={FMX_STEP_BANNER_CLASS} role="status" aria-live="polite">
        <p className={FMX_STEP_BANNER_MSG_CLASS}>{narration}</p>
        <Badge variant="secondary">
          {tagLabel}
        </Badge>
        <AnimatePresence initial={false}>
          {split && (
            <motion.div
              key={`split-${split.offset}-${split.remainderBytes}-${split.policy}`}
              initial={reduceMotion ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: 'easeOut' }}
            >
              <Badge variant="outline" className={FMX_SPLIT_CALLOUT_CLASS}>
                {splitText}
              </Badge>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Accordion type="single" collapsible className={FMX_GUIDE_CLASS}>
        <AccordionItem value="canvas" className={FMX_GUIDE_ITEM_CLASS}>
          <AccordionTrigger className={FMX_GUIDE_TRIGGER_CLASS}>
            {t('stage.guide.summary')}
          </AccordionTrigger>
          <AccordionContent className={FMX_GUIDE_CONTENT_CLASS}>
            <Table className={FMX_GUIDE_TABLE_CLASS}>
              <TableHeader>
                <TableRow className={FMX_GUIDE_TABLE_ROW_CLASS}>
                  <TableHead className={FMX_GUIDE_TABLE_HEAD_CLASS}>{t('guide.colMark')}</TableHead>
                  <TableHead className={FMX_GUIDE_TABLE_HEAD_CLASS}>{t('guide.colMeaning')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className={FMX_GUIDE_TABLE_ROW_CLASS}>
                  <TableCell className={FMX_GUIDE_TABLE_SWATCH_CLASS}>
                    <span
                      className={`${FMX_LEGEND_LINE_CLASS} ${FMX_LEGEND_TONES.coral}`}
                      aria-hidden="true"
                    />
                  </TableCell>
                  <TableCell className={FMX_GUIDE_TABLE_CELL_CLASS}>{t('stage.guide.avail')}</TableCell>
                </TableRow>
                <TableRow className={FMX_GUIDE_TABLE_ROW_CLASS}>
                  <TableCell className={FMX_GUIDE_TABLE_SWATCH_CLASS}>
                    <span
                      className={`${FMX_LEGEND_LINE_CLASS} ${FMX_LEGEND_TONES.accent}`}
                      aria-hidden="true"
                    />
                  </TableCell>
                  <TableCell className={FMX_GUIDE_TABLE_CELL_CLASS}>{t('stage.guide.sync')}</TableCell>
                </TableRow>
                <TableRow className={FMX_GUIDE_TABLE_ROW_CLASS}>
                  <TableCell className={FMX_GUIDE_TABLE_SWATCH_CLASS}>
                    <span
                      className={`${FMX_LEGEND_LINE_CLASS} ${FMX_LEGEND_TONES.cobalt}`}
                      aria-hidden="true"
                    />
                  </TableCell>
                  <TableCell className={FMX_GUIDE_TABLE_CELL_CLASS}>{t('stage.guide.dataFile')}</TableCell>
                </TableRow>
                <TableRow className={FMX_GUIDE_TABLE_ROW_CLASS}>
                  <TableCell className={FMX_GUIDE_TABLE_SWATCH_CLASS}>
                    <span className="flex items-center gap-1" dir="ltr" aria-hidden="true">
                      {GUIDE_BYTE_SWATCHES.map(({ kind, ch }) => (
                        <span key={kind} className={fmxBcellClass({ kind })}>
                          <span className={FMX_BCELL_CH_CLASS}>{ch}</span>
                        </span>
                      ))}
                    </span>
                  </TableCell>
                  <TableCell className={FMX_GUIDE_TABLE_CELL_CLASS}>{t('stage.guide.tape')}</TableCell>
                </TableRow>
                <TableRow className={FMX_GUIDE_TABLE_ROW_CLASS}>
                  <TableCell className={FMX_GUIDE_TABLE_SWATCH_CLASS}>
                    <span
                      className={`${FMX_LEGEND_LINE_CLASS} ${FMX_LEGEND_TONES.accent}`}
                      aria-hidden="true"
                    />
                  </TableCell>
                  <TableCell className={FMX_GUIDE_TABLE_CELL_CLASS}>{t('stage.guide.primary')}</TableCell>
                </TableRow>
                <TableRow className={FMX_GUIDE_TABLE_ROW_CLASS}>
                  <TableCell className={FMX_GUIDE_TABLE_SWATCH_CLASS}>
                    <span
                      className={`${FMX_LEGEND_LINE_CLASS} ${FMX_LEGEND_TONES.sage}`}
                      aria-hidden="true"
                    />
                  </TableCell>
                  <TableCell className={FMX_GUIDE_TABLE_CELL_CLASS}>{t('stage.guide.secondary')}</TableCell>
                </TableRow>
                <TableRow className={FMX_GUIDE_TABLE_ROW_CLASS}>
                  <TableCell className={FMX_GUIDE_TABLE_SWATCH_CLASS}>
                    <span
                      className={`${FMX_LEGEND_LINE_CLASS} ${FMX_LEGEND_TONES.cobalt}`}
                      aria-hidden="true"
                    />
                  </TableCell>
                  <TableCell className={FMX_GUIDE_TABLE_CELL_CLASS}>{t('stage.guide.arrows')}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className={FMX_CANVAS_WRAP_CLASS}>
        <div className={FMX_CANVAS_SCROLL_CLASS} ref={scrollRootRef}>
          <div
            className={FMX_CANVAS_INNER_CLASS}
            ref={innerRef}
            style={{ '--fmx-avail-lanes': Math.min(availLaneCount, 4) }}
          >
            <Xwrapper>
              {/* Top Status Row: AVAIL Header + RAM Buffer + Sync + Chain Summary */}
              <div className={FMX_STATUS_ROW_CLASS}>
                <div className={FMX_STATUS_GROUP_CLASS}>
                  <div className={FMX_AVAIL_PILL_CLASS} id="fmx-x-avail-header">
                    <span className={FMX_AVAIL_PILL_KEY_CLASS}>{t('stage.availHeader')}</span>
                    <span className={`${FMX_AVAIL_PILL_VAL_CLASS} ltr-keep`}>
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                          key={`avail-${snapshot.availHeader}`}
                          className="inline-block"
                          initial={reduceMotion ? false : ODOMETER_ENTER}
                          animate={ODOMETER_SETTLE}
                          exit={reduceMotion ? undefined : ODOMETER_EXIT}
                          transition={flipSpring}
                        >
                          {snapshot.availHeader}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  </div>

                  <Badge
                    variant="outline"
                    className={
                      step?.ramBuffer
                        ? FMX_CHIP_RAM_CLASS
                        : undefined
                    }
                  >
                    <span>{t('stage.ramBuffer')}</span>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.strong
                        key={ramBufferText}
                        className="ltr-keep inline-block"
                        initial={reduceMotion ? false : ODOMETER_ENTER}
                        animate={ODOMETER_SETTLE}
                        exit={reduceMotion ? undefined : ODOMETER_EXIT}
                        transition={flipSpring}
                      >
                        {ramBufferText}
                      </motion.strong>
                    </AnimatePresence>
                  </Badge>

                  <Badge
                    variant={snapshot.syncOk ? 'secondary' : 'destructive'}
                    className={snapshot.syncOk ? FMX_CHIP_SAGE_CLASS : FMX_CHIP_CORAL_CLASS}
                  >
                    <span>{t('stage.syncLabel')}</span>
                    <strong>{snapshot.syncOk ? t('stage.synced') : t('stage.dirty')}</strong>
                  </Badge>
                </div>

                <Badge
                  variant="outline"
                  className={`${FMX_CHIP_COBALT_CLASS} ${availPulse ? FMX_AVAIL_SPLIT_RING_CLASS : ''}`}
                >
                  <span>{t('stage.availChain')}</span>
                  <strong className="ltr-keep">
                    {availChain.length
                      ? `${availChain.map((n) => `${n.offset}(${n.size}B)`).join(' → ')} → -1`
                      : t('stage.availEmpty')}
                  </strong>
                </Badge>
              </div>

              {/* 2-Column Linked Grid: [Data File + Byte Tape] | [Primary -> Secondary -> Label ID List] */}
              <div className={FMX_LINKED_GRID_CLASS}>
                {/* LEFT COLUMN: Data File + Physical Byte Tape */}
                <div className={FMX_LEFT_STACK_CLASS}>
                  <Card size="sm" className={FMX_CARD_CLASS}>
                    <CardHeader className={FMX_CARD_HEAD_CLASS}>
                      <CardTitle className={FMX_CARD_TITLE_CLASS}>{t('tables.dataFileTitle')}</CardTitle>
                      <CardAction>
                        <span className={`${FMX_CARD_META_CLASS} ltr-keep`}>
                          {t('tables.slotCount', { count: snapshot.slots.length })}
                        </span>
                      </CardAction>
                    </CardHeader>
                    <CardContent className={FMX_CARD_BODY_CLASS}>
                      <Table className={FMX_TABLE_CLASS}>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{t('tables.colAvail')}</TableHead>
                            <TableHead>{t('tables.colOffset')}</TableHead>
                            <TableHead>{t('tables.colSize')}</TableHead>
                            <TableHead>{t('tables.colPk')}</TableHead>
                            <TableHead>{t('tables.colComposer')}</TableHead>
                            <TableHead>{t('tables.colTitle')}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          <AnimatePresence initial={false}>
                            {snapshot.slots.map((slot, idx) => {
                              const isSelected = idx === selectedRowIdx;
                              const isHl = hlSlotOffsets.has(slot.offset);
                              const rowClass = fmxRowClass({
                                selected: isSelected,
                                deleted: slot.deleted,
                                matched: isHl && !slot.deleted,
                              });

                              return (
                                <motion.tr
                                  key={slot.id}
                                  id={`fmx-x-df-${slot.offset}`}
                                  layout={reduceMotion ? false : 'position'}
                                  initial={reduceMotion ? false : ROW_ENTER}
                                  animate={ROW_SETTLE}
                                  exit={reduceMotion ? undefined : ROW_EXIT}
                                  transition={rowSpring}
                                  data-slot="table-row"
                                  className={rowClass}
                                >
                                  <TableCell
                                    id={`fmx-x-av-${slot.offset}`}
                                    className={`${FMX_CELL_TOMBSTONE_CLASS} ltr-keep`}
                                  >
                                    <button
                                      type="button"
                                      className={FMX_ROW_BTN_CLASS}
                                      onClick={() => onSelectRow(idx)}
                                      aria-pressed={isSelected}
                                    >
                                      {slot.deleted ? (
                                        <span className={FMX_TOMBSTONE_CLASS}>
                                          {formatTombstone(slot.nextAvail, slot.size)}
                                        </span>
                                      ) : (
                                        <span className={FMX_LIVE_BADGE_CLASS}>
                                          <span className={FMX_LIVE_DOT_CLASS} aria-hidden="true" />
                                          {t('tables.statusLive')}
                                        </span>
                                      )}
                                    </button>
                                  </TableCell>
                                  <TableCell className="font-mono ltr-keep">{slot.offset}</TableCell>
                                  <TableCell className="font-mono ltr-keep">
                                    {slot.size}B
                                    {slot.internalWaste > 0 && (
                                      <span className={FMX_WASTE_TAG_CLASS} title={t('metrics.internalFrag')}>
                                        +{slot.internalWaste}
                                      </span>
                                    )}
                                    {split && idx === splitSlotIdx && (
                                      <span className={FMX_SPLIT_BAR_CLASS} dir="ltr" aria-hidden="true">
                                        <motion.span
                                          className={FMX_SPLIT_SEG_RECORD_CLASS}
                                          initial={false}
                                          animate={{ width: `${(split.recordBytes / Math.max(split.fromBytes, 1)) * 100}%` }}
                                          transition={rowSpring}
                                        />
                                        <motion.span
                                          className={split.policy === 'external'
                                            ? FMX_SPLIT_SEG_HOLE_CLASS
                                            : FMX_SPLIT_SEG_PAD_CLASS}
                                          initial={false}
                                          animate={{ width: `${(split.remainderBytes / Math.max(split.fromBytes, 1)) * 100}%` }}
                                          transition={rowSpring}
                                        />
                                      </span>
                                    )}
                                  </TableCell>
                                  <TableCell className="font-mono ltr-keep">
                                    {slot.deleted ? '—' : <strong>{slot.pk}</strong>}
                                  </TableCell>
                                  <TableCell>
                                    {slot.deleted ? (
                                      <span className={FMX_RECLAIMABLE_CLASS}>{t('tables.reclaimable')}</span>
                                    ) : (
                                      slot.composer
                                    )}
                                  </TableCell>
                                  <TableCell className={FMX_CELL_TITLE_CLASS}>
                                    {slot.deleted ? '' : slot.title}
                                  </TableCell>
                                </motion.tr>
                              );
                            })}
                          </AnimatePresence>
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  {/* Grouped Physical Byte Tape */}
                  <Card size="sm" className={FMX_CARD_CLASS}>
                    <CardHeader className={FMX_CARD_HEAD_CLASS}>
                      <CardTitle className={FMX_CARD_TITLE_CLASS}>{t('tape.title')}</CardTitle>
                      <CardAction>
                        <span className={`${FMX_CARD_META_CLASS} ltr-keep`}>
                          {t('tape.byteCount', {
                            count: snapshot.tape.length,
                            mode: t(`formats.${fieldMode}`),
                          })}
                        </span>
                      </CardAction>
                    </CardHeader>
                    <CardContent className={FMX_TAPE_WRAP_CLASS}>
                      <div className={`${FMX_TAPE_GROUPS_CLASS} ltr-keep`} dir="ltr">
                        {tapeGroups.map(({ slot, slotIndex, cells }) => {
                          const isSelected = slotIndex === selectedRowIdx;
                          const isActiveSlot = hlSlotOffsets.has(slot.offset);
                          return (
                            <div
                              key={slot.id}
                              className={fmxTapeGroupClass({
                                deleted: slot.deleted,
                                selected: isSelected,
                                active: isActiveSlot,
                              })}
                            >
                              <button
                                type="button"
                                className={FMX_TAPE_GROUP_HEAD_CLASS}
                                onClick={() => onSelectRow(slotIndex)}
                              >
                                <span className="font-mono">@{slot.offset}</span>
                                <span>
                                  {slot.deleted
                                    ? formatTombstone(slot.nextAvail, slot.size)
                                    : slot.pk}
                                </span>
                              </button>
                              <div className={FMX_TAPE_CELLS_CLASS}>
                                {cells.map((cell: import('../engine/encoding').TapeByte) => {
                                  const ioRank = ioOrderMap.get(cell.offset);
                                  const isIo = ioRank !== undefined;
                                  const isSpace = cell.ch === ' ';
                                  const displayCh = isSpace ? '␣' : cell.ch;
                                  return (
                                    <motion.span
                                      key={cell.offset}
                                      animate={isIo && !reduceMotion ? { y: [-3, -1] } : { y: 0 }}
                                      transition={
                                        isIo
                                          ? byteSweepTransition(ioRank, speed, reduceMotion)
                                          : { duration: 0.12 }
                                      }
                                      className={fmxBcellClass({ kind: cell.kind, isIo })}
                                    >
                                      <span className={isSpace ? FMX_BCELL_CH_SPACE_CLASS : FMX_BCELL_CH_CLASS}>
                                        {displayCh}
                                      </span>
                                      <span className={FMX_BCELL_OFF_CLASS}>{cell.offset}</span>
                                    </motion.span>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* RIGHT COLUMN: Primary Index -> Secondary Index -> Label ID List */}
                <div className={FMX_RIGHT_STACK_CLASS}>
                  {/* Top-Right: Primary Index */}
                  <Card size="sm" className={FMX_CARD_CLASS}>
                    <CardHeader className={FMX_CARD_HEAD_CLASS}>
                      <CardTitle className={FMX_CARD_TITLE_CLASS}>{t('tables.primaryTitle')}</CardTitle>
                      <CardAction>
                        <span className={`${FMX_CARD_META_CLASS} ltr-keep`}>
                          {t('tables.primaryMeta')}
                        </span>
                      </CardAction>
                    </CardHeader>
                    <CardContent className={FMX_CARD_BODY_CLASS}>
                      <Table className={FMX_TABLE_CLASS}>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{t('tables.colPrimaryKey')}</TableHead>
                            <TableHead>{t('tables.colOffset')}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {snapshot.primaryIndex.map((entry, idx) => {
                            const isHl = hlPks.has(entry.pk);
                            const bs = step?.binarySearch;
                            const isMid = bs?.mid === idx;
                            const isLo = bs?.lo === idx;
                            const isHi = bs?.hi === idx;
                            const inWindow = bs ? idx >= bs.lo && idx <= bs.hi : false;
                            return (
                              <motion.tr
                                key={entry.pk}
                                layout={reduceMotion ? false : 'position'}
                                transition={rowSpring}
                                data-slot="table-row"
                                className={fmxRowClass({
                                  active: isHl,
                                  windowed: inWindow && !isHl,
                                })}
                              >
                                <TableCell id={`fmx-x-pi-${entry.pk}`} className="font-mono ltr-keep">
                                  <button
                                    type="button"
                                    className={FMX_ROW_BTN_CLASS}
                                    onClick={() => onSelectByPk(entry.pk)}
                                  >
                                    <strong>{entry.pk}</strong>
                                    {(isLo || isMid || isHi) && (
                                      <span className={FMX_BS_TAGS_CLASS}>
                                        {isLo && <span className={FMX_BS_TAG_CLASS}>lo</span>}
                                        {isMid && <span className={FMX_BS_TAG_MID_CLASS}>mid</span>}
                                        {isHi && <span className={FMX_BS_TAG_CLASS}>hi</span>}
                                      </span>
                                    )}
                                  </button>
                                </TableCell>
                                <TableCell className="font-mono ltr-keep">{entry.offset}</TableCell>
                              </motion.tr>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  {/* Middle-Right: Secondary Index */}
                  <Card size="sm" className={FMX_CARD_CLASS}>
                    <CardHeader className={FMX_CARD_HEAD_CLASS}>
                      <CardTitle className={FMX_CARD_TITLE_CLASS}>{t('tables.secondaryTitle')}</CardTitle>
                      <CardAction>
                        <div className="flex flex-col items-end gap-1">
                          <ToggleGroup
                            type="single"
                            value={secondaryView}
                            onValueChange={(value) => {
                              if (value === 'linked' || value === 'flat') onSecondaryViewChange(value);
                            }}
                            variant="outline"
                            size="sm"
                            aria-label={t('tables.secondaryViewLabel')}
                          >
                            <ToggleGroupItem value="linked" className={FMX_TOGGLE_ITEM_CLASS}>
                              {t('tables.viewLinked')}
                            </ToggleGroupItem>
                            <ToggleGroupItem value="flat" className={FMX_TOGGLE_ITEM_CLASS}>
                              {t('tables.viewFlat')}
                            </ToggleGroupItem>
                          </ToggleGroup>
                          <span className={`${FMX_HINT_INLINE_CLASS} max-w-[190px]`}>
                            {t(`tables.hints.${secondaryView}`)}
                          </span>
                        </div>
                      </CardAction>
                    </CardHeader>
                    <CardContent className={FMX_CARD_BODY_CLASS}>
                      {secondaryView === 'linked' ? (
                        <Table className={FMX_TABLE_CLASS}>
                          <TableHeader>
                            <TableRow>
                              <TableHead>{t('tables.colComposer')}</TableHead>
                              <TableHead>{t('tables.colHeadPtr')}</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {snapshot.secIndexRows.map((row) => {
                              const isHl = hlSecKeys.has(row.secKey);
                              return (
                                <motion.tr
                                  key={row.secKey}
                                  id={`fmx-x-sec-${row.secKey}`}
                                  layout={reduceMotion ? false : 'position'}
                                  transition={rowSpring}
                                  data-slot="table-row"
                                  className={fmxRowClass({ matched: isHl })}
                                >
                                  <TableCell>
                                    <button
                                      type="button"
                                      className={FMX_ROW_BTN_CLASS}
                                      onClick={() => onSelectByComposer(row.secKey)}
                                    >
                                      <strong>{row.secKey}</strong>
                                    </button>
                                  </TableCell>
                                  <TableCell className="font-mono ltr-keep">#{row.headIdx}</TableCell>
                                </motion.tr>
                              );
                            })}
                          </TableBody>
                        </Table>
                      ) : (
                        <Table className={FMX_TABLE_CLASS}>
                          <TableHeader>
                            <TableRow>
                              <TableHead>{t('tables.colComposer')}</TableHead>
                              <TableHead>{t('tables.colRef')}</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {flatSecondaryRows.map((node) => {
                              const isStale = binding === 'late' && !livePkSet.has(node.pk);
                              const isHl = hlSecKeys.has(node.secKey);
                              return (
                                <TableRow
                                  key={`flat-${node.idx}`}
                                  className={fmxRowClass({ matched: isHl, deleted: isStale })}
                                >
                                  <TableCell>
                                    <button
                                      type="button"
                                      className={FMX_ROW_BTN_CLASS}
                                      onClick={() => onSelectByPk(node.pk)}
                                    >
                                      <strong>{node.secKey}</strong>
                                    </button>
                                  </TableCell>
                                  <TableCell className="font-mono ltr-keep">
                                    {node.ref}
                                    {isStale && (
                                      <span className={FMX_STALE_TAG_CLASS}>{t('tables.staleTag')}</span>
                                    )}
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      )}
                    </CardContent>
                  </Card>

                  {/* Bottom-Right: Label ID List (Inverted Linked List) */}
                  {secondaryView === 'linked' && (
                    <Card size="sm" className={FMX_CARD_CLASS}>
                      <CardHeader className={FMX_CARD_HEAD_CLASS}>
                        <CardTitle className={FMX_CARD_TITLE_CLASS}>{t('tables.labelListTitle')}</CardTitle>
                        <CardAction>
                          <span className={`${FMX_CARD_META_CLASS} ltr-keep`}>
                            {binding === 'late' ? t('tables.labelMetaLate') : t('tables.labelMetaEarly')}
                          </span>
                        </CardAction>
                        {/* Own row, so the lookup counter never squeezes the title. */}
                        <div className={FMX_CARD_BADGE_ROW_CLASS}>
                          <Badge variant="outline" className={FMX_HOP_BADGE_CLASS}>
                            {t('stage.hops', { hops: hopCount })}
                          </Badge>
                          {isRelocation && (binding === 'late'
                            ? (
                              <Badge variant="outline" className={FMX_EDIT_CHIP_CLASS}>
                                {t('stage.noEdits')}
                              </Badge>
                            )
                            : rewrites.length > 0 && (
                              <Badge variant="outline" className={FMX_SPLIT_CALLOUT_CLASS}>
                                {t('stage.rewriteFlash', { edits: rewrites.length })}
                              </Badge>
                            ))}
                        </div>
                      </CardHeader>
                      <CardContent className={FMX_CARD_BODY_CLASS}>
                        <Table className={FMX_TABLE_CLASS}>
                          <TableHeader>
                            <TableRow>
                              <TableHead>#</TableHead>
                              <TableHead>{t('tables.colRef')}</TableHead>
                              <TableHead>{t('tables.colNext')}</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {snapshot.labelList.map((node) => {
                              const isStale = (binding === 'late' && !livePkSet.has(node.pk))
                                || staleLabelIdxs.has(node.idx);
                              const isHl = hlLabelIdxs.has(node.idx);
                              const rewrite = rewriteByIdx.get(node.idx);
                              return (
                                <motion.tr
                                  key={node.idx}
                                  id={`fmx-x-lbl-${node.idx}`}
                                  layout={reduceMotion ? false : 'position'}
                                  transition={rowSpring}
                                  data-slot="table-row"
                                  className={fmxRowClass({
                                    deleted: isStale,
                                    matched: (isHl || Boolean(rewrite)) && !isStale,
                                  })}
                                >
                                  <TableCell className="font-mono ltr-keep">{node.idx}</TableCell>
                                  <TableCell className="font-mono ltr-keep">
                                    <button
                                      type="button"
                                      className={FMX_ROW_BTN_CLASS}
                                      onClick={() => onSelectByPk(node.pk)}
                                    >
                                      <motion.strong
                                        key={`${node.idx}-${node.ref}`}
                                        className="inline-block"
                                        initial={reduceMotion ? false : ODOMETER_ENTER}
                                        animate={ODOMETER_SETTLE}
                                        transition={flipSpring}
                                      >
                                        {node.ref}
                                      </motion.strong>
                                      {rewrite && (
                                        <span className={FMX_REWRITE_TAG_CLASS}>
                                          {rewrite.fromRef} →
                                        </span>
                                      )}
                                      {isStale && (
                                        <span className={FMX_STALE_TAG_CLASS}>{t('tables.staleTag')}</span>
                                      )}
                                    </button>
                                  </TableCell>
                                  <TableCell className="font-mono ltr-keep">{node.next}</TableCell>
                                </motion.tr>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>

              <UnifiedXarrowsLayer
                arrows={unifiedArrows}
                scrollRootRef={scrollRootRef}
                innerRef={innerRef}
                isRTL={isRTL}
                reduceMotion={reduceMotion}
                syncToken={xarrowSyncToken}
              />
            </Xwrapper>
          </div>
        </div>

        {/* Legend */}
        <div className={FMX_LEGEND_CLASS} aria-label={t('legend.ariaLabel')}>
          <span className={FMX_LEGEND_ITEM_CLASS}>
            <span className={`${FMX_LEGEND_LINE_CLASS} ${FMX_LEGEND_TONES.coral}`} aria-hidden="true" />
            {t('legend.avail')}
          </span>
          <span className={FMX_LEGEND_ITEM_CLASS}>
            <span className={`${FMX_LEGEND_LINE_CLASS} ${FMX_LEGEND_TONES.accent}`} aria-hidden="true" />
            {t('legend.primary')}
          </span>
          <span className={FMX_LEGEND_ITEM_CLASS}>
            <span className={`${FMX_LEGEND_LINE_CLASS} ${FMX_LEGEND_TONES.cobalt}`} aria-hidden="true" />
            {t('legend.secondary')}
          </span>
          <span className={FMX_LEGEND_ITEM_CLASS}>
            <span className={`${FMX_LEGEND_LINE_CLASS} ${FMX_LEGEND_TONES.sage}`} aria-hidden="true" />
            {t('legend.lookup')}
          </span>
        </div>
      </div>
    </section>
  );
}
