// @ts-check

import { Network } from 'lucide-react';
import { algorithmTitleKey } from '../../app/routeUtils.js';
import { GRAPH_ALGO_IDS } from './engine/index.js';

const load = () => import('./GraphsPage.jsx');
const algoTitle = algorithmTitleKey([...GRAPH_ALGO_IDS]);

/**
 * Route table for the graph feature. The page reads its algorithm from
 * `:algo` and falls back to BFS, so the bare routes stay valid deep links.
 *
 * @type {import('../../app/routeUtils').RouteEntry[]}
 */
export const GRAPH_ROUTES = Object.freeze([
  {
    id: 'graphs-legacy',
    path: 'graphs',
    load,
    titleKey: 'routes.graphs',
    legacy: true,
  },
  {
    id: 'graphs-legacy-algo',
    path: 'graphs/:algo',
    load,
    titleKey: algoTitle,
    legacy: true,
    samples: { algo: 'bfs' },
    smokePaths: ['/graphs/bfs', '/graphs/dfs', '/graphs/dijkstra'],
  },
  {
    id: 'graphs-course',
    path: 'courses/data-structure/graphs',
    load,
    titleKey: 'catalog:topic.graphs.title',
    nav: {
      group: 'courses',
      course: 'data-structure',
      topic: 'graphs',
      labelKey: 'catalog:topic.graphs.title',
      icon: Network,
      order: 17,
    },
  },
  {
    id: 'graphs-course-algo',
    path: 'courses/data-structure/graphs/:algo',
    load,
    titleKey: algoTitle,
    samples: { algo: 'bfs' },
    smokePaths: ['/courses/data-structure/graphs/dfs', '/courses/data-structure/graphs/dijkstra'],
  },
]);

export default GRAPH_ROUTES;
