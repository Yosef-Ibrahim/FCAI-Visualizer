// @ts-check

export const COMPRESSION_ROUTE = '/courses/information-theory-compression';

/**
 * Route table for the compression feature. Both parts share one page; the
 * algorithm is switched in place so the URL never grows per algorithm.
 *
 * @type {{ part: 'lossless' | 'lossy', path: string }[]}
 */
export const COMPRESSION_ROUTES = Object.freeze([
  { part: 'lossless', path: 'courses/information-theory-compression/lossless' },
  { part: 'lossy', path: 'courses/information-theory-compression/lossy' },
]);

export default COMPRESSION_ROUTES;
