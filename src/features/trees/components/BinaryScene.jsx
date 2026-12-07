import { AnimatePresence, motion } from 'framer-motion';
import { binaryNodeId } from '../utils/treeLayouts.js';
import { ENTER, LEAVE, SETTLE, motionFor } from '../../../shared/motion/sceneMotion.js';
import { TX_BADGE_CLASS, TX_NODE_TEXT_CLASS, txBinaryCircleClass, txEdgeClass } from '../txStyles.js';

const CHANGED_KINDS = new Set([
  'insert', 'delete', 'delete-leaf', 'delete-bypass',
  'rotate-left', 'rotate-right', 'balance', 'recolor', 'repair',
]);

function stateFlags(step, value) {
  const flags = [];
  const kind = step?.kind;
  const roles = step?.roles ?? {};
  if (Array.isArray(roles.path) && roles.path.includes(value)) flags.push('is-path');
  if (roles.current === value) flags.push('is-current');
  if (roles.target === value) flags.push('is-target');
  if (kind === 'found' && roles.current === value) flags.push('is-found');
  if ((kind === 'not-found' || kind === 'empty') && roles.target === value) flags.push('is-error');
  if (CHANGED_KINDS.has(kind) && (roles.current === value || step?.involved?.includes(value))) {
    flags.push('is-changed');
  }
  return flags;
}

function collectNodes(root, out = []) {
  if (!root) return out;
  out.push(root);
  collectNodes(root.left, out);
  collectNodes(root.right, out);
  return out;
}

function collectDepths(root, depth = 0, out = new Map()) {
  if (!root) return out;
  out.set(root.value, depth);
  collectDepths(root.left, depth + 1, out);
  collectDepths(root.right, depth + 1, out);
  return out;
}

export default function BinaryScene({ root, layout, step, type, speed, reduceMotion }) {
  const nodes = collectNodes(root);
  const depths = collectDepths(root);
  const path = new Set((step?.roles?.path ?? []).map(binaryNodeId));
  const edges = [];
  for (const entry of layout.nodes) {
    const from = layout.positions.get(entry.id);
    for (const childId of [entry.left, entry.right]) {
      if (!childId) continue;
      const to = layout.positions.get(childId);
      if (from && to) {
        edges.push({ id: `${entry.id}:${childId}`, from, to, isPath: path.has(entry.id) && path.has(childId) });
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
          const id = binaryNodeId(node.value);
          const position = layout.positions.get(id);
          if (!position) return null;
          const flags = stateFlags(step, node.value);
          const depth = depths.get(node.value) ?? 0;
          const isDepth = flags.length === 0 && node.color !== 'red';
          if (isDepth) flags.push('is-depth');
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
              <circle r="20" className={txBinaryCircleClass({ flags, red: node.color === 'red' })} />
              <text y="1" className={TX_NODE_TEXT_CLASS}>{node.value}</text>
              {type === 'avl' && Number.isInteger(node.height) && (
                <text className={TX_BADGE_CLASS} x="15" y="-14">{node.height}</text>
              )}
            </motion.g>
          );
        })}
      </AnimatePresence>
    </g>
  );
}
