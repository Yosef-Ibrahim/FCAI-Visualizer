import { AnimatePresence, motion } from 'framer-motion';
import { ENTER, LEAVE, SETTLE, motionFor } from '../../../shared/motion/sceneMotion';
import type { TrieSnapshot, TrieStep } from '../engine/trie';
import type { TreeSceneLayout } from '../utils/treeLayouts';
import {
  TX_NODE_TEXT_CLASS,
  TX_TERMINAL_CIRCLE_CLASS,
  TX_TERMINAL_TEXT_CLASS,
  txEdgeClass,
  txTrieCircleClass,
} from '../txStyles';

export interface TrieSceneProps {
  snapshot: TrieSnapshot | null;
  layout: TreeSceneLayout;
  step: TrieStep | null;
  speed: number;
  reduceMotion: boolean;
}

export default function TrieScene({ snapshot, layout, step, speed, reduceMotion }: TrieSceneProps) {
  const focusPath = step?.focusPath ?? [];
  const focus = new Set(focusPath);
  const pathEdges = new Set(
    focusPath.slice(1).map((nodeId, index) => `${focusPath[index]}:${nodeId}`),
  );
  const transition = motionFor(speed, reduceMotion);

  return (
    <g transform={`translate(${layout.originX} ${layout.originY})`}>
      <g aria-hidden="true">
        {(snapshot?.edges ?? []).map((edge) => {
          const from = layout.positions.get(edge.fromId);
          const to = layout.positions.get(edge.toId);
          if (!from || !to) return null;
          return (
            <line
              key={edge.id}
              className={txEdgeClass({
                isPath: pathEdges.has(edge.id),
                isActive: step?.activeEdgeId === edge.id,
              })}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
            />
          );
        })}
      </g>
      <AnimatePresence initial={false}>
        {(snapshot?.nodes ?? []).map((node) => {
          const position = layout.positions.get(node.id);
          if (!position) return null;
          const isRoot = node.id === (snapshot?.nodes[0]?.id ?? 'root');
          return (
            <motion.g
              key={node.id}
              initial={ENTER}
              animate={{ opacity: SETTLE.opacity, scale: SETTLE.scale, x: position.x, y: position.y }}
              exit={LEAVE}
              transition={transition}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            >
              <circle
                r={isRoot ? 21 : 18}
                className={txTrieCircleClass({
                  isPath: focus.has(node.id),
                  isTerminal: Boolean(node.terminal),
                  isCurrent: step?.currentNodeId === node.id,
                })}
              />
              <text y="1" className={TX_NODE_TEXT_CLASS}>{isRoot ? '\u2205' : node.character}</text>
              {node.terminal && (
                <g aria-hidden="true">
                  <circle cx="14" cy="-14" r="7" className={TX_TERMINAL_CIRCLE_CLASS} />
                  <text x="14" y="-13" className={TX_TERMINAL_TEXT_CLASS}>{'\u2713'}</text>
                </g>
              )}
            </motion.g>
          );
        })}
      </AnimatePresence>
    </g>
  );
}
