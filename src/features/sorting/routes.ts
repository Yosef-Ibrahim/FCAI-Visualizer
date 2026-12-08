// @ts-check

import { ListOrdered } from 'lucide-react';
import { algorithmTitleKey } from '../../app/routeUtils';

const loadPage = () => import('./SortingPage');

const SORTING_KEYS = ['bubble', 'selection', 'insertion', 'merge', 'quick', 'heap', 'counting', 'radix'];
const algoTitle = algorithmTitleKey(SORTING_KEYS);

/**
 * Route table for sorting. The course page and the legacy `/sorting` entry
 * point share one feature page.
 *
 * @type {import('../../app/routeUtils').RouteEntry[]}
 */
export const SORTING_ROUTES = Object.freeze([
  {
    id: 'sorting-course',
    path: 'courses/data-structure/sorting',
    load: loadPage,
    titleKey: 'catalog:topic.sorting.title',
    nav: {
      group: 'courses',
      course: 'data-structure',
      topic: 'sorting',
      labelKey: 'catalog:topic.sorting.title',
      icon: ListOrdered,
      order: 15,
    },
  },
  {
    id: 'sorting-course-algo',
    path: 'courses/data-structure/sorting/:algo',
    load: loadPage,
    titleKey: algoTitle,
    samples: { algo: 'bubble' },
  },
  {
    id: 'sorting-legacy',
    path: 'sorting',
    load: loadPage,
    titleKey: 'routes.sorting',
    legacy: true,
  },
  {
    id: 'sorting-legacy-algo',
    path: 'sorting/:algo',
    load: loadPage,
    titleKey: algoTitle,
    legacy: true,
    samples: { algo: 'bubble' },
    smokePaths: ['/sorting/bubble'],
  },
]);

export default SORTING_ROUTES;
