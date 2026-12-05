// @ts-check

/**
 * Route table for the suffix suite. Each route pins one structure; the
 * `?text=` search param is handled by `useSuffix`.
 *
 * @type {{ path: string, structure: string }[]}
 */
export const SUFFIX_ROUTES = Object.freeze([
  { path: 'courses/advanced-data-structure/suffix-trie', structure: 'suffix-trie' },
  { path: 'courses/advanced-data-structure/suffix-tree', structure: 'suffix-tree' },
  { path: 'courses/advanced-data-structure/suffix-array', structure: 'suffix-array' },
]);

export default SUFFIX_ROUTES;
