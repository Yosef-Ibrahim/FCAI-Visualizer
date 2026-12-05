// @ts-check

import { Hash } from 'lucide-react';

/**
 * Route table for the hashing visualizer.
 *
 * @type {import('../../app/routeUtils').RouteEntry[]}
 */
export const HASHING_ROUTES = Object.freeze([
  {
    id: 'hashing',
    path: 'courses/data-structure/hashing',
    load: () => import('./HashingPage.jsx'),
    titleKey: 'catalog:topic.hashing.title',
    nav: {
      group: 'courses',
      course: 'data-structure',
      topic: 'hashing',
      labelKey: 'catalog:topic.hashing.title',
      icon: Hash,
      order: 18,
    },
  },
]);

export default HASHING_ROUTES;
