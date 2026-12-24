import { Video } from 'lucide-react';
import type { RouteEntry } from '../../app/routeUtils';

const load = () => import('./VideosPage');

export const VIDEO_ROUTES: readonly RouteEntry[] = Object.freeze([
  {
    id: 'videos',
    path: 'videos',
    load,
    titleKey: 'videos:page.title',
    nav: {
      group: 'workspace',
      topic: 'videos',
      labelKey: 'videos:nav.label',
      icon: Video,
      order: 15,
    },
  },
]);

export default VIDEO_ROUTES;
