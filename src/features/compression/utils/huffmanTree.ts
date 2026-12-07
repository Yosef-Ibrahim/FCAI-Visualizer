// @ts-check

// Builds a binary trie from a symbol->code table so the Huffman scene can draw
// the same tree the codebook describes, without measuring the DOM.

/**
 * @typedef {{ id: string, label: string, weight: number, code: string, left: string|null, right: string|null, isLeaf: boolean }} HuffmanNode
 */

/**
 * @param {Array<{ symbol: string, code: string, weight?: number }>} leaves
 * @returns {{ nodes: HuffmanNode[], rootId: string|null, leafBySymbol: Map<string, string>, maxDepth: number }}
 */
export interface HuffmanLeaf {
  symbol: string | null;
  code: string;
  weight?: number;
  order?: number;
}
export interface TreeVizNode {
  id: string;
  code: string;
  symbol?: string | null;
  weight: number;
  depth?: number;
  isLeaf?: boolean;
  isNYT?: boolean;
  order?: number;
  left?: string | null;
  right?: string | null;
  x?: number;
  y?: number;
  [key: string]: unknown;
}

export function treeFromLeaves(leaves: readonly HuffmanLeaf[]) {
  if (!leaves.length) {
    return { nodes: [], rootId: null, leafBySymbol: new Map(), maxDepth: 0 };
  }

  /** @type {HuffmanNode[]} */
  const nodes: TreeVizNode[] = [];
  const byId = new Map();
  let counter = 0;
  const leafBySymbol = new Map();

  const addNode = (node: TreeVizNode) => {
    nodes.push(node);
    byId.set(node.id, node);
    return node;
  };

  const makeLeaf = (leaf: HuffmanLeaf) => {
    counter += 1;
    const node = addNode({
      id: `leaf-${counter}`,
      label: leaf.symbol,
      weight: Number(leaf.weight) || 0,
      code: leaf.code || '—',
      left: null,
      right: null,
      isLeaf: true,
    });
    leafBySymbol.set(leaf.symbol, node.id);
    return node;
  };

  const makeInternal = (code: string) => {
    counter += 1;
    return addNode({
      id: `node-${counter}`,
      label: '',
      weight: 0,
      code,
      left: null,
      right: null,
      isLeaf: false,
    });
  };

  const root = makeInternal('');
  let maxDepth = 0;

  leaves.forEach((leaf) => {
    const code = leaf.code && leaf.code !== 'NYT' ? leaf.code : '';
    if (!code) {
      // An empty code (a size-one alphabet or the NYT node) hangs on the left.
      const target = root.left ? 'right' : 'left';
      root[target] = makeLeaf(leaf).id;
      maxDepth = Math.max(maxDepth, 1);
      return;
    }
    let node = root;
    for (let index = 0; index < code.length - 1; index += 1) {
      const side = code[index] === '1' ? 'right' : 'left';
      if (!node[side]) node[side] = makeInternal(code.slice(0, index + 1)).id;
      node = byId.get(node[side]);
    }
    const side = code[code.length - 1] === '1' ? 'right' : 'left';
    if (node[side]) {
      // Prefix conflicts cannot happen with a valid prefix-free codebook.
      const fallback = side === 'left' ? 'right' : 'left';
      node[fallback] = makeLeaf(leaf).id;
    } else {
      node[side] = makeLeaf(leaf).id;
    }
    maxDepth = Math.max(maxDepth, code.length);
  });

  const accumulate = (id: string): number => {
    const node = byId.get(id);
    if (!node) return 0;
    if (node.isLeaf) return node.weight;
    const total = (node.left ? accumulate(node.left) : 0) + (node.right ? accumulate(node.right) : 0);
    node.weight = total;
    return total;
  };
  accumulate(root.id);

  return { nodes, rootId: root.id, leafBySymbol, maxDepth };
}

/**
 * @param {Record<string, number>} codebook
 * @param {Record<string, number>} [frequencies]
 */
export function leavesFromCodebook(codebook: Record<string, string>, frequencies: Record<string, number> = {}) {
  return Object.entries(codebook).map(([symbol, code]) => ({
    symbol,
    code,
    weight: frequencies[symbol] ?? 1,
  }));
}

/**
 * @param {Array<{ symbol: string, code: string, weight: number }>} model
 */
export function leavesFromAdaptiveModel(model: Array<{ symbol: string | null; code: string; weight?: number; order?: number }>) {
  return model.map((leaf) => ({
    symbol: leaf.symbol,
    code: leaf.code,
    weight: leaf.weight,
  }));
}
