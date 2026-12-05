// @ts-check

export const GROUPS = Object.freeze({
  sorting: { category: 'sorting', defaults: ['bubble', 'quick'] },
  searching: { category: 'searching', defaults: ['linear-search', 'binary-search'] },
  'graph-traversal': {
    category: 'graphs', ids: ['bfs', 'dfs'], defaults: ['bfs', 'dfs'], input: 'graph',
  },
  'graph-mst': {
    category: 'graphs', ids: ['prim', 'kruskal'], defaults: ['prim', 'kruskal'], input: 'graph',
  },
  'data-structures': {
    category: 'data-structures', ids: ['stack-ds', 'queue-ds'], defaults: ['stack-ds', 'queue-ds'], input: 'operations',
  },
  trees: {
    category: 'trees', ids: ['bst', 'avl'], defaults: ['bst', 'avl'], input: 'tree',
  },
});

export const PRESET_LABEL_KEYS = Object.freeze({
  Random: 'presets.random',
  Sorted: 'presets.sorted',
  Reversed: 'presets.reversed',
  Duplicates: 'presets.duplicates',
  Zigzag: 'presets.zigzag',
  Interleaved: 'presets.interleaved',
  'Remove all': 'presets.removeAll',
  'LIFO vs FIFO': 'presets.lifoFifo',
  Weighted: 'presets.weighted',
  Cycle: 'presets.cycle',
  Grid: 'presets.grid',
});

export const INITIAL_INPUT = '30, 20, 40, 10, 25, 35, 50';
export const INITIAL_GRAPH = 'A-B:4, A-C:2, B-D:5, C-D:8, C-E:10, D-E:2';
export const INITIAL_OPERATIONS = 'insert 10, insert 20, insert 30, delete, insert 40, delete, insert 50';
export const INITIAL_TREE = '10, 20, 30, 40, 50, 60, 70';

export const TREE_PRESETS = Object.freeze({
  Sorted: INITIAL_TREE,
  Zigzag: '50, 10, 60, 20, 70, 30, 80',
  Duplicates: '30, 30, 20, 20, 40, 40, 10',
});

export const OPERATION_PRESETS = Object.freeze({
  'LIFO vs FIFO': INITIAL_OPERATIONS,
  'Remove all': 'insert 5, insert 10, insert 15, delete, delete, delete',
  Interleaved: 'insert 1, insert 2, delete, insert 3, delete, insert 4, delete',
});

export const GRAPH_PRESETS = Object.freeze({
  Weighted: INITIAL_GRAPH,
  Cycle: 'A-B:1, B-C:2, C-D:3, D-A:4, A-C:5',
  Grid: 'A-B:2, A-C:3, B-D:1, C-D:4, C-E:6, D-E:2, D-F:5, E-F:1',
});
