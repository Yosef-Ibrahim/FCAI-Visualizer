// @ts-check

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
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
import {
  ODOMETER_ENTER,
  ODOMETER_EXIT,
  ODOMETER_SETTLE,
  ROW_ENTER,
  ROW_EXIT,
  ROW_SETTLE,
  arrowDrawTransition,
  byteSweepTransition,
  odometerTransition,
  rowTransition,
} from '../utils/fileMotion.js';
import { formatTombstone, getAvailChain } from '../engine/index.js';

const TONE_COLOR = Object.freeze({
  coral: 'var(--fmx-coral)',
  accent: 'var(--accent)',
  cobalt: 'var(--fmx-cobalt)',
  sage: 'var(--fmx-sage)',
});

/**
 * Compute cubic-bezier SVG path data between two DOM elements inside `container`.
 *
 * @param {HTMLElement} container
 * @param {string} fromId
 * @param {string} toId
 * @param {'coral' | 'accent' | 'cobalt' | 'sage'} tone
 * @param {boolean} isRTL
 * @param {{ dashed?: boolean, opacity?: number, strokeWidth?: number, kind?: string }} [opts]
 */
function buildArrowSpec(container, fromId, toId, tone, isRTL, opts = {}) {
  const fromEl = container.querySelector(`[data-fmx-node="${CSS.escape(fromId)}"]`);
  const toEl = container.querySelector(`[data-fmx-node="${CSS.escape(toId)}"]`);
  if (!fromEl || !toEl) return null;

  const cRect = container.getBoundingClientRect();
  const r1 = fromEl.getBoundingClientRect();
  const r2 = toEl.getBoundingClientRect();

  const ox = cRect.left;
  const oy = cRect.top;
  const y1 = r1.top - oy + r1.height / 2;
  const y2 = r2.top - oy + r2.height / 2;

  let d;

  if (opts.kind === 'avail-header') {
    const startX = isRTL ? r1.right - ox - 18 : r1.left - ox + 18;
    const startY = r1.bottom - oy;
    const endX = isRTL ? r2.right - ox + 3 : r2.left - ox - 3;
    const ctrlX = isRTL ? Math.max(startX, endX) + 18 : Math.min(startX, endX) - 18;
    d = `M${startX},${startY} C${ctrlX},${(startY + y2) / 2} ${ctrlX},${y2} ${endX},${y2}`;
  } else if (opts.kind === 'avail-next') {
    const x1 = isRTL ? r1.right - ox : r1.left - ox;
    const x2 = isRTL ? r2.right - ox + 3 : r2.left - ox - 3;
    const bulge = isRTL ? Math.max(x1, x2) + 18 : Math.min(x1, x2) - 18;
    d = `M${x1},${y1} C${bulge},${y1} ${bulge},${y2} ${x2},${y2}`;
  } else if (fromId.startsWith('sec-') && toId.startsWith('lbl-')) {
    // Outer loop on the Index side (right in LTR, left in RTL)
    const x1 = isRTL ? r1.left - ox : r1.right - ox;
    const x2 = isRTL ? r2.left - ox - 3 : r2.right - ox + 3;
    const loopX = isRTL ? Math.min(x1, x2) - 18 : Math.max(x1, x2) + 18;
    d = `M${x1},${y1} C${loopX},${y1} ${loopX},${y2} ${x2},${y2}`;
  } else if (r1.left > r2.right + 8) {
    // Right-to-left across column gutter
    const x1 = r1.left - ox;
    const x2 = r2.right - ox + 3;
    const mid = (x1 + x2) / 2;
    d = `M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`;
  } else if (r2.left > r1.right + 8) {
    // Left-to-right across column gutter (RTL mirrored layout)
    const x1 = r1.right - ox;
    const x2 = r2.left - ox - 3;
    const mid = (x1 + x2) / 2;
    d = `M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`;
  } else {
    // Same column or vertically stacked mobile/tablet layout: route cleanly along inner gutter
    const x1 = isRTL ? r1.right - ox : r1.left - ox;
    const x2 = isRTL ? r2.right - ox + 3 : r2.left - ox - 3;
    const loopX = isRTL ? Math.max(x1, x2) + 16 : Math.min(x1, x2) - 16;
    d = `M${x1},${y1} C${loopX},${y1} ${loopX},${y2} ${x2},${y2}`;
  }

  return {
    key: `${opts.kind ?? 'step'}-${fromId}-${toId}-${tone}`,
    d,
    tone,
    dashed: Boolean(opts.dashed),
    opacity: opts.opacity ?? 1,
    strokeWidth: opts.strokeWidth ?? 2.2,
  };
}

