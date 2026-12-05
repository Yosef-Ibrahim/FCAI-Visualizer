// @ts-check

import { Trophy } from 'lucide-react';

/**
 * Route table for practice mode.
 *
 * @type {import('../../app/routeUtils').RouteEntry[]}
 */
export const PRACTICE_ROUTES = Object.freeze([
  {
    id: 'practice',
    path: 'practice',
    load: () => import('./PracticePage.jsx'),
    titleKey: 'routes.practice',
    nav: {
      group: 'tools',
      topic: 'practice',
      labelKey: 'catalog:tool.practice.title',
      icon: Trophy,
      order: 10,
    },
  },
]);

export default PRACTICE_ROUTES;
