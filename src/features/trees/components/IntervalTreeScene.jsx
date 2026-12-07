import { AnimatePresence, motion } from 'framer-motion';
import { intervalId, intervalLabel } from '../engine/intervalTree.js';
import { ENTER, LEAVE, SETTLE, motionFor } from '../../../shared/motion/sceneMotion.js';
import { useT } from '../../../hooks/useT';
import {
  TX_INTERVAL_HEIGHT_CLASS,
  TX_INTERVAL_MAX_CLASS,
  TX_INTERVAL_RANGE_CLASS,
  txEdgeClass,
  txIntervalRectClass,
} from '../txStyles.js';

function collectNodes(root, out = []) {
  if (!root) return out;
  out.push(root);
  collectNodes(root.left, out);
  collectNodes(root.right, out);
  return out;
}

function collectDepths(root, depth = 0, out = new Map()) {
  if (!root) return out;
  out.set(intervalId(root.interval), depth);
  collectDepths(root.left, depth + 1, out);
  collectDepths(root.right, depth + 1, out);
  return out;
}

function nodeFlags(step, node) {
  const id = intervalId(node.interval);
  const roles = step?.roles ?? {};
  const flags = [];
  if (roles.path?.includes(id)) flags.push('is-path');
  if (roles.current === id) flags.push('is-current');
  if (roles.target === id) flags.push('is-target');
  if (roles.matched?.includes(id)) flags.push('is-matched');
  if (['insert', 'delete', 'rotate-left', 'rotate-right', 'recolor'].includes(step?.kind)
    && (roles.current === id || step.involved?.includes(id))) {
    flags.push('is-changed');
  }
  return flags;
}

export default function IntervalTreeScene({ root, layout, step, speed, reduceMotion }) {
  const t = useT('trees');
  const nodes = collectNodes(root);
  const depths = collectDepths(root);
  const path = new Set(step?.roles?.path ?? []);
  const edges = [];
  for (const entry of layout.nodes) {
    const from = layout.positions.get(entry.id);
    for (const childId of [entry.left, entry.right]) {
      if (!childId) continue;
      const to = layout.positions.get(childId);
      if (from && to) {
        edges.push({
          id: `${entry.id}:${childId}`,
          from,
          to,
          isPath: path.has(entry.id) && path.has(childId),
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
          const width = layout.nodeWidths.get(id);
          const depth = depths.get(id) ?? 0;
          return (
            <motion.g
              key={id}
              initial={ENTER}
              animate={{ opacity: SETTLE.opacity, scale: SETTLE.scale, x: position.x, y: position.y }}
              exit={LEAVE}
              transition={transition}
              style={{
                transformBox: 'fill-box',
                transformOrigin: 'center',
                '--depth-color': `var(--chart-${(depth % 8) + 1})`,
              }}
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
