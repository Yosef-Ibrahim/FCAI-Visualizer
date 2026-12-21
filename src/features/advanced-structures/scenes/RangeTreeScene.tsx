import { useMemo } from 'react';
import type { RangeNode, RangeSnapshot, RangeStep } from '../engine/rangeTree';
import type { Point } from '../engine/shared';
import { formatPoint } from '../engine/shared';
import {
  BOX_STATES,
  CHIP_SM_ACTIVE_CLASS,
  CHIP_SM_CLASS,
  CHIP_SM_MATCH_CLASS,
  EDGE_STATES,
  SCENE_FRAME_CLASS,
  SCENE_SVG_CLASS,
  STRIP_CLASS,
  STRIP_LABEL_CLASS,
  SVG_SMALL_CLASS,
  SVG_TEXT_CLASS,
  VIEWPORT_SHELL_CLASS,
} from '../advancedStructuresStyles';

const BOX_W = 108;
const BOX_H = 44;
const GAP_X = 20;
const ROW_H = 92;

interface LaidNode {
  node: RangeNode;
  x: number;
  y: number;
}

function layoutTree(snapshot: RangeSnapshot): { nodes: LaidNode[]; width: number; height: number } {
  const placed: LaidNode[] = [];
  let leafIndex = 0;
  let maxDepth = 0;

  const place = (id: string, depth: number): { x: number; minLeaf: number; maxLeaf: number } | null => {
    const node = snapshot.nodes[id];
    if (!node) return null;
    if (!node.left && !node.right) {
      const x = 60 + leafIndex * (BOX_W + GAP_X);
      placed.push({ node, x, y: 44 + depth * ROW_H });
      const index = leafIndex;
      leafIndex += 1;
      maxDepth = Math.max(maxDepth, depth);
      return { x, minLeaf: index, maxLeaf: index };
    }
    const left = node.left ? place(node.left, depth + 1) : null;
    const right = node.right ? place(node.right, depth + 1) : null;
    const bounds = [left, right].filter((entry): entry is { x: number; minLeaf: number; maxLeaf: number } => entry !== null);
    if (bounds.length === 0) return null;
    const x = (bounds[0].x + bounds[bounds.length - 1].x) / 2;
    placed.push({ node, x, y: 44 + depth * ROW_H });
    maxDepth = Math.max(maxDepth, depth);
    return { x, minLeaf: bounds[0].minLeaf, maxLeaf: bounds[bounds.length - 1].maxLeaf };
  };

  if (snapshot.root) place(snapshot.root, 0);
  const leaves = Math.max(1, leafIndex);
  return {
    nodes: placed,
    width: Math.max(360, 120 + leaves * (BOX_W + GAP_X)),
    height: Math.max(180, 90 + maxDepth * ROW_H + 30),
  };
}

function nodeState(id: string, node: RangeNode, step: RangeStep | null, created: Set<string>, reported: Set<string>): string {
  if (!created.has(id)) return 'ghost';
  if (step?.canonical.includes(id)) return 'canonical';
  if (step?.activeIds.includes(id)) return 'active';
  if (step?.visited.includes(id)) return 'visited';
  if (node.point && reported.has(formatPoint(node.point))) return 'match';
  return 'idle';
}

export interface RangeTreeSceneProps {
  snapshot: RangeSnapshot | null;
  step: RangeStep | null;
  t: (key: string, params?: Record<string, unknown>) => string;
}

