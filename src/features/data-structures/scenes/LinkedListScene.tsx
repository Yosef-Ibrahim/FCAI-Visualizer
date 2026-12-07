// @ts-check

import { useT } from '@/hooks/useT';
import SvgCameraViewport from '../../../shared/components/SvgCameraViewport';
import {
  DS_DIVIDER_CLASS,
  DS_EDGE_CLASS,
  DS_EDGE_RETURN_CLASS,
  DS_INDEX_CLASS,
  DS_SCENE_EMPTY_CLASS,
  DS_SLOT_CLASS,
  DS_TAG_CLASS,
  DS_VALUE_CLASS,
  stageCellClass,
} from '../dsxStyles';

const NODE_H = 56;
const GAP = 22;

/**
 * @param {{
 *   values: unknown[],
 *   variant: string,
 *   highlight?: number,
 *   compare?: number,
 *   found?: number,
 * }} props
 */
export interface LinkedListSceneProps {
  values: Array<string | number>;
  variant: string;
  highlight?: number;
  compare?: number;
  found?: number;
}

export default function LinkedListScene({ values, variant, highlight = -1, compare = -1, found = -1 }: LinkedListSceneProps) {
  const t = useT();
  const doubly = variant === 'doubly';
  const nodeW = doubly ? 92 : 74;
  const width = Math.max(values.length * (nodeW + GAP) + GAP + 30, 440);
  const height = variant === 'circular' ? 230 : 190;
  const nodeY = 66;
  const centerY = nodeY + NODE_H / 2;
  const last = values.length - 1;
  const spots = { highlight, compare, found };

  const xOf = (index: number) => GAP + index * (nodeW + GAP);

  return (
    <SvgCameraViewport
      contentWidth={width}
      contentHeight={height}
      ariaLabel={t('dataStructures:visualizer.aria.list', { count: values.length })}
    >
      <defs>
        <marker id="dsx-arrow-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-subtle)" />
        </marker>
      </defs>

      {Array.from({ length: Math.max(0, last) }, (_, index) => {
        const x1 = xOf(index) + nodeW;
        const x2 = xOf(index + 1);
        return (
          <g key={`edge-${index}`}>
            {doubly && (
              <line className={DS_EDGE_CLASS} x1={x2} y1={centerY + 11} x2={x1} y2={centerY + 11} markerEnd="url(#dsx-arrow-head)" />
            )}
            <line
              className={DS_EDGE_CLASS}
              x1={x1}
              y1={doubly ? centerY - 11 : centerY}
              x2={x2}
              y2={doubly ? centerY - 11 : centerY}
              markerEnd="url(#dsx-arrow-head)"
            />
          </g>
        );
      })}

      {variant === 'circular' && values.length > 1 && (
        <path
          className={DS_EDGE_RETURN_CLASS}
          d={`M ${xOf(last) + nodeW / 2} ${nodeY + NODE_H} C ${xOf(last) + nodeW / 2} ${height - 30}, ${xOf(0) + nodeW / 2} ${height - 30}, ${xOf(0) + nodeW / 2} ${nodeY + NODE_H}`}
          markerEnd="url(#dsx-arrow-head)"
        />
      )}

      {values.map((value, index) => {
        const x = xOf(index);
        return (
          <g key={index}>
            <rect className={stageCellClass(index, spots)} x={x} y={nodeY} width={nodeW} height={NODE_H} rx={8} />
            {doubly && (
              <>
                <line className={DS_DIVIDER_CLASS} x1={x + 22} y1={nodeY} x2={x + 22} y2={nodeY + NODE_H} />
                <text className={DS_SLOT_CLASS} x={x + 11} y={centerY + 4} textAnchor="middle">p</text>
              </>
            )}
            <line className={DS_DIVIDER_CLASS} x1={x + nodeW - 22} y1={nodeY} x2={x + nodeW - 22} y2={nodeY + NODE_H} />
            <text className={DS_SLOT_CLASS} x={x + nodeW - 11} y={centerY + 4} textAnchor="middle">n</text>
            <text
              className={DS_VALUE_CLASS}
              x={x + (nodeW - 22) / 2 + (doubly ? 11 : 0)}
              y={centerY + 6}
              textAnchor="middle"
            >
              {String(value)}
            </text>
            <text className={DS_INDEX_CLASS} x={x + nodeW / 2} y={nodeY + NODE_H + 20} textAnchor="middle">
              {index}
            </text>
          </g>
        );
      })}

      {values.length > 0 && (
        <>
          <text className={DS_TAG_CLASS} x={xOf(0) + nodeW / 2} y={nodeY - 14} textAnchor="middle">
            {t('dataStructures:visualizer.labels.head')}
          </text>
          {variant !== 'circular' && (
            <text className={DS_TAG_CLASS} x={xOf(last) + nodeW / 2} y={nodeY + NODE_H + 42} textAnchor="middle">
              {t('dataStructures:visualizer.labels.tail')}
            </text>
          )}
        </>
      )}

      {values.length === 0 && (
        <text className={DS_SCENE_EMPTY_CLASS} x={width / 2} y={centerY} textAnchor="middle">
          {t('dataStructures:visualizer.labels.empty')}
        </text>
      )}
    </SvgCameraViewport>
  );
}
