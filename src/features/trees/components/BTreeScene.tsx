import { AnimatePresence, motion } from 'framer-motion';
import { ENTER, LEAVE, SETTLE, motionFor } from '../../../shared/motion/sceneMotion';
import type { TreeNodePosition } from '../../../shared/layout/treeLayout';
import type { BTree, BTreeNode, BTreeStep } from '../engine/bTree';
import type { TreeSceneLayout } from '../utils/treeLayouts';
import { TX_BKEY_DIVIDER_CLASS, txBKeyClass, txBNodeRectClass, txEdgeClass } from '../txStyles';

const KEY_STEP = 44;
const NODE_HEIGHT = 42;

function collect(node: BTreeNode | null | undefined, out: BTreeNode[] = []): BTreeNode[] {
  if (!node) return out;
  out.push(node);
  node.children.forEach((child) => collect(child, out));
  return out;
}

export interface BTreeSceneProps {
  tree: Pick<BTree, 'root'> | null;
  layout: TreeSceneLayout;
  step: BTreeStep | null;
  speed: number;
  reduceMotion: boolean;
}

export default function BTreeScene({ tree, layout, step, speed, reduceMotion }: BTreeSceneProps) {
  const nodes = collect(tree?.root);
  const focus = new Set(step?.focusIds ?? []);
  const edges: Array<{ id: string; from: TreeNodePosition; to: TreeNodePosition }> = [];
  for (const node of nodes) {
    const from = layout.positions.get(`b${node.id}`);
    for (const child of node.children) {
      const to = layout.positions.get(`b${child.id}`);
      if (from && to) edges.push({ id: `${node.id}:${child.id}`, from, to });
    }
  }
  const transition = motionFor(speed, reduceMotion);

  return (
    <g transform={`translate(${layout.originX} ${layout.originY})`}>
      <g aria-hidden="true">
        {edges.map((edge) => (
          <line
            key={edge.id}
            className={txEdgeClass()}
            x1={edge.from.x}
            y1={edge.from.y}
            x2={edge.to.x}
            y2={edge.to.y}
          />
        ))}
      </g>
      <AnimatePresence initial={false}>
        {nodes.map((node) => {
          const id = `b${node.id}`;
          const position = layout.positions.get(id);
          if (!position) return null;
          const width = layout.nodeWidths?.get(id) ?? 62;
          return (
            <motion.g
              key={id}
              initial={ENTER}
              animate={{ opacity: SETTLE.opacity, scale: SETTLE.scale, x: position.x, y: position.y }}
              exit={LEAVE}
              transition={transition}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            >
              <rect
                className={txBNodeRectClass(focus.has(node.id))}
                x={-width / 2}
                y={-NODE_HEIGHT / 2}
                width={width}
                height={NODE_HEIGHT}
                rx="9"
              />
              {node.keys.map((key, index) => {
                const x = (index - (node.keys.length - 1) / 2) * KEY_STEP;
                const active = step?.key !== undefined && step.key === key;
                return (
                  <g key={`${id}:${index}`}>
                    {index > 0 && (
                      <line
                        className={TX_BKEY_DIVIDER_CLASS}
                        x1={x - KEY_STEP / 2}
                        y1={-NODE_HEIGHT / 2 + 7}
                        x2={x - KEY_STEP / 2}
                        y2={NODE_HEIGHT / 2 - 7}
                      />
                    )}
                    <text className={txBKeyClass(active)} x={x} y="1">{key}</text>
                  </g>
                );
              })}
            </motion.g>
          );
        })}
      </AnimatePresence>
    </g>
  );
}
