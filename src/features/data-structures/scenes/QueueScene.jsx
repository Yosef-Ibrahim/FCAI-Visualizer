// @ts-check

import { useT } from '@/hooks/useT';
import SvgCameraViewport from '../../../shared/components/SvgCameraViewport.jsx';

const CELL_W = 64;
const CELL_H = 64;
const GAP = 16;
const CENTER_Y = 84;

/**
 * @param {{
 *   values: unknown[],
 *   capacity: number,
 *   highlight?: number,
 *   compare?: number,
 *   found?: number,
 * }} props
 */
export default function QueueScene({ values, capacity, highlight = -1, compare = -1, found = -1 }) {
  const t = useT();
  const slots = Math.max(capacity, values.length);
  const width = Math.max(slots * (CELL_W + GAP) + GAP, 620);
  const height = 190;
  const rear = values.length - 1;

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
      ariaLabel={t('dataStructures:visualizer.aria.queue', { count: values.length })}
    >
      <line className="dsx-baseline" x1={GAP} y1={CENTER_Y} x2={width - GAP} y2={CENTER_Y} />

      {Array.from({ length: slots }, (_, index) => {
        const x = GAP + index * (CELL_W + GAP);
        const value = values[index];
        const ghost = index >= values.length;
        return (
          <g key={index}>
            <rect
              className={`${classFor(index)}${ghost ? ' is-ghost' : ''}`}
              x={x}
              y={CENTER_Y - CELL_H / 2}
              width={CELL_W}
              height={CELL_H}
              rx={CELL_H / 2}
            />
            {!ghost && (
              <text className="dsx-value" x={x + CELL_W / 2} y={CENTER_Y + 6} textAnchor="middle">
                {String(value)}
              </text>
            )}
          </g>
        );
      })}

      {values.length > 0 && (
        <>
          <text className="dsx-tag" x={GAP + CELL_W / 2} y={CENTER_Y - CELL_H / 2 - 14} textAnchor="middle">
            {t('dataStructures:visualizer.labels.front')}
          </text>
          <text
            className="dsx-tag"
            x={GAP + rear * (CELL_W + GAP) + CELL_W / 2}
            y={CENTER_Y + CELL_H / 2 + 24}
            textAnchor="middle"
          >
            {t('dataStructures:visualizer.labels.rear')}
          </text>
        </>
      )}

      {values.length === 0 && (
        <text className="dsx-scene-empty" x={width / 2} y={CENTER_Y - 70} textAnchor="middle">
          {t('dataStructures:visualizer.labels.empty')}
        </text>
      )}
    </SvgCameraViewport>
  );
}
