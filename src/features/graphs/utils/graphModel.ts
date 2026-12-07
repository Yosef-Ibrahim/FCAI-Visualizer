// @ts-check

// ── Editable graph model ────────────────────────────────────────────────────
// The canvas-free model behind the graph editor. Nodes carry deterministic
// positions so the SVG scene never has to measure the DOM; engines receive the
// plain `toEngineInput()` projection instead.

export const MIN_NODES = 3;
export const MAX_NODES = 20;
export const DEFAULT_NODE_COUNT = 6;
export const DEFAULT_WEIGHT = 1;
export const MAX_WEIGHT = 99;

export interface GraphNode { id: number; label: string; x: number; y: number; [key: string]: unknown }
export interface GraphEdge { from: number; to: number; weight: number; [key: string]: unknown }
export interface GraphModel { nodes: GraphNode[]; edges: GraphEdge[]; directed: boolean; [key: string]: unknown }
export interface EngineInput { nodes: number[]; edges: Array<[number, number] | [number, number, number] | number[]>; start?: number; directed?: boolean }

/**
 * Positions `count` nodes evenly on a circle centred on the origin.
 *
 * @param {number} count
 * @returns {GraphNode[]}
 */
export function layoutNodes(count: number) {
  const total = clampCount(count);
  const radius = Math.min(200, 60 + total * 15);
  return Array.from({ length: total }, (_, index) => {
    const angle = (2 * Math.PI * index) / total - Math.PI / 2;
    return {
      id: index,
      label: String(index),
      x: Number((radius * Math.cos(angle)).toFixed(2)),
      y: Number((radius * Math.sin(angle)).toFixed(2)),
    };
  });
}

/**
 * @param {number} count
 * @returns {number}
 */
export function clampCount(count: number) {
  if (!Number.isFinite(count)) return DEFAULT_NODE_COUNT;
  return Math.min(MAX_NODES, Math.max(MIN_NODES, Math.trunc(count)));
}

/**
 * Creates an empty graph with laid-out nodes and no edges.
 *
 * @param {number} [count]
 * @param {{ directed?: boolean }} [options]
 * @returns {GraphModel}
 */
export function createGraph(count: number = DEFAULT_NODE_COUNT, options: { directed?: boolean; [key: string]: unknown } = {}): GraphModel {
  return {
    nodes: layoutNodes(count),
    edges: [],
    directed: Boolean(options.directed),
  };
}

/**
 * @param {GraphModel} graph
 * @param {number} from
 * @param {number} to
 * @returns {GraphEdge | null}
 */
export function findEdge(graph: GraphModel, from: number, to: number) {
  return graph.edges.find((edge) => (
    (edge.from === from && edge.to === to)
    || (!graph.directed && edge.from === to && edge.to === from)
  )) ?? null;
}

/**
 * Adds an edge unless it would be a self-loop or a duplicate. Returns the same
 * graph when the edge is rejected.
 *
 * @param {GraphModel} graph
 * @param {number} from
 * @param {number} to
 * @param {number} [weight]
 * @returns {{ graph: GraphModel, edge: GraphEdge | null, error: 'self' | 'duplicate' | 'invalid' | null }}
 */
export function addEdge(graph: GraphModel, from: number, to: number, weight: number = DEFAULT_WEIGHT) {
  const ids = new Set(graph.nodes.map((node) => node.id));
  if (!ids.has(from) || !ids.has(to)) return { graph, edge: null, error: 'invalid' };
  if (from === to) return { graph, edge: null, error: 'self' };
  if (findEdge(graph, from, to)) return { graph, edge: null, error: 'duplicate' };

  const edge = {
    from,
    to,
    weight: clampWeight(weight),
  };
  return { graph: { ...graph, edges: [...graph.edges, edge] }, edge, error: null };
}

/**
 * @param {GraphModel} graph
 * @param {number} from
 * @param {number} to
 * @returns {GraphModel}
 */
export function removeEdge(graph: GraphModel, from: number, to: number) {
  return {
    ...graph,
    edges: graph.edges.filter((edge) => (
      !((edge.from === from && edge.to === to) || (!graph.directed && edge.from === to && edge.to === from))
    )),
  };
}

/**
 * @param {GraphModel} graph
 * @returns {GraphModel}
 */
