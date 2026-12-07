import { describe, expect, it } from 'vitest';
import { bfs } from './bfs';
import { dfs } from './dfs';
import { dijkstra } from './dijkstra';
import { prim } from './prim';
import { kruskal } from './kruskal';
import { GRAPH_STRATEGIES, getGraphStrategy, runGraphAlgorithm } from './index';
import {
  addEdge,
  adjacencyList,
  createGraph,
  randomGraph,
  resizeGraph,
  setDirected,
  toEngineInput,
  totalWeight,
} from '../utils/graphModel';

/** Unweighted connected graph used by the traversal tests. */
const TRAVERSAL = {
  nodes: [0, 1, 2, 3, 4],
  edges: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]],
  start: 0,
  directed: false,
};

/** Directed acyclic graph with a cross edge (2 → 3). */
const CROSS = {
  nodes: [0, 1, 2, 3],
  edges: [[0, 1], [0, 2], [1, 3], [2, 3]],
  start: 0,
  directed: true,
};

/** Weighted graph with one node unreachable from 0. */
const WEIGHTED = {
  nodes: [0, 1, 2, 3, 4],
  edges: [[0, 1, 4], [0, 2, 2], [1, 2, 1], [1, 3, 5], [2, 3, 8], [2, 4, 10], [3, 4, 2]],
  start: 0,
  directed: false,
};

const last = (steps: Array<{ graph: { order?: number[]; visited?: number[]; edgeTypes?: Record<string, string>; distances?: Record<string, number>; path?: number[]; pathCost?: number; mstEdges?: Array<{ from: number; to: number; weight: number }>; mstCost?: number; [key: string]: unknown }; msgKey?: string; [key: string]: unknown }>) => steps[steps.length - 1];

describe('bfs', () => {
  it('visits nodes level by level', () => {
    const steps = bfs(TRAVERSAL);

    expect(last(steps).graph.order).toEqual([0, 1, 2, 3, 4]);
    expect(steps[0].graph.current).toBe(0);
    expect(steps[0].msgKey).toBe('steps:graphs.bfs.start');
  });

  it('leaves unreachable nodes unvisited', () => {
    const steps = bfs({
      nodes: [0, 1, 2, 3],
      edges: [[0, 1], [2, 3]],
      start: 0,
      directed: false,
    });

    expect(last(steps).graph.visited).toEqual([0, 1]);
    expect(last(steps).graph.order).toEqual([0, 1]);
  });

  it('follows edge direction in a directed graph', () => {
    const input = { nodes: [0, 1], edges: [[1, 0]], start: 1, directed: true };
    expect(last(bfs(input)).graph.order).toEqual([1, 0]);

    const reversed = { nodes: [0, 1], edges: [[0, 1]], start: 1, directed: true };
    expect(last(bfs(reversed)).graph.order).toEqual([1]);
  });

  it('falls back to the first node when the start is out of range', () => {
    const steps = bfs(TRAVERSAL, { start: 99 });
    expect(steps[0].graph.current).toBe(0);
    expect(last(steps).graph.order).toEqual([0, 1, 2, 3, 4]);
  });
});

describe('dfs', () => {
  it('goes as deep as possible before backtracking', () => {
    const steps = dfs(TRAVERSAL);
    expect(last(steps).graph.order).toEqual([0, 1, 3, 2, 4]);
  });

  it('classifies tree, back, forward and cross edges', () => {
    const cross = last(dfs(CROSS)).graph.edgeTypes;
    expect(cross?.['0-1']).toBe('tree');
    expect(cross?.['1-3']).toBe('tree');
    expect(cross?.['2-3']).toBe('cross');

    const forward = last(dfs({
      nodes: [0, 1, 2],
      edges: [[0, 1], [0, 2], [1, 2]],
      start: 0,
      directed: true,
    })).graph.edgeTypes;
    expect(forward?.['0-2']).toBe('forward');

    const back = last(dfs({
      nodes: [0, 1, 2],
      edges: [[0, 1], [1, 0], [1, 2]],
      start: 0,
      directed: true,
    })).graph.edgeTypes;
    expect(back?.['1-0']).toBe('back');
  });

  it('respects direction and skips unreachable nodes', () => {
    const steps = dfs({ nodes: [0, 1, 2], edges: [[0, 1]], start: 0, directed: true });
    expect(last(steps).graph.order).toEqual([0, 1]);
  });

  it('clamps an out-of-range start', () => {
    expect(dfs(TRAVERSAL, { start: -4 })[0].graph.current).toBe(0);
  });
});

