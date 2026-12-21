import { useMemo } from 'react';
import type { DsuSnapshot, DsuStep } from '../engine/disjointSets';
import {
  BOX_STATES,
  CELL_ACTIVE_CLASS,
  CELL_CLASS,
  CELL_PATH_CLASS,
  CELL_ROOT_CLASS,
  CELL_ROW_CLASS,
  EDGE_STATES,
  SCENE_FRAME_CLASS,
  SCENE_SVG_CLASS,
  STRIP_CLASS,
  STRIP_LABEL_CLASS,
  CHIP_SM_CLASS,
  SVG_TEXT_CLASS,
  SVG_SMALL_CLASS,
  VIEWPORT_SHELL_CLASS,
} from '../advancedStructuresStyles';

interface ForestNode {
  id: number;
  x: number;
  y: number;
  root: boolean;
}

interface ForestLayout {
  nodes: ForestNode[];
  edges: Array<{ from: number; to: number }>;
  width: number;
  height: number;
}

function layoutForest(parent: number[]): ForestLayout {
  const children: number[][] = parent.map(() => []);
  parent.forEach((value, index) => {
    if (value !== index) children[value]?.push(index);
  });

  let slot = 0;
  let maxDepth = 0;
  const positions = new Map<number, { x: number; y: number }>();

  const visit = (id: number, depth: number): number => {
    maxDepth = Math.max(maxDepth, depth);
    const kids = children[id] ?? [];
    if (kids.length === 0) {
      const x = 40 + slot * 66;
      slot += 1;
      positions.set(id, { x, y: 34 + depth * 74 });
      return x;
    }
    const xs = kids.map((child) => visit(child, depth + 1));
    const x = (xs[0] + xs[xs.length - 1]) / 2;
    positions.set(id, { x, y: 34 + depth * 74 });
    return x;
  };

  parent.forEach((value, index) => {
    if (value === index) visit(index, 0);
  });

  const nodes: ForestNode[] = parent.map((value, index) => {
    const position = positions.get(index) ?? { x: 40 + index * 66, y: 34 };
    return { id: index, x: position.x, y: position.y, root: value === index };
  });
  const edges: Array<{ from: number; to: number }> = [];
  parent.forEach((value, index) => {
    if (value !== index) edges.push({ from: value, to: index });
  });

  return {
    nodes,
    edges,
    width: Math.max(320, 80 + slot * 66),
    height: Math.max(150, 80 + (maxDepth + 1) * 74),
  };
}

export interface DisjointSetsSceneProps {
  n: number;
  snapshot: DsuSnapshot | null;
  step: DsuStep | null;
  t: (key: string, params?: Record<string, unknown>) => string;
}

export default function DisjointSetsScene({ n, snapshot, step, t }: DisjointSetsSceneProps) {
  const parent = snapshot?.parent ?? [];
  const size = snapshot?.size ?? [];
  const layout = useMemo(() => layoutForest(snapshot?.parent ?? []), [snapshot]);

  if (!snapshot || n === 0) {
    return <div className={SCENE_FRAME_CLASS} />;
  }

  const active = new Set(step?.active ?? []);
  const path = new Set(step?.path ?? []);
  const positionById = new Map(layout.nodes.map((node) => [node.id, node]));

  return (
    <div className={VIEWPORT_SHELL_CLASS}>
      <div className={STRIP_CLASS}>
        <span className={STRIP_LABEL_CLASS}>{t('dsu.parentArray')}</span>
      </div>
      <div className={CELL_ROW_CLASS}>
        {parent.map((value, index) => {
          const isRoot = value === index;
          const cls = active.has(index)
            ? CELL_ACTIVE_CLASS
            : path.has(index)
              ? CELL_PATH_CLASS
              : isRoot
                ? CELL_ROOT_CLASS
                : CELL_CLASS;
          return (
            <div key={index} className={cls}>
              <span className="text-[10px] text-muted-foreground">{index}</span>
              <span>{value}</span>
              {isRoot && <span className="text-[10px] font-normal text-muted-foreground">{t('dsu.sizeTag', { count: size[index] ?? 1 })}</span>}
            </div>
          );
        })}
      </div>

      <div className={SCENE_FRAME_CLASS}>
        <svg
          className={SCENE_SVG_CLASS}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={t('dsu.sceneLabel')}
        >
          {layout.edges.map((edge) => {
            const from = positionById.get(edge.from);
            const to = positionById.get(edge.to);
            if (!from || !to) return null;
            const state = active.has(edge.from) && active.has(edge.to)
              ? 'active'
              : path.has(edge.from) && path.has(edge.to)
                ? 'visited'
                : 'idle';
            return (
              <line
                key={`edge-${edge.from}-${edge.to}`}
                className={EDGE_STATES[state]}
                x1={from.x}
                y1={from.y + 17}
                x2={to.x}
                y2={to.y - 17}
              />
            );
          })}

          {layout.nodes.map((node) => {
            const state = active.has(node.id)
              ? 'active'
              : path.has(node.id)
                ? 'visited'
                : node.root
                  ? 'canonical'
                  : 'idle';
            return (
              <g key={`node-${node.id}`}>
                <circle
                  className={BOX_STATES[state]}
                  cx={node.x}
                  cy={node.y}
                  r={17}
                />
                <text className={SVG_TEXT_CLASS} x={node.x} y={node.y}>{node.id}</text>
                {node.root && (
                  <text className={SVG_SMALL_CLASS} x={node.x} y={node.y + 30}>
                    {t('dsu.sizeTag', { count: size[node.id] ?? 1 })}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className={STRIP_CLASS}>
        <span className={CHIP_SM_CLASS}>{t('dsu.sets', { count: parent.filter((value, index) => value === index).length })}</span>
        <span className={STRIP_LABEL_CLASS}>{t('dsu.pathLabel')}</span>
        {(step?.path ?? []).length === 0 && <span>—</span>}
        {(step?.path ?? []).map((id, index) => (
          <span key={`${id}-${index}`} className={CHIP_SM_CLASS}>{id}</span>
        ))}
      </div>
    </div>
  );
}
