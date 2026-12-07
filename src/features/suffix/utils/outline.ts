// Accessible node labels for the suffix tree/trie outlines. The component that
// renders the list lives in `components/AccessibleOutline.tsx`; these helpers
// only decide the text for one node so both structures can share it.

type TranslateFn = (key: string, params?: Record<string, unknown>) => string;

export function trieNodeLabel(node: { char: string; suffixIndex: number | null }, t: TranslateFn): string {
  if (node.char === '') return t('common.rootLabel');
  if (node.suffixIndex !== null) {
    return `${node.char} (${t('common.leafTitle', { index: node.suffixIndex })})`;
  }
  return node.char;
}

export function suffixTreeNodeLabel(
  node: { edge: { start: number; end: number; label: string } | null; suffixIndex: number | null },
  t: TranslateFn,
): string {
  if (!node.edge) return t('common.rootLabel');
  if (node.suffixIndex !== null) {
    return `${t('tree.edgeTitle', { ...node.edge })} → ${t('common.leafTitle', { index: node.suffixIndex })}`;
  }
  return t('tree.edgeTitle', { ...node.edge });
}
