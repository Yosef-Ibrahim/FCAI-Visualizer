import { Lock } from 'lucide-react';
import type { RouteEntry } from '../../app/routeUtils';

/**
 * Route table for the concurrency playground. It lives under "Learning tools"
 * next to the comparison page.
 */
export const CONCURRENCY_ROUTES: RouteEntry[] = [
  {
    id: 'concurrency',
    path: 'concurrency',
    load: () => import('./ConcurrencyPage'),
    titleKey: 'routes.concurrency',
    nav: {
      group: 'tools',
      topic: 'concurrency',
      labelKey: 'catalog:tool.concurrency.title',
      icon: Lock,
      order: 30,
    },
  },
];

export default CONCURRENCY_ROUTES;
