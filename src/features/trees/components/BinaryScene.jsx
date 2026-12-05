import { AnimatePresence, motion } from 'framer-motion';
import { binaryNodeId } from '../utils/treeLayouts.js';
import { ENTER, LEAVE, SETTLE, motionFor } from '../../../shared/motion/sceneMotion.js';

const CHANGED_KINDS = new Set([
  'insert', 'delete', 'delete-leaf', 'delete-bypass',
  'rotate-left', 'rotate-right', 'balance', 'recolor', 'repair',
]);

function stateClasses(step, value) {
  const classes = ['tx-node'];
  const kind = step?.kind;
  const roles = step?.roles ?? {};
  if (Array.isArray(roles.path) && roles.path.includes(value)) classes.push('is-path');
  if (roles.current === value) classes.push('is-current');
  if (roles.target === value) classes.push('is-target');
  if (kind === 'found' && roles.current === value) classes.push('is-found');
  if ((kind === 'not-found' || kind === 'empty') && roles.target === value) classes.push('is-error');
  if (CHANGED_KINDS.has(kind) && (roles.current === value || step?.involved?.includes(value))) {
    classes.push('is-changed');
  }
  return classes.join(' ');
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

const STATE_CLASSES = ['is-path', 'is-current', 'is-target', 'is-found', 'is-error', 'is-changed'];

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
          const id = binaryNodeId(node.value);
          const position = layout.positions.get(id);
          if (!position) return null;
          const state = stateClasses(step, node.value);
          const highlighted = STATE_CLASSES.some((name) => state.split(' ').includes(name));
          const depth = depths.get(node.value) ?? 0;
          const className = [
            state,
            !highlighted && node.color !== 'red' ? 'is-depth' : '',
            node.color === 'red' ? 'is-red' : '',
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <motion.g
              key={id}
              className={className}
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
              <circle r="20" />
              <text y="1">{node.value}</text>
              {type === 'avl' && Number.isInteger(node.height) && (
                <text className="tx-badge" x="15" y="-14">{node.height}</text>
              )}
            </motion.g>
          );
        })}
      </AnimatePresence>
    </g>
  );
}
