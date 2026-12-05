import { AnimatePresence, motion } from 'framer-motion';
import { ENTER, LEAVE, SETTLE, motionFor } from '../../../shared/motion/sceneMotion.js';

export default function TrieScene({ snapshot, layout, step, speed, reduceMotion }) {
  const focusPath = step?.focusPath ?? [];
  const focus = new Set(focusPath);
  const pathEdges = new Set(
    focusPath.slice(1).map((nodeId, index) => `${focusPath[index]}:${nodeId}`),
  );
  const transition = motionFor(speed, reduceMotion);

  return (
    <g transform={`translate(${layout.originX} ${layout.originY})`}>
      <g className="tx-edges" aria-hidden="true">
        {(snapshot?.edges ?? []).map((edge) => {
          const from = layout.positions.get(edge.fromId);
          const to = layout.positions.get(edge.toId);
          if (!from || !to) return null;
          return (
            <line
              key={edge.id}
              className={[
                'tx-edge',
                pathEdges.has(edge.id) ? 'is-path' : '',
                step?.activeEdgeId === edge.id ? 'is-active' : '',
              ].filter(Boolean).join(' ')}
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
          const isRoot = node.id === (snapshot.nodes[0]?.id ?? 'root');
          return (
            <motion.g
              key={node.id}
              className={[
                'tx-node',
                'tx-trie-node',
                focus.has(node.id) ? 'is-path' : '',
                step?.currentNodeId === node.id ? 'is-current' : '',
                node.terminal ? 'is-terminal' : '',
              ].filter(Boolean).join(' ')}
              initial={ENTER}
              animate={{ opacity: SETTLE.opacity, scale: SETTLE.scale, x: position.x, y: position.y }}
              exit={LEAVE}
              transition={transition}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            >
              <circle r={isRoot ? 21 : 18} />
              <text y="1">{isRoot ? '\u2205' : node.character}</text>
              {node.terminal && (
                <g className="tx-terminal-marker" aria-hidden="true">
                  <circle cx="14" cy="-14" r="7" />
                  <text x="14" y="-13">{'\u2713'}</text>
                </g>
              )}
            </motion.g>
          );
        })}
      </AnimatePresence>
    </g>
  );
}
