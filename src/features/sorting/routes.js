// @ts-check

import { ListOrdered } from 'lucide-react';
import { algorithmTitleKey } from '../../app/routeUtils.js';

const loadCourse = () => import('../../pages/courses/DataStructure/Sorting.jsx');
const loadLegacy = () => import('../../pages/Sorting.jsx');

const SORTING_KEYS = ['bubble', 'selection', 'insertion', 'merge', 'quick', 'heap', 'counting', 'radix'];
const algoTitle = algorithmTitleKey(SORTING_KEYS);

/**
 * Route table for sorting. The course page and the legacy `/sorting` page are
 * separate entry points until the feature move in the final sweep.
 *
 * @type {import('../../app/routeUtils').RouteEntry[]}
 */
export const SORTING_ROUTES = Object.freeze([
  {
    id: 'sorting-course',
    path: 'courses/data-structure/sorting',
    load: loadCourse,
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
    load: loadCourse,
    titleKey: algoTitle,
    samples: { algo: 'bubble' },
  },
  {
    id: 'sorting-legacy',
    path: 'sorting',
    load: loadLegacy,
    titleKey: 'routes.sorting',
    legacy: true,
  },
  {
    id: 'sorting-legacy-algo',
    path: 'sorting/:algo',
    load: loadLegacy,
    titleKey: algoTitle,
    legacy: true,
    samples: { algo: 'bubble' },
    smokePaths: ['/sorting/bubble'],
  },
]);

export default SORTING_ROUTES;
