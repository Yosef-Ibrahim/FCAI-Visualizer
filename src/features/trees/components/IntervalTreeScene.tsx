import { AnimatePresence, motion } from 'framer-motion';
import type { CSSProperties } from 'react';
import { intervalId, intervalLabel } from '../engine/intervalTree';
import type { IntervalTreeNode, IntervalTreeStep } from '../engine/intervalTree';
import type { TreeNodePosition } from '../../../shared/layout/treeLayout';
import type { TreeSceneLayout } from '../utils/treeLayouts';
import { ENTER, LEAVE, SETTLE, motionFor } from '../../../shared/motion/sceneMotion';
import { useT } from '../../../hooks/useT';
import {
  TX_INTERVAL_HEIGHT_CLASS,
  TX_INTERVAL_MAX_CLASS,
  TX_INTERVAL_RANGE_CLASS,
  txEdgeClass,
  txIntervalRectClass,
} from '../txStyles';

function collectNodes(root: IntervalTreeNode | null, out: IntervalTreeNode[] = []): IntervalTreeNode[] {
  if (!root) return out;
  out.push(root);
  collectNodes(root.left, out);
  collectNodes(root.right, out);
  return out;
}

function collectDepths(
  root: IntervalTreeNode | null,
  depth = 0,
  out: Map<string, number> = new Map(),
): Map<string, number> {
  if (!root) return out;
  out.set(intervalId(root.interval), depth);
  collectDepths(root.left, depth + 1, out);
  collectDepths(root.right, depth + 1, out);
  return out;
}

function nodeFlags(step: IntervalTreeStep | null, node: IntervalTreeNode): string[] {
  const id = intervalId(node.interval);
  const roles = step?.roles ?? {};
  const flags: string[] = [];
  if (roles.path?.includes(id)) flags.push('is-path');
  if (roles.current === id) flags.push('is-current');
  if (roles.target === id) flags.push('is-target');
  if (roles.matched?.includes(id)) flags.push('is-matched');
  if (step && ['insert', 'delete', 'rotate-left', 'rotate-right', 'recolor'].includes(step.kind)
    && (roles.current === id || step.involved?.includes(id))) {
    flags.push('is-changed');
  }
  return flags;
}

export interface IntervalTreeSceneProps {
  root: IntervalTreeNode | null;
  layout: TreeSceneLayout;
  step: IntervalTreeStep | null;
  speed: number;
  reduceMotion: boolean;
}

export default function IntervalTreeScene({ root, layout, step, speed, reduceMotion }: IntervalTreeSceneProps) {
  const t = useT('trees');
  const nodes = collectNodes(root);
  const depths = collectDepths(root);
  const path = new Set((step?.roles?.path ?? []).map(String));
  const edges: Array<{ id: string; from: TreeNodePosition; to: TreeNodePosition; isPath: boolean }> = [];
  for (const entry of layout.nodes) {
    const from = layout.positions.get(entry.id);
    for (const childId of [entry.left, entry.right]) {
      if (childId === undefined || childId === null) continue;
      const to = layout.positions.get(childId);
      if (from && to) {
        edges.push({
          id: `${entry.id}:${childId}`,
          from,
          to,
          isPath: path.has(String(entry.id)) && path.has(String(childId)),
        });
      }
    }
  }
  const transition = motionFor(speed, reduceMotion);

  return (
    <g transform={`translate(${layout.originX} ${layout.originY})`}>
      <g aria-hidden="true">
        {edges.map((edge) => (
          <line
            key={edge.id}
            className={txEdgeClass({ isPath: edge.isPath })}
            x1={edge.from.x}
            y1={edge.from.y}
            x2={edge.to.x}
            y2={edge.to.y}
          />
        ))}
      </g>
      <AnimatePresence initial={false}>
        {nodes.map((node) => {
          const id = intervalId(node.interval);
          const position = layout.positions.get(id);
          if (!position) return null;
          const width = layout.nodeWidths?.get(id) ?? 56;
          const depth = depths.get(id) ?? 0;
          const nodeStyle: CSSProperties & Record<`--${string}`, string> = {
            transformBox: 'fill-box',
            transformOrigin: 'center',
            '--depth-color': `var(--chart-${(depth % 8) + 1})`,
          };
          return (
            <motion.g
              key={id}
              initial={ENTER}
              animate={{ opacity: SETTLE.opacity, scale: SETTLE.scale, x: position.x, y: position.y }}
              exit={LEAVE}
              transition={transition}
              style={nodeStyle}
            >
              <rect
                className={txIntervalRectClass({ flags: nodeFlags(step, node), red: node.color === 'red' })}
                x={-width / 2}
                y="-27"
                width={width}
                height="54"
                rx="10"
              />
              <text className={TX_INTERVAL_RANGE_CLASS} y="-7">{intervalLabel(node.interval)}</text>
              <text className={TX_INTERVAL_MAX_CLASS} y="13">
                {t('visualizer.intervalMaxLabel', { value: node.maxEnd })}
              </text>
              {node.height !== undefined && (
                <text className={TX_INTERVAL_HEIGHT_CLASS} x={width / 2 - 4} y="-19">h{node.height}</text>
              )}
            </motion.g>
          );
        })}
      </AnimatePresence>
    </g>
  );
}
