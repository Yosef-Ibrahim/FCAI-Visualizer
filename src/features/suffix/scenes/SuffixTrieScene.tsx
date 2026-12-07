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
import { trieNodeLabel } from '../utils/outline';
import {
  EDGE_CLASSES,
  TRIE_LEAF_CLASS,
  VIEWPORT_SHELL_CLASS,
  trieBadgeClass,
  trieNodeClass,
} from '../suffixStyles';

export interface SuffixTrieSceneProps {
  layout: { width: number; height: number; nodes: Array<{ id: string; x: number; y: number; depth?: number; isRoot?: boolean; isLeaf?: boolean; char: string; suffixIndex: number | null; [key: string]: unknown }>; edges: Array<{ id: string; fromId: string; toId: string; fromX: number; fromY: number; toX: number; toY: number; [key: string]: unknown }> };
  step: { activePathNodeIds?: string[]; matchedNodeIds?: string[]; createdNodeId?: string | null; [key: string]: unknown } | null;
  speed: number;
  reduceMotion: boolean;
  t: (key: string, params?: Record<string, unknown>) => string;
  stats?: { nodes?: number; edges?: number; leaves?: number; internal?: number } | null;
}
export default function SuffixTrieScene({ layout, step, speed, reduceMotion, t, stats }: SuffixTrieSceneProps) {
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
        ariaLabel={t('trie.viewportLabel', { nodes: stats?.nodes ?? 0, leaves: stats?.leaves ?? 0 })}
      >
        <g aria-hidden="true">
          {layout.edges.map((edge) => {
            const isMatchEdge = matchedSet.has(edge.fromId) && matchedSet.has(edge.toId);
            const isCreatedEdge = step?.createdNodeId === edge.toId;
            const isActiveEdge = activeEdgeSet.has(edge.id);
            const state = isMatchEdge ? 'match' : isCreatedEdge ? 'created' : isActiveEdge ? 'active' : 'idle';
            return (
              <line
                key={edge.id}
                className={EDGE_CLASSES[state]}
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
              const state = isMatch ? 'match' : isCreated ? 'created' : isActive ? 'active' : node.isRoot ? 'root' : 'plain';
              const cls = `${trieNodeClass(state)}${node.isLeaf ? ` ${TRIE_LEAF_CLASS}` : ''}`;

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
                      className={trieBadgeClass(isMatch ? 'match' : 'idle')}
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
        {Boolean(step?.root) && <AccessibleOutline node={step!.root as import('../engine/SuffixTrie').SuffixTrieSnapshot} labelFor={trieNodeLabel} t={t} />}
      </ul>
    </div>
  );
}
