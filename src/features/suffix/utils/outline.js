// @ts-check

// Accessible node labels for the suffix tree/trie outlines. The component that
// renders the list lives in `components/AccessibleOutline.jsx`; these helpers
// only decide the text for one node so both structures can share it.

/**
 * @param {{ char: string, suffixIndex: number|null }} node
 * @param {(key: string, params?: Record<string, unknown>) => string} t
 */
export function trieNodeLabel(node, t) {
  if (node.char === '') return t('common.rootLabel');
  if (node.suffixIndex !== null) {
    return `${node.char} (${t('common.leafTitle', { index: node.suffixIndex })})`;
  }
  return node.char;
}

/**
 * @param {{ edge: { start: number, end: number, label: string }|null,
 *   suffixIndex: number|null }} node
 * @param {(key: string, params?: Record<string, unknown>) => string} t
 */
export function suffixTreeNodeLabel(node, t) {
  if (!node.edge) return t('common.rootLabel');
  if (node.suffixIndex !== null) {
    return `${t('tree.edgeTitle', node.edge)} → ${t('common.leafTitle', { index: node.suffixIndex })}`;
  }
  return t('tree.edgeTitle', node.edge);
}
