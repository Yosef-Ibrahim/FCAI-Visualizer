// @ts-check

import { Scale } from 'lucide-react';

/**
 * Route table for the comparison page.
 *
 * @type {import('../../app/routeUtils').RouteEntry[]}
 */
export const COMPARE_ROUTES = Object.freeze([
  {
    id: 'compare',
    path: 'compare',
    load: () => import('./ComparePage.jsx'),
    titleKey: 'routes.compare',
    nav: {
      group: 'tools',
      topic: 'compare',
      labelKey: 'catalog:tool.compare.title',
      icon: Scale,
      order: 20,
    },
  },
]);

export default COMPARE_ROUTES;