export default function RangeTreeScene({ snapshot, step, t }: RangeTreeSceneProps) {
  const layout = useMemo(() => (snapshot ? layoutTree(snapshot) : null), [snapshot]);
  if (!snapshot || !layout) {
    return <div className={SCENE_FRAME_CLASS} />;
  }

  const created = new Set<string>(step?.created ?? Object.keys(snapshot.nodes));
  const reportedSet = new Set<string>((step?.reported ?? []).map(formatPoint));
  const byId = new Map(layout.nodes.map((entry) => [entry.node.id, entry]));
  const yNode = step?.ySearch ? snapshot.nodes[step.ySearch.nodeId] : null;
  const activeCanonical = (step?.canonical ?? []).map((id) => snapshot.nodes[id]).filter((node): node is RangeNode => Boolean(node));
  const reported: Point[] = step?.reported ?? [];

  return (
    <div className={VIEWPORT_SHELL_CLASS}>
      <div className={SCENE_FRAME_CLASS}>
        <svg
          className={SCENE_SVG_CLASS}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={t('range.sceneLabel')}
        >
          {layout.nodes.map(({ node, x, y }) => {
            if (!node.left && !node.right) return null;
            return [node.left, node.right].map((childId) => {
              if (!childId) return null;
              const child = byId.get(childId);
              if (!child) return null;
              const edgeState = step?.canonical.includes(childId)
                ? 'canonical'
                : step?.activeIds.includes(childId) || step?.activeIds.includes(node.id)
                  ? 'active'
                  : step?.visited.includes(childId)
                    ? 'visited'
                    : 'idle';
              return (
                <line
                  key={`${node.id}-${childId}`}
                  className={EDGE_STATES[edgeState]}
                  x1={x}
                  y1={y + BOX_H / 2}
                  x2={child.x}
                  y2={child.y - BOX_H / 2}
                />
              );
            });
          })}

          {layout.nodes.map(({ node, x, y }) => {
            const state = nodeState(node.id, node, step, created, reportedSet);
            const isLeaf = node.point !== null && !node.left && !node.right;
            return (
              <g key={node.id} transform={`translate(${x}, ${y})`} opacity={state === 'ghost' ? 0.28 : 1}>
                <rect
                  className={BOX_STATES[state]}
                  x={-BOX_W / 2}
                  y={-BOX_H / 2}
                  width={BOX_W}
                  height={BOX_H}
                  rx={9}
                />
                {isLeaf ? (
                  <text className={SVG_TEXT_CLASS}>{formatPoint(node.point as Point)}</text>
                ) : (
                  <>
                    <text className={SVG_TEXT_CLASS} y={-8}>{`[${node.xLo}, ${node.xHi}]`}</text>
                    <text className={SVG_SMALL_CLASS} y={9}>{`key = ${node.key}`}</text>
                  </>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className={STRIP_CLASS}>
        <span className={STRIP_LABEL_CLASS}>{t('range.canonical')}</span>
        {activeCanonical.length === 0 && <span>—</span>}
        {activeCanonical.map((node) => (
          <span key={node.id} className={CHIP_SM_ACTIVE_CLASS}>{`[${node.xLo}, ${node.xHi}]`}</span>
        ))}
        <span className={STRIP_LABEL_CLASS}>{t('range.reported')}</span>
        {reported.length === 0 && <span>—</span>}
        {reported.map((point) => (
          <span key={formatPoint(point)} className={CHIP_SM_MATCH_CLASS}>{formatPoint(point)}</span>
        ))}
      </div>

      {yNode && step?.ySearch && (
        <div className={STRIP_CLASS}>
          <span className={STRIP_LABEL_CLASS}>
            {t('range.yList', { xLo: yNode.xLo, xHi: yNode.xHi })}
          </span>
          {yNode.yList.map((point, index) => {
            const search = step.ySearch as NonNullable<RangeStep['ySearch']>;
            const inWindow = index >= search.lo && index < search.hi;
            const isMid = index === search.mid;
            const isReported = reportedSet.has(formatPoint(point));
            const cls = isMid ? CHIP_SM_ACTIVE_CLASS : isReported ? CHIP_SM_MATCH_CLASS : CHIP_SM_CLASS;
            return (
              <span key={`${index}-${formatPoint(point)}`} className={cls} style={{ opacity: inWindow || isReported ? 1 : 0.45 }}>
                {`${index}:${formatPoint(point)}`}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
