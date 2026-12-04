// @ts-check

import { useT } from '@/hooks/useT';
import SvgCameraViewport from '../../../shared/components/SvgCameraViewport.jsx';

const SLOT_W = 156;
const SLOT_H = 44;
const GAP = 7;

/**
 * @param {{
 *   values: unknown[],
 *   capacity: number,
 *   highlight?: number,
 *   compare?: number,
 *   found?: number,
 * }} props
 */
export default function StackScene({ values, capacity, highlight = -1, compare = -1, found = -1 }) {
  const t = useT();
  const slots = Math.max(capacity, values.length);
  const height = slots * (SLOT_H + GAP) + 90;
  const width = 360;
  const baseX = 80;
  const baseY = height - 34;
  const top = values.length - 1;

  const classFor = (index) => {
    if (index === found) return 'dsx-cell is-found';
    if (index === compare) return 'dsx-cell is-compare';
    if (index === highlight) return 'dsx-cell is-active';
    return 'dsx-cell';
  };

  return (
    <SvgCameraViewport
      contentWidth={width}
      contentHeight={height}
      ariaLabel={t('dataStructures:visualizer.aria.stack', { count: values.length })}
    >
      <line className="dsx-baseline" x1={baseX - 30} y1={baseY + 8} x2={baseX + SLOT_W + 30} y2={baseY + 8} />

      {Array.from({ length: slots }, (_, index) => {
        const y = baseY - index * (SLOT_H + GAP) - SLOT_H;
        const value = values[index];
        const ghost = index >= values.length;
        return (
          <g key={index}>
            <rect
              className={`${classFor(index)}${ghost ? ' is-ghost' : ''}`}
              x={baseX}
              y={y}
              width={SLOT_W}
              height={SLOT_H}
              rx={6}
            />
            {!ghost && (
              <text className="dsx-value" x={baseX + SLOT_W / 2} y={y + SLOT_H / 2 + 6} textAnchor="middle">
                {String(value)}
              </text>
            )}
            {!ghost && (
              <text className="dsx-index" x={baseX - 10} y={y + SLOT_H / 2 + 4} textAnchor="end">
                {index}
              </text>
            )}
          </g>
        );
      })}

      {top >= 0 && (
        <g>
          <text className="dsx-tag" x={baseX + SLOT_W + 14} y={baseY - top * (SLOT_H + GAP) - SLOT_H / 2 + 4}>
            {t('dataStructures:visualizer.labels.top')}
          </text>
          <line
            className="dsx-pointer"
            x1={baseX + SLOT_W + 6}
            y1={baseY - top * (SLOT_H + GAP) - SLOT_H / 2}
            x2={baseX + SLOT_W + 16}
            y2={baseY - top * (SLOT_H + GAP) - SLOT_H / 2}
          />
        </g>
      )}

      {values.length === 0 && (
        <text className="dsx-scene-empty" x={baseX + SLOT_W / 2} y={baseY - 30} textAnchor="middle">
          {t('dataStructures:visualizer.labels.empty')}
        </text>
      )}
    </SvgCameraViewport>
  );
}
