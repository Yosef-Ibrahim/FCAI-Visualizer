// @ts-check

import { useT } from '@/hooks/useT';
import SvgCameraViewport from '../../../shared/components/SvgCameraViewport';
import {
  DS_BASELINE_CLASS,
  DS_INDEX_CLASS,
  DS_POINTER_CLASS,
  DS_SCENE_EMPTY_CLASS,
  DS_TAG_CLASS,
  DS_VALUE_CLASS,
  stageCellClass,
} from '../dsxStyles';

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
export interface StackSceneProps {
  values: Array<string | number>;
  capacity: number;
  highlight?: number;
  compare?: number;
  found?: number;
}

export default function StackScene({ values, capacity, highlight = -1, compare = -1, found = -1 }: StackSceneProps) {
  const t = useT();
  const slots = Math.max(capacity, values.length);
  const height = slots * (SLOT_H + GAP) + 90;
  const width = 360;
  const baseX = 80;
  const baseY = height - 34;
  const top = values.length - 1;
  const spots = { highlight, compare, found };

  return (
    <SvgCameraViewport
      contentWidth={width}
      contentHeight={height}
      ariaLabel={t('dataStructures:visualizer.aria.stack', { count: values.length })}
    >
      <line className={DS_BASELINE_CLASS} x1={baseX - 30} y1={baseY + 8} x2={baseX + SLOT_W + 30} y2={baseY + 8} />

      {Array.from({ length: slots }, (_, index) => {
        const y = baseY - index * (SLOT_H + GAP) - SLOT_H;
        const value = values[index];
        const ghost = index >= values.length;
        return (
          <g key={index}>
            <rect
              className={stageCellClass(index, spots, ghost)}
              x={baseX}
              y={y}
              width={SLOT_W}
              height={SLOT_H}
              rx={6}
            />
            {!ghost && (
              <text className={DS_VALUE_CLASS} x={baseX + SLOT_W / 2} y={y + SLOT_H / 2 + 6} textAnchor="middle">
                {String(value)}
              </text>
            )}
            {!ghost && (
              <text className={DS_INDEX_CLASS} x={baseX - 10} y={y + SLOT_H / 2 + 4} textAnchor="end">
                {index}
              </text>
            )}
          </g>
        );
      })}

      {top >= 0 && (
        <g>
          <text className={DS_TAG_CLASS} x={baseX + SLOT_W + 14} y={baseY - top * (SLOT_H + GAP) - SLOT_H / 2 + 4}>
            {t('dataStructures:visualizer.labels.top')}
          </text>
          <line
            className={DS_POINTER_CLASS}
            x1={baseX + SLOT_W + 6}
            y1={baseY - top * (SLOT_H + GAP) - SLOT_H / 2}
            x2={baseX + SLOT_W + 16}
            y2={baseY - top * (SLOT_H + GAP) - SLOT_H / 2}
          />
        </g>
      )}

      {values.length === 0 && (
        <text className={DS_SCENE_EMPTY_CLASS} x={baseX + SLOT_W / 2} y={baseY - 30} textAnchor="middle">
          {t('dataStructures:visualizer.labels.empty')}
        </text>
      )}
    </SvgCameraViewport>
  );
}
