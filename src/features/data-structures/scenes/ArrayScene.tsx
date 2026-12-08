// @ts-check

import { useT } from '@/hooks/useT';
import SvgCameraViewport from '../../../shared/components/SvgCameraViewport';
import {
  DS_INDEX_CLASS,
  DS_SCENE_EMPTY_CLASS,
  DS_VALUE_CLASS,
  stageCellClass,
} from '../dsxStyles';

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
export interface ArraySceneProps {
  values: Array<string | number>;
  capacity: number;
  highlight?: number;
  compare?: number;
  found?: number;
}

export default function ArrayScene({ values, capacity, highlight = -1, compare = -1, found = -1 }: ArraySceneProps) {
  const t = useT();
  const total = Math.max(capacity, values.length);
  const visibleCount = Math.min(total, 60);
  const maxStart = Math.max(0, total - visibleCount);
  const start = highlight > 30 ? Math.min(Math.max(0, highlight - 20), maxStart) : 0;
  const items = Array.from({ length: visibleCount }, (_, position) => start + position);
  const width = Math.max(visibleCount * (CELL_W + GAP) + GAP, 460);
  const height = 190;
  const spots = { highlight, compare, found };

  return (
    <SvgCameraViewport
      contentWidth={width}
      contentHeight={height}
      ariaLabel={t('dataStructures:visualizer.aria.array', { count: values.length })}
    >
      {values.length === 0 && (
        <text className={DS_SCENE_EMPTY_CLASS} x={width / 2} y={height / 2} textAnchor="middle">
          {t('dataStructures:visualizer.labels.empty')}
        </text>
      )}

      {items.map((index) => {
        const x = GAP + (index - start) * (CELL_W + GAP);
        const value = values[index];
        const ghost = index >= values.length;
        return (
          <g key={index}>
            <text className={DS_INDEX_CLASS} x={x + CELL_W / 2} y={26} textAnchor="middle">
              {index}
            </text>
            <rect
              className={stageCellClass(index, spots, ghost)}
              x={x}
              y={40}
              width={CELL_W}
              height={CELL_H}
              rx={8}
            />
            {!ghost && (
              <text className={DS_VALUE_CLASS} x={x + CELL_W / 2} y={40 + CELL_H / 2 + 6} textAnchor="middle">
                {String(value)}
              </text>
            )}
            <text className={DS_INDEX_CLASS} x={x + CELL_W / 2} y={126} textAnchor="middle">
              {`0x${(index * 4).toString(16).toUpperCase().padStart(2, '0')}`}
            </text>
          </g>
        );
      })}
    </SvgCameraViewport>
  );
}
