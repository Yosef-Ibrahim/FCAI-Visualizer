// @ts-check

/**
 * Route table for the graph feature. The page reads its algorithm from
 * `:algo` and falls back to BFS, so the bare routes stay valid deep links.
 *
 * @type {{ path: string }[]}
 */
export const GRAPH_ROUTES = Object.freeze([
  { path: 'graphs' },
  { path: 'graphs/:algo' },
  { path: 'courses/data-structure/graphs' },
  { path: 'courses/data-structure/graphs/:algo' },
]);

export default GRAPH_ROUTES;
