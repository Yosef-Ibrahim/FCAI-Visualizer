// @ts-check

import { useT } from '@/hooks/useT';
import SvgCameraViewport from '../../../shared/components/SvgCameraViewport.jsx';

const CELL_W = 58;
const CELL_H = 60;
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
export default function ArrayScene({ values, capacity, highlight = -1, compare = -1, found = -1 }) {
  const t = useT();
  const total = Math.max(capacity, values.length);
  const visibleCount = Math.min(total, 60);
  const maxStart = Math.max(0, total - visibleCount);
  const start = highlight > 30 ? Math.min(Math.max(0, highlight - 20), maxStart) : 0;
  const items = Array.from({ length: visibleCount }, (_, position) => start + position);
  const width = Math.max(visibleCount * (CELL_W + GAP) + GAP, 460);
  const height = 190;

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
      ariaLabel={t('dataStructures:visualizer.aria.array', { count: values.length })}
    >
      {values.length === 0 && (
        <text className="dsx-scene-empty" x={width / 2} y={height / 2} textAnchor="middle">
          {t('dataStructures:visualizer.labels.empty')}
        </text>
      )}

      {items.map((index) => {
        const x = GAP + (index - start) * (CELL_W + GAP);
        const value = values[index];
        const ghost = index >= values.length;
        return (
          <g key={index}>
            <text className="dsx-index" x={x + CELL_W / 2} y={26} textAnchor="middle">
              {index}
            </text>
            <rect
              className={`${classFor(index)}${ghost ? ' is-ghost' : ''}`}
              x={x}
              y={40}
              width={CELL_W}
              height={CELL_H}
              rx={8}
            />
            {!ghost && (
              <text className="dsx-value" x={x + CELL_W / 2} y={40 + CELL_H / 2 + 6} textAnchor="middle">
                {String(value)}
              </text>
            )}
            <text className="dsx-address" x={x + CELL_W / 2} y={126} textAnchor="middle">
              {`0x${(index * 4).toString(16).toUpperCase().padStart(2, '0')}`}
            </text>
          </g>
        );
      })}
    </SvgCameraViewport>
  );
}
