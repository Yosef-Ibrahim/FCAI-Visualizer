// @ts-check

/**
 * Route table for the tree feature. `fixedType` pins a course route to one
 * tree; the bare `/trees/:type` routes read the type from the URL instead.
 *
 * @type {{ path: string, fixedType?: string }[]}
 */
export const TREE_ROUTES = Object.freeze([
  { path: 'courses/advanced-data-structure/trees', fixedType: 'bst' },
  { path: 'courses/advanced-data-structure/avl-tree', fixedType: 'avl' },
  { path: 'courses/advanced-data-structure/red-black-tree', fixedType: 'rbt' },
  { path: 'courses/advanced-data-structure/b-tree', fixedType: 'btree' },
  { path: 'courses/advanced-data-structure/trie', fixedType: 'trie' },
  { path: 'trees' },
  { path: 'trees/:type' },
]);

export default TREE_ROUTES;
