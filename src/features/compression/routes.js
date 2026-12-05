// @ts-check

import { FileArchive, Image } from 'lucide-react';

const load = () => import('./CompressionPage.jsx');
const course = { group: 'courses', course: 'information-theory-compression' };

export const COMPRESSION_ROUTE = '/courses/information-theory-compression';

/**
 * Route table for the compression feature. Both parts share one page; the
 * algorithm is switched in place so the URL never grows per algorithm.
 *
 * @type {import('../../app/routeUtils').RouteEntry[]}
 */
export const COMPRESSION_ROUTES = Object.freeze([
  {
    id: 'compression-lossless',
    path: 'courses/information-theory-compression/lossless',
    load,
    props: { part: 'lossless' },
    titleKey: 'catalog:topic.lossless-compression.title',
    nav: {
      ...course,
      topic: 'lossless-compression',
      labelKey: 'catalog:topic.lossless-compression.title',
      icon: FileArchive,
      order: 11,
    },
  },
  {
    id: 'compression-lossy',
    path: 'courses/information-theory-compression/lossy',
    load,
    props: { part: 'lossy' },
    titleKey: 'catalog:topic.lossy-compression.title',
    nav: {
      ...course,
      topic: 'lossy-compression',
      labelKey: 'catalog:topic.lossy-compression.title',
      icon: Image,
      order: 12,
    },
  },
]);

export default COMPRESSION_ROUTES;
