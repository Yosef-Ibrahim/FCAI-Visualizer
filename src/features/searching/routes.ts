// @ts-check

import { Search } from 'lucide-react';
import { algorithmTitleKey } from '../../app/routeUtils';

const loadPage = () => import('./SearchingPage');

const SEARCH_KEYS = ['linear-search', 'binary-search', 'jump-search'];
const algoTitle = algorithmTitleKey(SEARCH_KEYS);

/**
 * Route table for searching. The course page and the legacy `/searching` entry
 * point share one feature page.
 *
 * @type {import('../../app/routeUtils').RouteEntry[]}
 */
export const SEARCHING_ROUTES = Object.freeze([
  {
    id: 'searching-course',
    path: 'courses/data-structure/searching',
    load: loadPage,
    titleKey: 'catalog:topic.searching.title',
    nav: {
      group: 'courses',
      course: 'data-structure',
      topic: 'searching',
      labelKey: 'catalog:topic.searching.title',
      icon: Search,
      order: 16,
    },
  },
  {
    id: 'searching-course-algo',
    path: 'courses/data-structure/searching/:algo',
    load: loadPage,
    titleKey: algoTitle,
    samples: { algo: 'binary-search' },
  },
  {
    id: 'searching-legacy',
    path: 'searching',
    load: loadPage,
    titleKey: 'routes.searching',
    legacy: true,
  },
  {
    id: 'searching-legacy-algo',
    path: 'searching/:algo',
    load: loadPage,
    titleKey: algoTitle,
    legacy: true,
    samples: { algo: 'binary-search' },
    smokePaths: ['/searching/binary-search'],
  },
]);

export default SEARCHING_ROUTES;