export function clearEdges(graph: GraphModel) {
  return { ...graph, edges: [] };
}

/**
 * @param {GraphModel} graph
 * @param {boolean} directed
 * @returns {GraphModel}
 */
export function setDirected(graph: GraphModel, directed: boolean) {
  if (graph.directed === directed) return graph;
  if (!directed) {
    // Collapse mirrored pairs so an undirected graph never holds duplicates.
    const seen = new Set();
    const edges = [];
    for (const edge of graph.edges) {
      const key = [edge.from, edge.to].sort((a, b) => a - b).join('-');
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push(edge);
    }
    return { ...graph, directed: false, edges };
  }
  return { ...graph, directed: true };
}

/**
 * @param {number} weight
 * @returns {number}
 */
export function clampWeight(weight: number) {
  if (!Number.isFinite(weight)) return DEFAULT_WEIGHT;
  return Math.min(MAX_WEIGHT, Math.max(1, Math.round(weight)));
}

/**
 * Rebuilds the graph with a new node count, keeping edges whose endpoints both
 * survive.
 *
 * @param {GraphModel} graph
 * @param {number} count
 * @returns {GraphModel}
 */
export function resizeGraph(graph: GraphModel, count: number) {
  const nodes = layoutNodes(count);
  const ids = new Set(nodes.map((node) => node.id));
  return {
    nodes,
    directed: graph.directed,
    edges: graph.edges.filter((edge) => ids.has(edge.from) && ids.has(edge.to)),
  };
}

/**
 * @param {GraphModel} graph
 * @returns {Map<number, { to: number, weight: number }[]>}
 */
export function adjacencyList(graph: GraphModel) {
  /** @type {Map<number, { to: number, weight: number }[]>} */
  const adjacency = new Map(graph.nodes.map((node) => [node.id, []]));
  for (const edge of graph.edges) {
    const from = adjacency.get(edge.from) as Array<{ to: number; weight: number }>;
    const to = adjacency.get(edge.to) as Array<{ to: number; weight: number }>;
    if (!from || !to) continue;
    from.push({ to: edge.to, weight: edge.weight });
    if (!graph.directed) to.push({ to: edge.from, weight: edge.weight });
  }
  return adjacency;
}

/**
 * Projects the editor model onto the plain shape the step generators and the
 * registry use.
 *
 * @param {GraphModel} graph
 * @returns {EngineInput}
 */
export function toEngineInput(graph: GraphModel) {
  return {
    nodes: graph.nodes.map((node) => node.id),
    edges: graph.edges.map((edge) => /** @type {[number, number, number]} */ ([edge.from, edge.to, edge.weight])),
    start: graph.nodes[0]?.id ?? 0,
    directed: graph.directed,
  };
}

/**
 * Builds a connected random graph: a spanning path plus extra edges, all with
 * random weights.
 *
 * @param {number} [count]
 * @param {() => number} [random] Deterministic source in [0, 1) for tests.
 * @returns {GraphModel}
 */
export function randomGraph(count: number = DEFAULT_NODE_COUNT, random = Math.random) {
  let graph = createGraph(count);
  const total = graph.nodes.length;

  for (let index = 1; index < total; index += 1) {
    const target = Math.floor(random() * index);
    graph = addEdge(graph, target, index, 1 + Math.floor(random() * 9)).graph;
  }

  const extra = Math.max(1, Math.floor(total / 2));
  for (let attempt = 0; attempt < extra; attempt += 1) {
    const from = Math.floor(random() * total);
    const to = Math.floor(random() * total);
    if (from === to) continue;
    graph = addEdge(graph, from, to, 1 + Math.floor(random() * 9)).graph;
  }

  return graph;
}

/**
 * @param {GraphEdge[]} edges
 * @returns {number}
 */
export function totalWeight(edges: Array<{ weight?: number }>) {
  return edges.reduce((sum, edge) => sum + (edge.weight ?? 0), 0);
}

/**
 * Resolves a requested start id, falling back to the first node.
 *
 * @param {{ nodes: number[] }} input
 * @param {number | undefined} [start]
 * @returns {number}
 */
export function resolveStart(input: { nodes: number[]; start?: number }, start?: number | undefined): number {
  const requested = start ?? input.start;
  return requested !== undefined && input.nodes.includes(requested) ? requested : (input.nodes[0] ?? 0);
}
