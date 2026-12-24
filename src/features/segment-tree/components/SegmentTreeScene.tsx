import { AnimatePresence, motion } from 'framer-motion';
import type { CSSProperties } from 'react';
import { formatMetricValue, metricOf } from '../engine/segmentTree';
import type { SegmentSnapshot, SegmentStep } from '../engine/segmentTree';
import type { SegmentLayout } from '../utils/segmentLayout';
import { SEGMENT_NODE_HEIGHT, SEGMENT_NODE_WIDTH } from '../utils/segmentLayout';
import { ENTER, LEAVE, SETTLE, motionFor } from '../../../shared/motion/sceneMotion';
import { useT } from '../../../hooks/useT';
import {
  STX_EDGE_BASE,
  STX_EDGE_PATH,
  STX_NODE_INDEX_CLASS,
  STX_NODE_PAD_CLASS,
  STX_NODE_RANGE_CLASS,
  STX_NODE_TAG_CLASS,
  STX_NODE_VALUE_CLASS,
  stxNodeRectClass,
} from '../stxStyles';

export interface SegmentTreeSceneProps {
  snapshot: SegmentSnapshot;
  layout: SegmentLayout;
  step: SegmentStep | null;
  speed: number;
  reduceMotion: boolean;
}

const HALF_W = SEGMENT_NODE_WIDTH / 2;
const HALF_H = SEGMENT_NODE_HEIGHT / 2;

export default function SegmentTreeScene({
  snapshot,
  layout,
  step,
  speed,
  reduceMotion,
}: SegmentTreeSceneProps) {
  const tt = useT('segmentTree');
  const roles = step?.roles ?? {
    path: [],
    current: null,
    visited: [],
    skipped: [],
    covered: [],
    partial: [],
    changed: [],
    pushed: null,
    tagged: null,
    target: null,
  };
  const path = new Set(roles.path);
  const edges: Array<{ id: string; from: { x: number; y: number }; to: { x: number; y: number }; isPath: boolean }> = [];
  for (let id = 1; id < snapshot.m; id += 1) {
    const node = snapshot.nodes[id];
    if (!node?.built) continue;
    for (const childId of [id * 2, id * 2 + 1]) {
      const child = snapshot.nodes[childId];
      if (!child?.built) continue;
      const from = layout.positions.get(id);
      const to = layout.positions.get(childId);
      if (!from || !to) continue;
      edges.push({
        id: `${id}:${childId}`,
        from,
        to,
        isPath: path.has(id) && path.has(childId),
      });
    }
  }
  const transition = motionFor(speed, reduceMotion);
  const builtNodes: number[] = [];
  for (let id = 1; id <= 2 * snapshot.m - 1; id += 1) {
    if (snapshot.nodes[id]?.built) builtNodes.push(id);
  }

  return (
    <g transform={`translate(${layout.originX} ${layout.originY})`}>
      <g aria-hidden="true">
        {edges.map((edge) => (
          <line
            key={edge.id}
            className={edge.isPath ? STX_EDGE_PATH : STX_EDGE_BASE}
            x1={edge.from.x}
            y1={edge.from.y}
            x2={edge.to.x}
            y2={edge.to.y}
          />
        ))}
      </g>
      <AnimatePresence initial={false}>
        {builtNodes.map((id) => {
          const node = snapshot.nodes[id];
          const position = layout.positions.get(id);
          if (!node || !position) return null;
          const style: CSSProperties & Record<`--${string}`, string> = {
            transformBox: 'fill-box',
            transformOrigin: 'center',
          };
          const value = formatMetricValue(snapshot.mode, metricOf(snapshot.mode, node));
          return (
            <motion.g
              key={id}
              initial={ENTER}
              animate={{ opacity: SETTLE.opacity, scale: SETTLE.scale, x: position.x, y: position.y }}
              exit={LEAVE}
              transition={transition}
              style={style}
            >
              <rect
                className={stxNodeRectClass(roles, id, node.lazy, node.padding)}
                x={-HALF_W}
                y={-HALF_H}
                width={SEGMENT_NODE_WIDTH}
                height={SEGMENT_NODE_HEIGHT}
                rx="10"
              />
              <text className={STX_NODE_INDEX_CLASS} x={HALF_W - 5} y={-HALF_H + 9}>
                {`#${id}`}
              </text>
              <text className={STX_NODE_RANGE_CLASS} y={-11}>
                {`[${node.l}, ${node.r}]`}
              </text>
              <text className={STX_NODE_VALUE_CLASS} y={2}>
                {value}
              </text>
              {node.lazy !== 0 ? (
                <text className={STX_NODE_TAG_CLASS} y={15}>
                  {tt('visualizer.lazyShort', { tag: node.lazy })}
                </text>
              ) : node.padding ? (
                <text className={STX_NODE_PAD_CLASS} y={15}>
                  {tt('visualizer.paddingShort')}
                </text>
              ) : null}
            </motion.g>
          );
        })}
      </AnimatePresence>
    </g>
  );
}
