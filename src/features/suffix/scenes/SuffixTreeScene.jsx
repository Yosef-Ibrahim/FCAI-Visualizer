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
import { suffixTreeNodeLabel } from '../utils/outline.js';

export default function SuffixTreeScene({ layout, step, speed, reduceMotion, t, stats }) {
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
        ariaLabel={t('tree.viewportLabel', { nodes: stats.nodes, leaves: stats.leaves })}
      >
        <g aria-hidden="true">
          {layout.edges.map((edge) => {
            const isMatch = matchedSet.has(edge.toId);
            const isCreated = step?.createdNodeId === edge.toId || step?.splitNodeId === edge.toId;
            const isActive = activeEdgeSet.has(edge.id);
            const stateCls = isMatch
              ? 'is-match'
              : isCreated
                ? 'is-created'
                : isActive
                  ? 'is-active'
                  : '';
            return (
              <g key={edge.id}>
                <motion.line
                  className={`suffix-svg-edge${stateCls ? ` ${stateCls}` : ''}`}
                  initial={false}
                  animate={{
                    x1: edge.fromX,
                    y1: edge.fromY,
                    x2: edge.toX,
                    y2: edge.toY,
                  }}
                  transition={transition}
                />
                <motion.g
                  className={`suffix-edge-pill${stateCls ? ` ${stateCls}` : ''}`}
                  initial={false}
                  animate={{ x: edge.midX, y: edge.midY }}
                  transition={transition}
                >
                  <title>{t('tree.edgeTitle', edge.edge)}</title>
                  <rect x={-edge.pillW / 2} y={-11} width={edge.pillW} height={22} rx={6} />
                  <text y={0.5}>{edge.labelText}</text>
                </motion.g>
              </g>
            );
          })}

          <AnimatePresence initial={false}>
            {layout.nodes.map((node) => {
              const isMatch = matchedSet.has(node.id);
              const isCreated = step?.createdNodeId === node.id;
              const isSplit = step?.splitNodeId === node.id;
              const isActive = activePathSet.has(node.id);

              if (node.isLeaf) {
                const cls = [
                  'suffix-tree-leaf',
                  isMatch ? 'is-match' : isCreated ? 'is-created' : '',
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
                    <title>{t('common.leafTitle', { index: node.suffixIndex })}</title>
                    <rect x={-16} y={-11} width={32} height={22} rx={7} />
                    <text y={0.5}>{node.suffixIndex}</text>
                  </motion.g>
                );
              }

              const dotCls = [
                'suffix-tree-dot',
                node.isRoot ? 'is-root' : '',
                isMatch ? 'is-match' : isSplit ? 'is-split' : isActive ? 'is-active' : '',
              ].filter(Boolean).join(' ');

              return (
                <motion.g
                  key={node.id}
                  className={dotCls}
                  initial={ENTER}
                  animate={{ opacity: SETTLE.opacity, scale: SETTLE.scale, x: node.x, y: node.y }}
                  exit={LEAVE}
                  transition={transition}
                  style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                >
                  <title>{node.isRoot ? t('common.rootLabel') : t('tree.edgeTitle', node.edge)}</title>
                  <circle r={node.isRoot ? 14 : 7} />
                  {node.isRoot && <text y={0.5}>∅</text>}
                </motion.g>
              );
            })}
          </AnimatePresence>
        </g>
      </SvgCameraViewport>

      <ul className="sr-only" aria-label={t('common.accessibleTree')}>
        {step?.root && <AccessibleOutline node={step.root} labelFor={suffixTreeNodeLabel} t={t} />}
      </ul>
    </div>
  );
}
