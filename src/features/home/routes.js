// @ts-check

import { Home as HomeIcon } from 'lucide-react';

/**
 * Route table for the landing page.
 *
 * @type {import('../../app/routeUtils').RouteEntry[]}
 */
export const HOME_ROUTES = Object.freeze([
  {
    id: 'home',
    path: '/',
    index: true,
    load: () => import('./Home.jsx'),
    titleKey: 'routes.home',
    nav: {
      group: 'workspace',
      topic: 'home',
      labelKey: 'nav.home',
      icon: HomeIcon,
      order: 10,
    },
  },
]);

export default HOME_ROUTES;
