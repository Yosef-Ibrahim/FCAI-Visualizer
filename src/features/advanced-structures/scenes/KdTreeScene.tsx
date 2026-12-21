import { useMemo } from 'react';
import type { KdNode, KdSnapshot, KdStep } from '../engine/kdTree';
import type { Rect } from '../engine/shared';
import { formatPoint } from '../engine/shared';
import {
  POINT_STATES,
  RECT_QUERY_CLASS,
  REGION_ACTIVE_CLASS,
  REGION_IDLE_CLASS,
  REGION_VISITED_CLASS,
  SCENE_FRAME_CLASS,
  SCENE_SVG_CLASS,
  SPLIT_ACTIVE_CLASS,
  SPLIT_IDLE_CLASS,
  STRIP_CLASS,
  STRIP_LABEL_CLASS,
  CHIP_SM_CLASS,
  CHIP_SM_MATCH_CLASS,
  SVG_SMALL_CLASS,
  VIEWPORT_SHELL_CLASS,
} from '../advancedStructuresStyles';

const VIEW_W = 520;
const VIEW_H = 340;
const PAD = 34;

interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

function boundsOf(snapshot: KdSnapshot, rect: Rect | null): Bounds {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const node of Object.values(snapshot.nodes)) {
    if (!node.point) continue;
    minX = Math.min(minX, node.point[0]);
    maxX = Math.max(maxX, node.point[0]);
    minY = Math.min(minY, node.point[1]);
    maxY = Math.max(maxY, node.point[1]);
  }
  if (rect) {
    minX = Math.min(minX, rect[0]);
    maxX = Math.max(maxX, rect[1]);
    minY = Math.min(minY, rect[2]);
    maxY = Math.max(maxY, rect[3]);
  }
  if (!Number.isFinite(minX)) return { minX: 0, maxX: 10, minY: 0, maxY: 10 };
  return { minX: minX - 1, maxX: maxX + 1, minY: minY - 1, maxY: maxY + 1 };
}

export interface KdTreeSceneProps {
  snapshot: KdSnapshot | null;
  rect: Rect | null;
  step: KdStep | null;
  t: (key: string, params?: Record<string, unknown>) => string;
}