/**
 * @param {{
 *   snapshot: {
 *     availHeader: number,
 *     syncOk: boolean,
 *     slots: Required<import('../engine/encoding.js').FileSlot>[],
 *     tape: import('../engine/encoding.js').TapeByte[],
 *     primaryIndex: import('../engine/presets.js').PrimaryIndexEntry[],
 *     secIndexRows: import('../engine/presets.js').SecondaryIndexRow[],
 *     labelList: import('../engine/presets.js').LabelListNode[],
 *     metrics: import('../engine/encoding.js').FileMetrics,
 *   },
 *   step: import('../engine/unifiedFileEngine.js').FileStep | null,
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
export default function UnifiedFileStage({
  snapshot,
  step,
  fieldMode,
  binding,
  secondaryView,
  selectedRowIdx,
  speed,
  onSecondaryViewChange,
  onSelectRow,
  onSelectByPk,
  onSelectByComposer,
}) {
  const t = useT('fileManagement');
  const { isRTL } = useLocale();
  const reduceMotion = Boolean(useReducedMotion());
  const rowSpring = useMemo(() => rowTransition(speed, reduceMotion), [speed, reduceMotion]);
  const flipSpring = useMemo(() => odometerTransition(speed, reduceMotion), [speed, reduceMotion]);

  const innerRef = useRef(/** @type {HTMLDivElement | null} */ (null));
  const [svgSize, setSvgSize] = useState({ width: 0, height: 0 });
  const [arrows, setArrows] = useState(/** @type {Array<{
    key: string,
    d: string,
    tone: 'coral' | 'accent' | 'cobalt' | 'sage',
    dashed: boolean,
    opacity: number,
    strokeWidth: number,
  }>} */ ([]));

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
  const ioOrderMap = useMemo(() => {
    const map = new Map();
    (step?.ioOffsets ?? []).forEach((offset, rank) => {
      map.set(offset, rank);
    });
    return map;
  }, [step]);

  // Group physical tape bytes by slotIndex for readable record boundaries
  const tapeGroups = useMemo(() => {
    /** @type {Map<number, import('../engine/encoding.js').TapeByte[]>} */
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

  const recomputeArrows = useCallback(() => {
    const container = innerRef.current;
    if (!container) return;

    const width = container.scrollWidth;
    const height = container.scrollHeight;
    setSvgSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));

    /** @type {typeof arrows} */
    const nextArrows = [];

    // 1. AVAIL LIST header -> first * slot -> next * slots
    let cur = snapshot.availHeader;
    const seen = new Set();
    if (cur !== -1) {
      const headArrow = buildArrowSpec(
        container,
        'avail-header',
        `av-${cur}`,
        'coral',
        isRTL,
        { dashed: true, strokeWidth: 2, kind: 'avail-header' },
      );
      if (headArrow) nextArrows.push(headArrow);
    }
    while (cur !== -1 && !seen.has(cur)) {
      seen.add(cur);
      const slot = snapshot.slots.find((item) => item.offset === cur && item.deleted);
      if (!slot || slot.nextAvail === -1) break;
      const chainArrow = buildArrowSpec(
        container,
        `av-${cur}`,
        `av-${slot.nextAvail}`,
        'coral',
        isRTL,
        { dashed: true, strokeWidth: 2, kind: 'avail-next' },
      );
      if (chainArrow) nextArrows.push(chainArrow);
      cur = slot.nextAvail;
    }

    // 2. Step-driven active arrows, or subtle structural arrows for selected row when idle
    const activeArrows = step?.arrows ?? [];
    if (activeArrows.length > 0) {
      for (const item of activeArrows) {
        if (secondaryView === 'flat' && (item.from.startsWith('lbl-') || item.to.startsWith('lbl-'))) {
          continue;
        }
        const built = buildArrowSpec(container, item.from, item.to, item.tone, isRTL, {
          strokeWidth: 2.4,
        });
        if (built) nextArrows.push(built);
      }
    } else {
      const selected = snapshot.slots[selectedRowIdx];
      if (selected && !selected.deleted) {
        const piToDf = buildArrowSpec(
          container,
          `pi-${selected.pk}`,
          `df-${selected.offset}`,
          'accent',
          isRTL,
          { opacity: 0.72, strokeWidth: 1.8, kind: 'idle' },
        );
        if (piToDf) nextArrows.push(piToDf);

        if (secondaryView === 'linked') {
          const secRow = snapshot.secIndexRows.find((row) => row.secKey === selected.composer);
          if (secRow && secRow.headIdx !== -1) {
            const secToLbl = buildArrowSpec(
              container,
              `sec-${selected.composer}`,
              `lbl-${secRow.headIdx}`,
              'cobalt',
              isRTL,
              { opacity: 0.72, strokeWidth: 1.8, kind: 'idle' },
            );
            if (secToLbl) nextArrows.push(secToLbl);
          }
        }
      }
    }

    setArrows(nextArrows);
  }, [snapshot, step, selectedRowIdx, secondaryView, isRTL]);

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const raf = window.requestAnimationFrame(recomputeArrows);
    return () => window.cancelAnimationFrame(raf);
  }, [recomputeArrows]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const container = innerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => {
      window.requestAnimationFrame(recomputeArrows);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [recomputeArrows]);

  const narration = step ? stepText(step) : t('stage.idleMessage');
  const tagLabel = step?.tagKey ? t(step.tagKey.replace(/^fileManagement:/, '')) : t('tags.ready');
  const ramBufferText = step?.ramBuffer || t('stage.ramIdle');

  return (
    <section className="fmx-stage" aria-label={t('stage.ariaLabel')}>
      <div className="fmx-step-banner" role="status" aria-live="polite">
        <p className="fmx-step-banner__msg">{narration}</p>
        <Badge variant="secondary" className="fmx-step-banner__tag">
          {tagLabel}
        </Badge>
      </div>

      <div className="fmx-canvas-wrap">
        <div className="fmx-canvas-scroll">
          <div className="fmx-canvas-inner" ref={innerRef}>
            {/* SVG Pointer Overlay */}
            <svg
              className="fmx-svg-overlay"
              width={svgSize.width}
              height={svgSize.height}
              viewBox={`0 0 ${Math.max(1, svgSize.width)} ${Math.max(1, svgSize.height)}`}
              aria-hidden="true"
            >
              <defs>
                {Object.entries(TONE_COLOR).map(([tone, color]) => (
                  <marker
                    key={tone}
                    id={`fmx-marker-${tone}`}
                    markerWidth="8"
                    markerHeight="8"
                    refX="7"
                    refY="4"
                    orient="auto"
                  >
                    <path d="M0,1 L7,4 L0,7 Z" fill={color} />
                  </marker>
                ))}
              </defs>
              <AnimatePresence>
                {arrows.map((arrow, hopIndex) => (
                  <motion.path
                    key={arrow.key}
                    d={arrow.d}
                    fill="none"
                    stroke={TONE_COLOR[arrow.tone]}
                    strokeWidth={arrow.strokeWidth}
                    strokeDasharray={arrow.dashed ? '5 3' : undefined}
                    markerEnd={`url(#fmx-marker-${arrow.tone})`}
                    initial={reduceMotion ? { opacity: arrow.opacity } : { pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: arrow.opacity }}
                    exit={{ opacity: 0 }}
                    transition={arrowDrawTransition(hopIndex, speed, reduceMotion)}
                  />
                ))}
              </AnimatePresence>
            </svg>

            {/* Top Status Row: AVAIL Header + RAM Buffer + Sync + Chain Summary */}
            <div className="fmx-status-row">
              <div className="fmx-status-group">
                <div className="fmx-avail-pill" data-fmx-node="avail-header">
                  <span className="fmx-avail-pill__key">{t('stage.availHeader')}</span>
                  <span className="fmx-avail-pill__val ltr-keep">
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
                      ? 'fmx-chip fmx-chip--ram-active'
                      : 'fmx-chip'
                  }
                >
                  <span>{t('stage.ramBuffer')}</span>
                  <AnimatePresence mode="popLayout" initial={false}>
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
                  className={snapshot.syncOk ? 'fmx-chip fmx-chip--sage' : 'fmx-chip fmx-chip--coral'}
                >
                  <span>{t('stage.syncLabel')}</span>
                  <strong>{snapshot.syncOk ? t('stage.synced') : t('stage.dirty')}</strong>
                </Badge>
              </div>

              <Badge variant="outline" className="fmx-chip fmx-chip--cobalt">
                <span>{t('stage.availChain')}</span>
                <strong className="ltr-keep">
                  {availChain.length
                    ? `${availChain.map((n) => `${n.offset}(${n.size}B)`).join(' → ')} → -1`
                    : t('stage.availEmpty')}
                </strong>
              </Badge>
            </div>

            {/* 2-Column Linked Grid: [Data File + Byte Tape] | [Primary -> Secondary -> Label ID List] */}
            <div className="fmx-linked-grid">
              {/* LEFT COLUMN: Data File + Physical Byte Tape */}
              <div className="fmx-left-stack">
                <Card size="sm" className="fmx-card">
                  <CardHeader className="fmx-card__head">
                    <CardTitle className="fmx-card__title">{t('tables.dataFileTitle')}</CardTitle>
                    <CardAction>
                      <span className="fmx-card__meta ltr-keep">
                        {t('tables.slotCount', { count: snapshot.slots.length })}
                      </span>
                    </CardAction>
                  </CardHeader>
                  <CardContent className="fmx-card__body">
                    <Table className="fmx-table">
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
                            const rowClass = [
                              'fmx-row',
                              isSelected ? 'is-selected' : '',
                              slot.deleted ? 'is-deleted' : '',
                              isHl ? (slot.deleted ? 'is-active' : 'is-match') : '',
                            ].filter(Boolean).join(' ');

                            return (
                              <motion.tr
                                key={slot.id}
                                layout={reduceMotion ? false : 'position'}
                                initial={reduceMotion ? false : ROW_ENTER}
                                animate={ROW_SETTLE}
                                exit={reduceMotion ? undefined : ROW_EXIT}
                                transition={rowSpring}
                                data-slot="table-row"
                                data-fmx-node={`df-${slot.offset}`}
                                className={rowClass}
                              >
                                <TableCell
                                  className="fmx-cell-tombstone ltr-keep"
                                  data-fmx-node={`av-${slot.offset}`}
                                >
                                  <button
                                    type="button"
                                    className="fmx-row-btn"
                                    onClick={() => onSelectRow(idx)}
                                    aria-pressed={isSelected}
                                  >
                                    {slot.deleted ? (
                                      <span className="fmx-tombstone">
                                        {formatTombstone(slot.nextAvail, slot.size)}
                                      </span>
                                    ) : (
                                      <span className="fmx-live-badge">
                                        <span className="fmx-live-dot" aria-hidden="true" />
                                        {t('tables.statusLive')}
                                      </span>
                                    )}
                                  </button>
                                </TableCell>
                                <TableCell className="font-mono ltr-keep">{slot.offset}</TableCell>
                                <TableCell className="font-mono ltr-keep">
                                  {slot.size}B
                                  {slot.internalWaste > 0 && (
                                    <span className="fmx-waste-tag" title={t('metrics.internalFrag')}>
                                      +{slot.internalWaste}
                                    </span>
                                  )}
                                </TableCell>
                                <TableCell className="font-mono ltr-keep">
                                  {slot.deleted ? '—' : <strong>{slot.pk}</strong>}
                                </TableCell>
                                <TableCell>
                                  {slot.deleted ? (
                                    <span className="fmx-reclaimable">{t('tables.reclaimable')}</span>
                                  ) : (
                                    slot.composer
                                  )}
                                </TableCell>
                                <TableCell className="fmx-cell-title">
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
                <Card size="sm" className="fmx-card">
                  <CardHeader className="fmx-card__head">
                    <CardTitle className="fmx-card__title">{t('tape.title')}</CardTitle>
                    <CardAction>
                      <span className="fmx-card__meta ltr-keep">
                        {t('tape.byteCount', {
                          count: snapshot.tape.length,
                          mode: t(`formats.${fieldMode}`),
                        })}
                      </span>
                    </CardAction>
                  </CardHeader>
                  <CardContent className="fmx-tape-wrap">
                    <div className="fmx-tape-groups ltr-keep" dir="ltr">
                      {tapeGroups.map(({ slot, slotIndex, cells }) => {
                        const isSelected = slotIndex === selectedRowIdx;
                        const isActiveSlot = hlSlotOffsets.has(slot.offset);
                        return (
                          <div
                            key={slot.id}
                            className={[
                              'fmx-tape-group',
                              slot.deleted ? 'is-deleted' : '',
                              isSelected ? 'is-selected' : '',
                              isActiveSlot ? 'is-active' : '',
                            ].filter(Boolean).join(' ')}
                          >
                            <button
                              type="button"
                              className="fmx-tape-group__head"
                              onClick={() => onSelectRow(slotIndex)}
                            >
                              <span className="font-mono">@{slot.offset}</span>
                              <span>
                                {slot.deleted
                                  ? formatTombstone(slot.nextAvail, slot.size)
                                  : slot.pk}
                              </span>
                            </button>
                            <div className="fmx-tape-cells">
                              {cells.map((cell) => {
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
                                    className={[
                                      'fmx-bcell',
                                      `kind-${cell.kind}`,
                                      isSpace ? 'kind-space' : '',
                                      isIo ? 'kind-io' : '',
                                    ].filter(Boolean).join(' ')}
                                  >
                                    <span className="fmx-bcell__ch">{displayCh}</span>
                                    <span className="fmx-bcell__off">{cell.offset}</span>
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
              <div className="fmx-right-stack">
                {/* Top-Right: Primary Index */}
                <Card size="sm" className="fmx-card">
                  <CardHeader className="fmx-card__head">
                    <CardTitle className="fmx-card__title">{t('tables.primaryTitle')}</CardTitle>
                    <CardAction>
                      <span className="fmx-card__meta ltr-keep">{t('tables.primaryMeta')}</span>
                    </CardAction>
                  </CardHeader>
                  <CardContent className="fmx-card__body">
                    <Table className="fmx-table">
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
                              data-fmx-node={`pi-${entry.pk}`}
                              className={[
                                'fmx-row',
                                isHl ? 'is-active' : '',
                                inWindow && !isHl ? 'is-window' : '',
                              ].filter(Boolean).join(' ')}
                            >
                              <TableCell className="font-mono ltr-keep">
                                <button
                                  type="button"
                                  className="fmx-row-btn"
                                  onClick={() => onSelectByPk(entry.pk)}
                                >
                                  <strong>{entry.pk}</strong>
                                  {(isLo || isMid || isHi) && (
                                    <span className="fmx-bs-tags">
                                      {isLo && <span className="fmx-bs-tag">lo</span>}
                                      {isMid && <span className="fmx-bs-tag is-mid">mid</span>}
                                      {isHi && <span className="fmx-bs-tag">hi</span>}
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
                <Card size="sm" className="fmx-card">
                  <CardHeader className="fmx-card__head">
                    <CardTitle className="fmx-card__title">{t('tables.secondaryTitle')}</CardTitle>
                    <CardAction>
                      <ToggleGroup
                        type="single"
                        value={secondaryView}
                        onValueChange={(value) => {
                          if (value === 'linked' || value === 'flat') onSecondaryViewChange(value);
                        }}
                        variant="outline"
                        size="sm"
                        className="fmx-mini-toggle"
                        aria-label={t('tables.secondaryViewLabel')}
                      >
                        <ToggleGroupItem value="linked" className="fmx-mini-toggle__item">
                          {t('tables.viewLinked')}
                        </ToggleGroupItem>
                        <ToggleGroupItem value="flat" className="fmx-mini-toggle__item">
                          {t('tables.viewFlat')}
                        </ToggleGroupItem>
                      </ToggleGroup>
                    </CardAction>
                  </CardHeader>
                  <CardContent className="fmx-card__body">
                    {secondaryView === 'linked' ? (
                      <Table className="fmx-table">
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
                                layout={reduceMotion ? false : 'position'}
                                transition={rowSpring}
                                data-slot="table-row"
                                data-fmx-node={`sec-${row.secKey}`}
                                className={['fmx-row', isHl ? 'is-match' : ''].filter(Boolean).join(' ')}
                              >
                                <TableCell>
                                  <button
                                    type="button"
                                    className="fmx-row-btn"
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
                      <Table className="fmx-table">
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
                                className={[
                                  'fmx-row',
                                  isHl ? 'is-match' : '',
                                  isStale ? 'is-deleted' : '',
                                ].filter(Boolean).join(' ')}
                              >
                                <TableCell>
                                  <button
                                    type="button"
                                    className="fmx-row-btn"
                                    onClick={() => onSelectByPk(node.pk)}
                                  >
                                    <strong>{node.secKey}</strong>
                                  </button>
                                </TableCell>
                                <TableCell className="font-mono ltr-keep">
                                  {node.ref}
                                  {isStale && (
                                    <span className="fmx-stale-tag">{t('tables.staleTag')}</span>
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
                  <Card size="sm" className="fmx-card">
                    <CardHeader className="fmx-card__head">
                      <CardTitle className="fmx-card__title">{t('tables.labelListTitle')}</CardTitle>
                      <CardAction>
                        <span className="fmx-card__meta ltr-keep">
                          {binding === 'late' ? t('tables.labelMetaLate') : t('tables.labelMetaEarly')}
                        </span>
                      </CardAction>
                    </CardHeader>
                    <CardContent className="fmx-card__body">
                      <Table className="fmx-table">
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
                            return (
                              <motion.tr
                                key={node.idx}
                                layout={reduceMotion ? false : 'position'}
                                transition={rowSpring}
                                data-slot="table-row"
                                data-fmx-node={`lbl-${node.idx}`}
                                className={[
                                  'fmx-row',
                                  isStale ? 'is-deleted' : '',
                                  isHl && !isStale ? 'is-match' : '',
                                ].filter(Boolean).join(' ')}
                              >
                                <TableCell className="font-mono ltr-keep">{node.idx}</TableCell>
                                <TableCell className="font-mono ltr-keep">
                                  <button
                                    type="button"
                                    className="fmx-row-btn"
                                    onClick={() => onSelectByPk(node.pk)}
                                  >
                                    <strong>{node.ref}</strong>
                                    {isStale && (
                                      <span className="fmx-stale-tag">{t('tables.staleTag')}</span>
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
          </div>
        </div>

        {/* Legend */}
        <div className="fmx-legend" aria-label={t('legend.ariaLabel')}>
          <span className="fmx-legend__item">
            <span className="fmx-legend__line is-coral" aria-hidden="true" />
            {t('legend.avail')}
          </span>
          <span className="fmx-legend__item">
            <span className="fmx-legend__line is-accent" aria-hidden="true" />
            {t('legend.primary')}
          </span>
          <span className="fmx-legend__item">
            <span className="fmx-legend__line is-cobalt" aria-hidden="true" />
            {t('legend.secondary')}
          </span>
          <span className="fmx-legend__item">
            <span className="fmx-legend__line is-sage" aria-hidden="true" />
            {t('legend.lookup')}
          </span>
        </div>
      </div>
    </section>
  );
}
