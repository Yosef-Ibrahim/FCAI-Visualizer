import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SvgCameraViewport from '@/shared/components/SvgCameraViewport';
import {
  ENTER,
  LEAVE,
  SETTLE,
  motionFor,
} from '@/shared/motion/sceneMotion.js';
import AccessibleOutline from '../components/AccessibleOutline.jsx';
import { trieNodeLabel } from '../utils/outline.js';

export default function SuffixTrieScene({ layout, step, speed, reduceMotion, t, stats }) {
  const activePathSet = useMemo(() => new Set(step?.activePathNodeIds ?? []), [step]);
  const matchedSet = useMemo(() => new Set(step?.matchedNodeIds ?? []), [step]);
  const activeEdgeSet = useMemo(() => {
    const ids = step?.activePathNodeIds ?? [];
    const set = new Set();
    for (let i = 1; i < ids.length; i += 1) set.add(`${ids[i - 1]}:${ids[i]}`);
    return set;
  }, [step]);

  const transition = motionFor(speed, reduceMotion);

  return (
    <div className="suffix-viewport-shell">
      <SvgCameraViewport
        contentWidth={layout.width}
        contentHeight={layout.height}
        ariaLabel={t('trie.viewportLabel', { nodes: stats.nodes, leaves: stats.leaves })}
      >
        <g aria-hidden="true">
          {layout.edges.map((edge) => {
            const isMatchEdge = matchedSet.has(edge.fromId) && matchedSet.has(edge.toId);
            const isCreatedEdge = step?.createdNodeId === edge.toId;
            const isActiveEdge = activeEdgeSet.has(edge.id);
            const cls = [
              'suffix-svg-edge',
              isMatchEdge ? 'is-match' : isCreatedEdge ? 'is-created' : isActiveEdge ? 'is-active' : '',
            ].filter(Boolean).join(' ');
            return (
              <line
                key={edge.id}
                className={cls}
                x1={edge.fromX}
                y1={edge.fromY}
                x2={edge.toX}
                y2={edge.toY}
              />
            );
          })}

          <AnimatePresence initial={false}>
            {layout.nodes.map((node) => {
              const isMatch = matchedSet.has(node.id);
              const isCreated = step?.createdNodeId === node.id;
              const isActive = activePathSet.has(node.id);
              const cls = [
                'suffix-trie-node',
                node.isRoot ? 'is-root' : '',
                node.isLeaf ? 'is-leaf' : '',
                isMatch ? 'is-match' : isCreated ? 'is-created' : isActive ? 'is-active' : '',
              ].filter(Boolean).join(' ');

              return (
                <motion.g
                  key={node.id}
                  className={cls}
                  initial={ENTER}
                  animate={{ opacity: SETTLE.opacity, scale: SETTLE.scale, x: node.x, y: node.y }}
                  exit={LEAVE}
                  transition={transition}
                  style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                >
                  <title>
                    {node.isRoot
                      ? t('common.rootLabel')
                      : node.isLeaf
                        ? `${node.char} · ${t('common.leafTitle', { index: node.suffixIndex })}`
                        : node.char}
                  </title>
                  <circle r={node.isRoot ? 19 : 17} />
                  <text y={0.5}>{node.isRoot ? '∅' : node.char}</text>
                  {node.isLeaf && (
                    <g
                      className={`suffix-leaf-badge${isMatch ? ' is-match' : ''}`}
                      transform="translate(0, 27)"
                    >
                      <rect x={-13} y={-9} width={26} height={18} rx={6} />
                      <text y={0.5}>{node.suffixIndex}</text>
                    </g>
                  )}
                </motion.g>
              );
            })}
          </AnimatePresence>
        </g>
      </SvgCameraViewport>

      <ul className="sr-only" aria-label={t('common.accessibleTree')}>
        {step?.root && <AccessibleOutline node={step.root} labelFor={trieNodeLabel} t={t} />}
      </ul>
    </div>
  );
}
