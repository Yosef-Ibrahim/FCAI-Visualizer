import { beforeEach, describe, expect, it } from 'vitest';
import { useGraphsStore, selectStep } from './graphsStore';

const get = () => useGraphsStore.getState();

describe('graphs store', () => {
  beforeEach(() => {
    useGraphsStore.setState(useGraphsStore.getInitialState(), true);
  });

  it('starts on BFS with an empty six-node graph', () => {
    expect(get().algo).toBe('bfs');
    expect(get().graph.nodes).toHaveLength(6);
    expect(get().graph.edges).toEqual([]);
    expect(get().steps).toEqual([]);
    expect(get().stepIdx).toBe(-1);
    expect(get().pendingSource).toBeNull();
  });

  it('creates an edge from two node selections', () => {
    get().selectNode(0);
    expect(get().pendingSource).toBe(0);

    get().selectNode(1);
    expect(get().graph.edges).toEqual([{ from: 0, to: 1, weight: 1 }]);
    expect(get().pendingSource).toBeNull();
    expect(get().notice).toBeNull();
  });

  it('rejects duplicates and self loops with a translated notice', () => {
    get().selectNode(0);
    get().selectNode(1);

    get().selectNode(0);
    get().selectNode(1);
    expect(get().notice).toEqual({ type: 'error', key: 'graphs:errors.duplicateEdge' });

    get().selectNode(2);
    get().selectNode(2);
    expect(get().notice).toEqual({ type: 'error', key: 'graphs:errors.selfLoop' });
    expect(get().graph.edges).toHaveLength(1);
  });

  it('uses the configured weight for new edges', () => {
    get().setWeight(7);
    get().selectNode(1);
    get().selectNode(2);
    expect(get().graph.edges[0].weight).toBe(7);
  });

  it('switching to undirected collapses a mirrored pair', () => {
    get().setDirected(true);
    get().selectNode(0);
    get().selectNode(1);
    get().selectNode(1);
    get().selectNode(0);
    expect(get().graph.edges).toHaveLength(2);

    get().setDirected(false);
    expect(get().graph.edges).toHaveLength(1);
  });

  it('resizes the graph and clamps the start node', () => {
    get().setNodeCount(20);
    get().setStart(19);
    get().setNodeCount(4);

    expect(get().graph.nodes).toHaveLength(4);
    expect(get().start).toBe(0);
  });

  it('runs the active algorithm and shows the final step', () => {
    get().selectNode(0);
    get().selectNode(1);
    get().run();

    const step = selectStep(get());
    expect(get().steps.length).toBeGreaterThan(0);
    expect(get().stepIdx).toBe(get().steps.length - 1);
    expect(get().playing).toBe(false);
    expect((step as { graph?: { visited?: unknown } } | null)?.graph?.visited).toContain(0);
  });

  it('switching algorithm keeps the graph but resets playback', () => {
    get().selectNode(0);
    get().selectNode(1);
    get().run();
    get().setAlgo('dijkstra');

    expect(get().algo).toBe('dijkstra');
    expect(get().steps).toEqual([]);
    expect(get().stepIdx).toBe(-1);
    expect(get().graph.edges).toHaveLength(1);
  });

  it('ignores unknown algorithms and out-of-range starts', () => {
    get().setAlgo('nope');
    expect(get().algo).toBe('bfs');

    get().setStart(42);
    expect(get().start).toBe(0);
  });

  it('controls playback inside the trace bounds', () => {
    get().selectNode(0);
    get().selectNode(1);
    get().run();
    const total = get().steps.length;

    get().togglePlay();
    expect(get().playing).toBe(true);
    expect(get().stepIdx).toBe(0);

    get().seek(999);
    expect(get().stepIdx).toBe(total - 1);
    expect(get().playing).toBe(false);

    get().seek(0);
    get().prev();
    expect(get().stepIdx).toBe(0);

    get().next();
    expect(get().stepIdx).toBe(Math.min(1, total - 1));

    get().resetPlayback();
    expect(get().stepIdx).toBe(-1);
  });

  it('clears edges and resets the graph shape', () => {
    get().selectNode(0);
    get().selectNode(1);
    get().clearAllEdges();
    expect(get().graph.edges).toEqual([]);

    get().randomize?.();
    expect(get().graph.edges.length).toBeGreaterThan(0);

    get().createNewGraph();
    expect(get().graph.edges).toEqual([]);
    expect(get().pendingSource).toBeNull();
  });
});
