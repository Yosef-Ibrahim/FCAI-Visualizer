// @ts-check

import { useT } from '@/hooks/useT';
import SvgCameraViewport from '../../../shared/components/SvgCameraViewport';
import {
  DS_BASELINE_CLASS,
  DS_SCENE_EMPTY_CLASS,
  DS_TAG_CLASS,
  DS_VALUE_CLASS,
  stageCellClass,
} from '../dsxStyles';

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
export interface QueueSceneProps {
  values: Array<string | number>;
  capacity: number;
  highlight?: number;
  compare?: number;
  found?: number;
}

export default function QueueScene({ values, capacity, highlight = -1, compare = -1, found = -1 }: QueueSceneProps) {
  const t = useT();
  const slots = Math.max(capacity, values.length);
  const width = Math.max(slots * (CELL_W + GAP) + GAP, 620);
  const height = 190;
  const rear = values.length - 1;
  const spots = { highlight, compare, found };

  return (
    <SvgCameraViewport
      contentWidth={width}
      contentHeight={height}
      ariaLabel={t('dataStructures:visualizer.aria.queue', { count: values.length })}
    >
      <line className={DS_BASELINE_CLASS} x1={GAP} y1={CENTER_Y} x2={width - GAP} y2={CENTER_Y} />

      {Array.from({ length: slots }, (_, index) => {
        const x = GAP + index * (CELL_W + GAP);
        const value = values[index];
        const ghost = index >= values.length;
        return (
          <g key={index}>
            <rect
              className={stageCellClass(index, spots, ghost)}
              x={x}
              y={CENTER_Y - CELL_H / 2}
              width={CELL_W}
              height={CELL_H}
              rx={CELL_H / 2}
            />
            {!ghost && (
              <text className={DS_VALUE_CLASS} x={x + CELL_W / 2} y={CENTER_Y + 6} textAnchor="middle">
                {String(value)}
              </text>
            )}
          </g>
        );
      })}

      {values.length > 0 && (
        <>
          <text className={DS_TAG_CLASS} x={GAP + CELL_W / 2} y={CENTER_Y - CELL_H / 2 - 14} textAnchor="middle">
            {t('dataStructures:visualizer.labels.front')}
          </text>
          <text
            className={DS_TAG_CLASS}
            x={GAP + rear * (CELL_W + GAP) + CELL_W / 2}
            y={CENTER_Y + CELL_H / 2 + 24}
            textAnchor="middle"
          >
            {t('dataStructures:visualizer.labels.rear')}
          </text>
        </>
      )}

      {values.length === 0 && (
        <text className={DS_SCENE_EMPTY_CLASS} x={width / 2} y={CENTER_Y - 70} textAnchor="middle">
          {t('dataStructures:visualizer.labels.empty')}
        </text>
      )}
    </SvgCameraViewport>
  );
}
