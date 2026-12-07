// Projections from Compare's registry payloads (string node names) onto the
// numeric graph model, and from registry tree/DS steps onto the shared scenes.

import type { ParsedGraph } from './parsing';

interface PositionedNode {
  id: number;
  label: string;
  x: number;
  y: number;
  [key: string]: unknown;
}

interface CompareGraphPayload {
  edgeTypes?: Record<string, string>;
  distances?: Record<string, number | string>;
  visited?: Array<string | number>;
  current?: string | number | null;
  path?: Array<string | number>;
  mstEdges?: Array<{ from: string | number; to: string | number; weight: number }>;
  [key: string]: unknown;
}

interface CompareStepLike {
  graph?: CompareGraphPayload;
  tree?: unknown;
  data?: { values?: Array<string | number>; highlighted?: number };
  [key: string]: unknown;
}

function circleNodes(nodes: string[]): PositionedNode[] {
  const total = Math.max(nodes.length, 1);
  const radius = Math.min(200, 60 + total * 15);
  return nodes.map((label, index) => {
    const angle = (2 * Math.PI * index) / total - Math.PI / 2;
    return {
      id: index,
      label,
      x: Number((radius * Math.cos(angle)).toFixed(2)),
      y: Number((radius * Math.sin(angle)).toFixed(2)),
    };
  });
}

export function toGraphModel(input: ParsedGraph) {
  const indexOf = new Map<string, number>(input.nodes.map((label, index) => [label, index]));
  const edges = input.edges
    .map(([from, to, weight]) => ({ from: indexOf.get(from), to: indexOf.get(to), weight }))
    .filter((edge): edge is { from: number; to: number; weight: number } => Number.isInteger(edge.from) && Number.isInteger(edge.to));
  return {
    model: { nodes: circleNodes(input.nodes), edges, directed: false },
    indexOf,
  };
}

export function toGraphSceneStep(step: CompareStepLike | null | undefined, indexOf: Map<string, number>) {
  if (!step) return null;
  const payload = step.graph ?? {};
  const mapId = (value: unknown) => indexOf.get(String(value));
  const edgeTypes = Object.fromEntries(
    Object.entries(payload.edgeTypes ?? {}).flatMap(([key, type]) => {
      const [from, to] = key.split('-');
      const a = mapId(from);
      const b = mapId(to);
      return Number.isInteger(a) && Number.isInteger(b) ? [[`${a}-${b}`, type]] : [];
    }),
  );
  const distances = Object.fromEntries(
    Object.entries(payload.distances ?? {}).flatMap(([name, value]) => {
      const id = mapId(name);
      return id === undefined ? [] : [[String(id), value]];
    }),
  );
  return {
    graph: {
      ...payload,
      visited: (payload.visited ?? []).map(mapId).filter((id): id is number => id !== undefined),
      current: mapId(payload.current) ?? null,
      edgeTypes,
      distances,
      path: (payload.path ?? []).map(mapId).filter((id): id is number => id !== undefined),
      mstEdges: (payload.mstEdges ?? [])
        .map((edge) => ({
          from: mapId(edge.from),
          to: mapId(edge.to),
          weight: edge.weight,
        }))
        .filter((edge): edge is { from: number; to: number; weight: number } => edge.from !== undefined && edge.to !== undefined),
    },
  };
}

export function treeRootOf(step: CompareStepLike | null | undefined) {
  return step?.tree ?? null;
}

export function dsValuesOf(step: CompareStepLike | null | undefined): Array<string | number> {
  return Array.isArray(step?.data?.values) ? step.data.values : [];
}

export function dsHighlightOf(step: CompareStepLike | null | undefined): number {
  return typeof step?.data?.highlighted === 'number' ? step.data.highlighted : -1;
}
