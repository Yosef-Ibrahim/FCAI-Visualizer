// @ts-check

import { Database } from 'lucide-react';

/**
 * Route table for the File Management & Processing (IS321) workbench.
 *
 * @type {import('../../app/routeUtils').RouteEntry[]}
 */
export const FILE_MANAGEMENT_ROUTES = Object.freeze([
  {
    id: 'file-management-workbench',
    path: 'courses/file-management/workbench',
    load: () => import('./FileManagementPage.jsx'),
    titleKey: 'catalog:topic.workbench.title',
    nav: {
      group: 'courses',
      course: 'file-management',
      topic: 'workbench',
      labelKey: 'catalog:topic.workbench.title',
      icon: Database,
      order: 11,
    },
  },
]);

export default FILE_MANAGEMENT_ROUTES;
