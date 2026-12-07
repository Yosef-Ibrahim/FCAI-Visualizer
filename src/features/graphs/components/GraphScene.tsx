// @ts-check

import { useT } from '@/hooks/useT';
import SvgCameraViewport from '../../../shared/components/SvgCameraViewport';
import {
  GX_BADGE_RECT_CLASS,
  GX_BADGE_TEXT_CLASS,
  GX_EDGE_ARROW_CLASS,
  GX_EDGE_LABEL_BG_CLASS,
  GX_EDGE_LABEL_CLASS,
  GX_NODE_CLASS,
  GX_NODE_LABEL_CLASS,
  edgeLineClass,
  nodeCircleClass,
} from '../gxStyles';

const NODE_R = 22;
const PAD = 60;

/**
 * @param {number | null | undefined} value
 * @returns {string}
 */
function formatDistance(value: number | string | null | undefined): string {
  return Number.isFinite(value ?? NaN) ? String(value) : '∞';
}

/**
 * One scene for every graph algorithm: nodes, weighted/directed edges, the
 * current traversal state and (for Dijkstra) distance badges.
 *
 * @param {{
 *   graph: import('../utils/graphModel').GraphModel,
 *   step: import('../engine/steps').GraphStep | null,
 *   pendingSource?: number | null,
 *   onNodeClick?: (id: number) => void,
 *   interactive?: boolean,
 * }} props
 */
export default function GraphScene({
  graph,
  step,
  pendingSource = null,
  onNodeClick,
  interactive = true,
}: { graph: { nodes: Array<{ id: number; x: number; y: number; [key: string]: unknown }>; edges: Array<{ from: number; to: number; weight?: number; [key: string]: unknown }>; directed?: boolean; [key: string]: unknown }; step?: { graph?: { visited?: number[]; frontier?: number[]; current?: number | null; activeEdge?: [number, number] | null; mstEdges?: Array<{ from: number; to: number }>; pathEdges?: Array<{ from: number; to: number }>; distances?: Record<string, number | string>; [key: string]: unknown }; [key: string]: unknown } | null; pendingSource?: number | null; onNodeClick?: (id: number) => void; interactive?: boolean }) {
  const t = useT('graphs');
  const nodes = graph.nodes;
  const payload = step?.graph ?? {};
  const visited = new Set(/** @type {number[]} */ (payload.visited ?? []));
  const current = typeof payload.current === 'number' ? payload.current : null;
  const edgeTypes = (payload.edgeTypes ?? {}) as Record<string, string>;
  const distances = /** @type {Record<string, number>} */ (payload.distances ?? {});
  const path = Array.isArray(payload.path) ? payload.path : [];
  const pathKeys = new Set(
    path.slice(0, -1).map((id, index) => `${id}-${path[index + 1]}`),
  );
  const mstKeys = new Set(
    (Array.isArray(payload.mstEdges) ? payload.mstEdges : [])
      .map((edge: { from: number; to: number }) => `${/** @type {{ from: number, to: number }} */ (edge).from}-${/** @type {{ from: number, to: number }} */ (edge).to}`),
  );

  const spread = nodes.reduce(
    (max, node) => Math.max(max, Math.abs(node.x) + NODE_R, Math.abs(node.y) + NODE_R),
    NODE_R,
  );
  const size = spread * 2 + PAD * 2;

  /** @param {{ from: number, to: number }} edge */
  function edgeModifier(edge: { from: number; to: number }) {
    const forward = `${edge.from}-${edge.to}`;
    const backward = `${edge.to}-${edge.from}`;
    if (mstKeys.has(forward) || mstKeys.has(backward)) return 'mst';
    const type = edgeTypes[forward] ?? edgeTypes[backward];
    if (type) return type;
    if (pathKeys.has(forward) || pathKeys.has(backward)) return 'path';
    return '';
  }

  return (
    <SvgCameraViewport
      contentWidth={size}
      contentHeight={size}
      ariaLabel={t('scene.aria')}
    >
      <defs>
        <marker
          id="gx-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" className={GX_EDGE_ARROW_CLASS} />
        </marker>
      </defs>

      <g transform={`translate(${size / 2}, ${size / 2})`}>
        {graph.edges.map((edge: { from: number; to: number; weight?: number }) => {
          const from = nodes.find((node) => node.id === edge.from);
          const to = nodes.find((node) => node.id === edge.to);
          if (!from || !to) return null;

          const dx = to.x - from.x;
          const dy = to.y - from.y;
          const length = Math.hypot(dx, dy) || 1;
          const ux = dx / length;
          const uy = dy / length;
          const startX = from.x + ux * NODE_R;
          const startY = from.y + uy * NODE_R;
          const endX = to.x - ux * NODE_R;
          const endY = to.y - uy * NODE_R;
          const midX = (from.x + to.x) / 2;
          const midY = (from.y + to.y) / 2;

          return (
            <g key={`${edge.from}-${edge.to}-${edge.weight}`}>
              <line
                className={edgeLineClass(edgeModifier(edge))}
                x1={startX}
                y1={startY}
                x2={endX}
                y2={endY}
                markerEnd={graph.directed ? 'url(#gx-arrow)' : undefined}
              />
              <rect
                className={GX_EDGE_LABEL_BG_CLASS}
                x={midX - 11}
                y={midY - 9}
                width={22}
                height={18}
                rx={6}
              />
              <text className={GX_EDGE_LABEL_CLASS} x={midX} y={midY + 4} textAnchor="middle">
                {edge.weight}
              </text>
            </g>
          );
        })}

        {nodes.map((node) => {
          const isVisited = visited.has(node.id);
          const isCurrent = current === node.id;
          const isPending = pendingSource === node.id;
          const isMst = mstKeys.size > 0 && [...mstKeys].some((key) => String(key).split('-').includes(String(node.id)));
          const distance = distances[String(node.id)];

          return (
            <g
              key={node.id}
              className={`group ${GX_NODE_CLASS}`}
              role={interactive ? 'button' : undefined}
              tabIndex={interactive ? 0 : undefined}
              aria-label={t('scene.nodeAria', { id: node.label })}
              onPointerDown={interactive
                ? (event) => {
                  // The shared camera viewport captures the pointer on its own
                  // container, so selection has to happen before the drag starts.
                  event.stopPropagation();
                  onNodeClick?.(node.id);
                }
                : undefined}
              onKeyDown={interactive
                ? (event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onNodeClick?.(node.id);
                  }
                }
                : undefined}
            >
              <circle className={nodeCircleClass({ visited: isVisited, mst: isMst, pending: isPending, current: isCurrent })} cx={node.x} cy={node.y} r={NODE_R} />
              <text className={GX_NODE_LABEL_CLASS} x={node.x} y={node.y + 5} textAnchor="middle">
                {String(node.label)}
              </text>
              {distance !== undefined && (
                <g>
                  <rect className={GX_BADGE_RECT_CLASS} x={node.x - 15} y={node.y + NODE_R + 2} width={30} height={18} rx={9} />
                  <text className={GX_BADGE_TEXT_CLASS} x={node.x} y={node.y + NODE_R + 15} textAnchor="middle">
                    {formatDistance(typeof distance === "number" ? distance : Number(distance))}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </g>
    </SvgCameraViewport>
  );
}
