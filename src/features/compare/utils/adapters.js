// @ts-check

// Projections from Compare's registry payloads (string node names) onto the
// numeric graph model, and from registry tree/DS steps onto the shared scenes.

/**
 * @param {string[]} nodes
 * @returns {{ id: number, label: string, x: number, y: number }[]}
 */
function circleNodes(nodes) {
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

/**
 * @param {{ nodes: string[], edges: [string, string, number][], start: string }} input
 * @returns {{ model: import('../../graphs/utils/graphModel.js').GraphModel, indexOf: Map<string, number> }}
 */
export function toGraphModel(input) {
  const indexOf = new Map(input.nodes.map((label, index) => [label, index]));
  const edges = input.edges
    .map(([from, to, weight]) => ({ from: indexOf.get(from), to: indexOf.get(to), weight }))
    .filter((edge) => Number.isInteger(edge.from) && Number.isInteger(edge.to));
  return {
    model: { nodes: circleNodes(input.nodes), edges, directed: false },
    indexOf,
  };
}

/**
 * @param {any} step registry graph step (string ids)
 * @param {Map<string, number>} indexOf
 */
export function toGraphSceneStep(step, indexOf) {
  if (!step) return null;
  const payload = step.graph ?? {};
  const mapId = (value) => indexOf.get(String(value));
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
      visited: (payload.visited ?? []).map(mapId).filter((id) => id !== undefined),
      current: mapId(payload.current) ?? null,
      edgeTypes,
      distances,
      path: (payload.path ?? []).map(mapId).filter((id) => id !== undefined),
      mstEdges: (payload.mstEdges ?? []).map((/** @type {any} */ edge) => ({
        from: mapId(edge.from),
        to: mapId(edge.to),
        weight: edge.weight,
      })),
    },
  };
}

/** @param {any} step */
export function treeRootOf(step) {
  return step?.tree ?? null;
}

/** @param {any} step */
export function dsValuesOf(step) {
  return Array.isArray(step?.data?.values) ? step.data.values : [];
}

/** @param {any} step */
export function dsHighlightOf(step) {
  return typeof step?.data?.highlighted === 'number' ? step.data.highlighted : -1;
}