export default function KdTreeScene({ snapshot, rect, step, t }: KdTreeSceneProps) {
  const layout = useMemo(() => {
    if (!snapshot) return null;
    const bounds = boundsOf(snapshot, rect);
    const spanX = Math.max(bounds.maxX - bounds.minX, 1e-6);
    const spanY = Math.max(bounds.maxY - bounds.minY, 1e-6);
    const scale = Math.min((VIEW_W - PAD * 2) / spanX, (VIEW_H - PAD * 2) / spanY);
    const toScreenX = (x: number) => PAD + (x - bounds.minX) * scale + ((VIEW_W - PAD * 2) - spanX * scale) / 2;
    const toScreenY = (y: number) => VIEW_H - PAD - (y - bounds.minY) * scale - ((VIEW_H - PAD * 2) - spanY * scale) / 2;

    interface Region { node: KdNode; x0: number; x1: number; y0: number; y1: number; }
    const regions: Region[] = [];
    const splits: Array<{ id: string; axis: 'x' | 'y'; split: number; x0: number; x1: number; y0: number; y1: number }> = [];

    const walk = (id: string, x0: number, x1: number, y0: number, y1: number): void => {
      const node = snapshot.nodes[id];
      if (!node) return;
      regions.push({ node, x0, x1, y0, y1 });
      if (node.point) return;
      if (node.axis === null || node.split === null) return;
      splits.push({ id, axis: node.axis, split: node.split, x0, x1, y0, y1 });
      if (node.axis === 'x') {
        if (node.left) walk(node.left, x0, node.split, y0, y1);
        if (node.right) walk(node.right, node.split, x1, y0, y1);
      } else {
        if (node.left) walk(node.left, x0, x1, y0, node.split);
        if (node.right) walk(node.right, x0, x1, node.split, y1);
      }
    };
    if (snapshot.root) walk(snapshot.root, bounds.minX, bounds.maxX, bounds.minY, bounds.maxY);

    return { bounds, toScreenX, toScreenY, regions, splits };
  }, [snapshot, rect]);

  if (!snapshot || !layout) {
    return <div className={SCENE_FRAME_CLASS} />;
  }

  const created = new Set<string>(step?.created ?? Object.keys(snapshot.nodes));
  const visited = new Set<string>(step?.visited ?? []);
  const reported = new Set<string>((step?.reported ?? []).map(formatPoint));
  const rejected = new Set<string>((step?.rejected ?? []).map(formatPoint));
  const activeId = step?.activeId ?? null;
  const activeNode = activeId ? snapshot.nodes[activeId] : null;

  return (
    <div className={VIEWPORT_SHELL_CLASS}>
      <div className={SCENE_FRAME_CLASS}>
        <svg
          className={SCENE_SVG_CLASS}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={t('kd.sceneLabel')}
        >
          {layout.regions.map(({ node, x0, x1, y0, y1 }) => {
            if (!created.has(node.id)) return null;
            const left = layout.toScreenX(x0);
            const right = layout.toScreenX(x1);
            const top = layout.toScreenY(y1);
            const bottom = layout.toScreenY(y0);
            const state = node.id === activeId ? 'active' : visited.has(node.id) ? 'visited' : 'idle';
            const cls = state === 'active' ? REGION_ACTIVE_CLASS : state === 'visited' ? REGION_VISITED_CLASS : REGION_IDLE_CLASS;
            return (
              <rect
                key={`region-${node.id}`}
                className={cls}
                x={Math.min(left, right)}
                y={Math.min(top, bottom)}
                width={Math.max(1, Math.abs(right - left))}
                height={Math.max(1, Math.abs(bottom - top))}
                data-region={state}
              />
            );
          })}

          {layout.splits.map((entry) => {
            if (!created.has(entry.id)) return null;
            const isActive = entry.id === activeId;
            if (entry.axis === 'x') {
              const x = layout.toScreenX(entry.split);
              const yA = layout.toScreenY(entry.y0);
              const yB = layout.toScreenY(entry.y1);
              return (
                <line
                  key={`split-${entry.id}`}
                  className={isActive ? SPLIT_ACTIVE_CLASS : SPLIT_IDLE_CLASS}
                  x1={x}
                  y1={yA}
                  x2={x}
                  y2={yB}
                />
              );
            }
            const y = layout.toScreenY(entry.split);
            const xA = layout.toScreenX(entry.x0);
            const xB = layout.toScreenX(entry.x1);
            return (
              <line
                key={`split-${entry.id}`}
                className={isActive ? SPLIT_ACTIVE_CLASS : SPLIT_IDLE_CLASS}
                x1={xA}
                y1={y}
                x2={xB}
                y2={y}
              />
            );
          })}

          {rect && (
            <rect
              className={RECT_QUERY_CLASS}
              x={layout.toScreenX(rect[0])}
              y={layout.toScreenY(rect[3])}
              width={Math.max(2, layout.toScreenX(rect[1]) - layout.toScreenX(rect[0]))}
              height={Math.max(2, layout.toScreenY(rect[2]) - layout.toScreenY(rect[3]))}
            />
          )}

          {Object.values(snapshot.nodes).map((node) => {
            if (!node.point || !created.has(node.id)) return null;
            const key = formatPoint(node.point);
            const x = layout.toScreenX(node.point[0]);
            const y = layout.toScreenY(node.point[1]);
            const state = reported.has(key)
              ? 'reported'
              : node.id === activeId
                ? 'active'
                : rejected.has(key)
                  ? 'rejected'
                  : visited.has(node.id)
                    ? 'visited'
                    : 'idle';
            return (
              <g key={`point-${node.id}`}>
                <circle className={POINT_STATES[state]} cx={x} cy={y} r={reported.has(key) ? 7 : 6} />
                <text className={SVG_SMALL_CLASS} x={x} y={y - 15}>{key}</text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className={STRIP_CLASS}>
        <span className={STRIP_LABEL_CLASS}>{t('kd.reported')}</span>
        {(step?.reported ?? []).length === 0 && <span>—</span>}
        {(step?.reported ?? []).map((point) => (
          <span key={formatPoint(point)} className={CHIP_SM_MATCH_CLASS}>{formatPoint(point)}</span>
        ))}
        {activeNode && activeNode.axis && (
          <span className={CHIP_SM_CLASS}>{`${activeNode.axis.toUpperCase()} = ${activeNode.split}`}</span>
        )}
      </div>
    </div>
  );
}
