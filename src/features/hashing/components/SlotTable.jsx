// @ts-check

import { useT } from '@/hooks/useT';
import SvgCameraViewport from '../../../shared/components/SvgCameraViewport.jsx';
import { SLOT_STATE } from '../engine/index.js';

const SLOT_W = 92;
const SLOT_H = 58;
const GAP = 16;
const PAD_X = 20;

/**
 * Chooses a near-square grid so a 37-slot table stays readable at any width.
 *
 * @param {number} count
 * @returns {number}
 */
function columnsFor(count) {
  return Math.max(1, Math.min(7, Math.ceil(Math.sqrt(count))));
}

/**
 * @param {number} index
 * @param {number} columns
 * @param {number} padTop
 * @returns {{ row: number, col: number, x: number, y: number }}
 */
function slotPosition(index, columns, padTop) {
  const row = Math.floor(index / columns);
  const col = index % columns;
  return {
    row,
    col,
    x: PAD_X + col * (SLOT_W + GAP),
    y: padTop + row * (SLOT_H + GAP),
  };
}

/**
 * Quadratic arc from one slot's top edge to another's. Geometry is derived from
 * the fixed grid, so no DOM measurement is needed.
 *
 * @param {number} fromIndex
 * @param {number} toIndex
 * @param {number} hop
 * @param {number} columns
 * @param {number} padTop
 * @returns {{ d: string, midX: number, midY: number }}
 */
function arcGeometry(fromIndex, toIndex, hop, columns, padTop) {
  const from = slotPosition(fromIndex, columns, padTop);
  const to = slotPosition(toIndex, columns, padTop);
  const ax = from.x + SLOT_W / 2;
  const bx = to.x + SLOT_W / 2;
  const ay = from.y;
  const by = to.y;
  const wraps = bx < ax;
  const lift = 26 + (hop % 3) * 10 + (wraps ? 26 : 0) + (ax === bx ? 42 : 0);
  const cy = Math.max(14, Math.min(ay, by) - lift);
  const cx = (ax + bx) / 2;
  return {
    d: `M ${ax} ${ay} Q ${cx} ${cy} ${bx} ${by}`,
    midX: 0.25 * ax + 0.5 * cx + 0.25 * bx,
    midY: 0.25 * ay + 0.5 * cy + 0.25 * by,
  };
}

/**
 * @param {{
 *   buckets: import('../engine/table.js').StepSnapshotBucket[],
 *   step: import('../engine/table.js').HashStep | null,
 * }} props
 */
export default function SlotTable({ buckets, step }) {
  const t = useT('hashing');
  const probePath = step?.probePath ?? [];
  const columns = columnsFor(buckets.length);
  const padTop = probePath.length > 1 ? 90 : 22;
  const activeIndex = step?.bucketIndex ?? null;
  const targetIndex = step?.targetIndex ?? null;
  const kind = step?.kind ?? '';

  /** @type {Map<number, number>} */
  const visitedOrder = new Map();
  probePath.forEach((slotIndex, order) => {
    if (!visitedOrder.has(slotIndex)) visitedOrder.set(slotIndex, order + 1);
  });

  const rows = Math.max(1, Math.ceil(buckets.length / columns));
  const width = PAD_X * 2 + columns * (SLOT_W + GAP);
  const height = padTop + rows * (SLOT_H + GAP) + 16;

  /** @param {{ index: number, state: string }} bucket */
  function statusClass(bucket) {
    const isActive = activeIndex === bucket.index;
    if (isActive && (kind === 'collision' || kind === 'cycle' || kind === 'full')) return ' is-collision';
    if (isActive && kind === 'delete') return ' is-deleted-action';
    if (isActive && (kind === 'insert' || kind === 'found' || kind === 'rehash-move')) return ' is-success';
    if (isActive && kind === 'tombstone') return ' is-tombstone-hit';
    if (isActive) return ' is-active';
    if (targetIndex === bucket.index && bucket.state === SLOT_STATE.DELETED) return ' is-remembered';
    if (visitedOrder.has(bucket.index)) return ' is-visited';
    return '';
  }

  return (
    <SvgCameraViewport
      contentWidth={width}
      contentHeight={height}
      ariaLabel={t('stageAria')}
    >
      <defs>
        <marker id="hx-arc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" className="hx-arc-marker" />
        </marker>
      </defs>

      {probePath.slice(0, -1).map((fromIndex, hopIndex) => {
        const geometry = arcGeometry(fromIndex, probePath[hopIndex + 1], hopIndex + 1, columns, padTop);
        const isLatest = hopIndex === probePath.length - 2;
        return (
          <g key={`arc-${hopIndex}`} className={`hx-arc${isLatest ? ' is-latest' : ''}`}>
            <path d={geometry.d} className="hx-arc__path" markerEnd="url(#hx-arc-arrow)" />
            <g transform={`translate(${geometry.midX.toFixed(1)} ${geometry.midY.toFixed(1)})`}>
              <rect x="-13" y="-9" width="26" height="18" rx="9" className="hx-arc__pill" />
              <text y="4" textAnchor="middle" className="hx-arc__label">#{hopIndex + 1}</text>
            </g>
          </g>
        );
      })}

      {buckets.map((bucket) => {
        const position = slotPosition(bucket.index, columns, padTop);
        const order = visitedOrder.get(bucket.index);
        const state = bucket.state.toLowerCase();
        const ariaLabel = bucket.state === SLOT_STATE.EMPTY
          ? t('stage.slotAriaEmpty', { index: bucket.index })
          : bucket.state === SLOT_STATE.DELETED
            ? t('stage.slotAriaDeleted', { index: bucket.index })
            : t('stage.slotAriaOccupied', { index: bucket.index, key: bucket.key });

        return (
          <g
            key={bucket.index}
            role="group"
            className={`hx-slot is-${state}${statusClass(bucket)}`}
            aria-label={ariaLabel}
          >
            <rect
              className="hx-slot__box"
              x={position.x}
              y={position.y}
              width={SLOT_W}
              height={SLOT_H}
              rx={10}
            />
            <text className="hx-slot__index" x={position.x + 9} y={position.y + 17}>
              [{bucket.index}]
            </text>
            {order !== undefined && (
              <text className="hx-slot__order" x={position.x + SLOT_W - 9} y={position.y + 17} textAnchor="end">
                #{order}
              </text>
            )}
            {bucket.state === SLOT_STATE.OCCUPIED && (
              <text className="hx-slot__key" x={position.x + SLOT_W / 2} y={position.y + SLOT_H / 2 + 9} textAnchor="middle">
                {String(bucket.key)}
              </text>
            )}
            {bucket.state === SLOT_STATE.EMPTY && (
              <text className="hx-slot__state" x={position.x + SLOT_W / 2} y={position.y + SLOT_H / 2 + 6} textAnchor="middle">
                {t('stage.slotEmpty')}
              </text>
            )}
            {bucket.state === SLOT_STATE.DELETED && (
              <text className="hx-slot__state" x={position.x + SLOT_W / 2} y={position.y + SLOT_H / 2 + 6} textAnchor="middle">
                {t('stage.slotDeleted')}
              </text>
            )}
          </g>
        );
      })}
    </SvgCameraViewport>
  );
}