describe('dijkstra', () => {
  it('computes the shortest distances and the final path', () => {
    const steps = dijkstra(WEIGHTED);

    expect(last(steps).graph.distances).toEqual({
      0: 0, 1: 3, 2: 2, 3: 8, 4: 10,
    });
    expect(last(steps).graph.path).toEqual([0, 2, 1, 3, 4]);
    expect(last(steps).graph.pathCost).toBe(10);
    expect(last(steps).msgKey).toBe('steps:graphs.dijkstra.path');
  });

  it('reports an unreachable destination instead of a path', () => {
    const steps = dijkstra({ nodes: [0, 1, 2], edges: [[0, 1, 5]], start: 0, directed: false });

    expect(last(steps).graph.distances?.[2]).toBe(Infinity);
    expect(last(steps).graph.path).toEqual([]);
    expect(last(steps).msgKey).toBe('steps:graphs.dijkstra.unreachable');
  });

  it('honours directed edges', () => {
    const steps = dijkstra({ nodes: [0, 1], edges: [[1, 0, 4]], start: 0, directed: true });
    expect(last(steps).graph.distances?.[1]).toBe(Infinity);
  });

  it('starts from the requested node', () => {
    const steps = dijkstra(WEIGHTED, { start: 4 });
    expect(steps[0].graph.source).toBe(4);
    expect(last(steps).graph.distances?.[4]).toBe(0);
  });
});

describe('prim and kruskal', () => {
  const MST = {
    nodes: [0, 1, 2, 3],
    edges: [[0, 1, 1], [1, 2, 2], [0, 2, 5], [2, 3, 3]],
    start: 0,
    directed: false,
  };

  it('prim builds a minimum spanning tree of the expected weight', () => {
    const steps = prim(MST);
    expect(last(steps).graph.totalWeight).toBe(6);
    expect(last(steps).graph.mstEdges).toHaveLength(3);
  });

  it('kruskal builds the same weight and skips cycle edges', () => {
    const steps = kruskal(MST);
    expect(last(steps).graph.totalWeight).toBe(6);

    const skip = steps.find((step) => step.msgKey === 'steps:graphs.kruskal.skip');
    expect(skip?.graph.examined).toEqual({ from: 0, to: 2, weight: 5, order: 2 });
  });

  it('stops early when the graph is disconnected', () => {
    const steps = prim({ nodes: [0, 1, 2, 3], edges: [[0, 1, 1], [2, 3, 1]], start: 0, directed: false });
    expect(last(steps).graph.totalWeight).toBe(1);
    expect(last(steps).graph.mstEdges).toHaveLength(1);
  });
});

describe('graph strategies', () => {
  it('exposes every algorithm through the map', () => {
    expect(Object.keys(GRAPH_STRATEGIES).sort()).toEqual(['bfs', 'dfs', 'dijkstra', 'kruskal', 'prim']);
    expect(getGraphStrategy('nope')).toBe(GRAPH_STRATEGIES.bfs);
    expect(runGraphAlgorithm('bfs', TRAVERSAL).length).toBeGreaterThan(0);
  });
});

describe('graph model', () => {
  it('rejects self loops, duplicates and unknown endpoints', () => {
    const graph = createGraph(4);
    expect(addEdge(graph, 0, 0).error).toBe('self');
    expect(addEdge(graph, 0, 9).error).toBe('invalid');

    const once = addEdge(graph, 0, 1, 3).graph;
    expect(addEdge(once, 1, 0).error).toBe('duplicate');
    expect(addEdge(once, 0, 1).graph.edges).toHaveLength(1);
  });

  it('collapses mirrored pairs when switching to undirected', () => {
    let graph = createGraph(3, { directed: true });
    graph = addEdge(graph, 0, 1, 2).graph;
    graph = addEdge(graph, 1, 0, 7).graph;
    expect(graph.edges).toHaveLength(2);

    const undirected = setDirected(graph, false);
    expect(undirected.edges).toHaveLength(1);
  });

  it('projects onto the engine input and builds adjacency both ways', () => {
    let graph = createGraph(3);
    graph = addEdge(graph, 0, 2, 4).graph;

    expect(toEngineInput(graph)).toEqual({
      nodes: [0, 1, 2],
      edges: [[0, 2, 4]],
      start: 0,
      directed: false,
    });
    expect(adjacencyList(graph).get(2)).toEqual([{ to: 0, weight: 4 }]);
    expect(totalWeight(graph.edges)).toBe(4);
  });

  it('resizes within the supported bounds and keeps surviving edges', () => {
    let graph = createGraph(6);
    graph = addEdge(graph, 0, 5, 2).graph;
    graph = addEdge(graph, 0, 1, 2).graph;

    const smaller = resizeGraph(graph, 2);
    expect(smaller.nodes).toHaveLength(3);
    expect(smaller.edges).toEqual([{ from: 0, to: 1, weight: 2 }]);

    expect(resizeGraph(graph, 99).nodes).toHaveLength(20);
  });

  it('builds a connected random graph', () => {
    const values = [0.1, 0.4, 0.7, 0.2, 0.9, 0.5, 0.3, 0.8, 0.6];
    let index = 0;
    const graph = randomGraph(5, () => values[index++ % values.length]);

    expect(graph.nodes).toHaveLength(5);
    expect(graph.edges.length).toBeGreaterThanOrEqual(4);
  });
});
