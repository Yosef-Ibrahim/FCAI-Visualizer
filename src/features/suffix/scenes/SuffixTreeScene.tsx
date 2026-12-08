import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SvgCameraViewport from '@/shared/components/SvgCameraViewport';
import {
  ENTER,
  LEAVE,
  SETTLE,
  motionFor,
} from '@/shared/motion/sceneMotion.js';
import AccessibleOutline from '../components/AccessibleOutline';
import { suffixTreeNodeLabel } from '../utils/outline';
import {
  EDGE_CLASSES,
  VIEWPORT_SHELL_CLASS,
  edgePillClass,
  treeDotClass,
  treeLeafClass,
} from '../suffixStyles';

export interface SuffixTreeSceneProps {
  layout: { width: number; height: number; nodes: Array<{ id: string; x: number; y: number; depth?: number; isRoot?: boolean; isLeaf?: boolean; suffixIndex: number | null; edge?: { label: string; start: number; end: number } | null; [key: string]: unknown }>; edges: Array<{ id: string; fromId: string; toId: string; fromX: number; fromY: number; toX: number; toY: number; midX: number; midY: number; labelText: string; pillW: number; edge?: { label: string; start: number; end: number } | null; [key: string]: unknown }> };
  step: { activePathNodeIds?: string[]; matchedNodeIds?: string[]; createdNodeId?: string | null; splitNodeId?: string | null; [key: string]: unknown } | null;
  speed: number;
  reduceMotion: boolean;
  t: (key: string, params?: Record<string, unknown>) => string;
  stats?: { nodes?: number; edges?: number; leaves?: number; internal?: number } | null;
}
export default function SuffixTreeScene({ layout, step, speed, reduceMotion, t, stats }: SuffixTreeSceneProps) {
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
    <div className={VIEWPORT_SHELL_CLASS}>
      <SvgCameraViewport
        contentWidth={layout.width}
        contentHeight={layout.height}
        ariaLabel={t('tree.viewportLabel', { nodes: stats?.nodes ?? 0, leaves: stats?.leaves ?? 0 })}
      >
        <g aria-hidden="true">
          {layout.edges.map((edge) => {
            const isMatch = matchedSet.has(edge.toId);
            const isCreated = step?.createdNodeId === edge.toId || step?.splitNodeId === edge.toId;
            const isActive = activeEdgeSet.has(edge.id);
            const stateCls = isMatch
              ? 'match'
              : isCreated
                ? 'created'
                : isActive
                  ? 'active'
                  : 'idle';
            return (
              <g key={edge.id}>
                <motion.line
                  className={EDGE_CLASSES[stateCls]}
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
                  className={edgePillClass(stateCls)}
                  initial={false}
                  animate={{ x: edge.midX, y: edge.midY }}
                  transition={transition}
                >
                  <title>{t('tree.edgeTitle', edge.edge ? { ...edge.edge } : undefined)}</title>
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
                const state = isMatch ? 'match' : isCreated ? 'created' : 'idle';
                return (
                  <motion.g
                    key={node.id}
                    className={treeLeafClass(state)}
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

              const state = isMatch
                ? 'match'
                : isSplit
                  ? 'split'
                  : isActive
                    ? 'active'
                    : 'plain';

              return (
                <motion.g
                  key={node.id}
                  className={treeDotClass(state, node.isRoot)}
                  initial={ENTER}
                  animate={{ opacity: SETTLE.opacity, scale: SETTLE.scale, x: node.x, y: node.y }}
                  exit={LEAVE}
                  transition={transition}
                  style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                >
                  <title>{node.isRoot ? t('common.rootLabel') : t('tree.edgeTitle', node.edge ? { ...node.edge } : undefined)}</title>
                  <circle r={node.isRoot ? 14 : 7} />
                  {node.isRoot && <text y={0.5}>∅</text>}
                </motion.g>
              );
            })}
          </AnimatePresence>
        </g>
      </SvgCameraViewport>

      <ul className="sr-only" aria-label={t('common.accessibleTree')}>
        {Boolean(step?.root) && <AccessibleOutline node={step!.root as import('../engine/SuffixTree').SuffixTreeSnapshot} labelFor={suffixTreeNodeLabel} t={t} />}
      </ul>
    </div>
  );
}
