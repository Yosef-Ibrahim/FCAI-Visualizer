import { AnimatePresence, motion } from 'framer-motion';
import { intervalId, intervalLabel } from '../engine/intervalTree.js';
import { ENTER, LEAVE, SETTLE, motionFor } from '../../../shared/motion/sceneMotion.js';
import { useT } from '../../../hooks/useT';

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

function nodeClass(step, node) {
  const id = intervalId(node.interval);
  const roles = step?.roles ?? {};
  const classes = ['tx-interval-node'];
  if (roles.path?.includes(id)) classes.push('is-path');
  if (roles.current === id) classes.push('is-current');
  if (roles.target === id) classes.push('is-target');
  if (roles.matched?.includes(id)) classes.push('is-matched');
  if (['insert', 'delete', 'rotate-left', 'rotate-right', 'recolor'].includes(step?.kind)
    && (roles.current === id || step.involved?.includes(id))) {
    classes.push('is-changed');
  }
  if (node.color === 'red') classes.push('is-red');
  return classes.join(' ');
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
      <g className="tx-edges" aria-hidden="true">
        {edges.map((edge) => (
          <line
            key={edge.id}
            className={`tx-edge${edge.isPath ? ' is-path' : ''}`}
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
              className={nodeClass(step, node)}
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
              <rect x={-width / 2} y="-27" width={width} height="54" rx="10" />
              <text className="tx-interval-range" y="-7">{intervalLabel(node.interval)}</text>
              <text className="tx-interval-max" y="13">
                {t('visualizer.intervalMaxLabel', { value: node.maxEnd })}
              </text>
              {node.height !== undefined && (
                <text className="tx-interval-height" x={width / 2 - 4} y="-19">h{node.height}</text>
              )}
            </motion.g>
          );
        })}
      </AnimatePresence>
    </g>
  );
}
