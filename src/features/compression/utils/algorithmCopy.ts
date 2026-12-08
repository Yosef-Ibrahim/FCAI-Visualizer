// @ts-check

// Display copy for algorithm and group labels. Labels live in the new
// `compression` namespace; descriptions reuse the existing catalog topic copy.

export const ALGORITHM_COPY = Object.freeze({
  lz77: {
    label: 'compression:visualizer.algorithms.lz77',
    description: 'catalog:compression.dictionary.lz77Description',
  },
  lz78: {
    label: 'compression:visualizer.algorithms.lz78',
    description: 'catalog:compression.dictionary.lz78Description',
  },
  lzw: {
    label: 'compression:visualizer.algorithms.lzw',
    description: 'catalog:compression.dictionary.lzwDescription',
  },
  huffman: {
    label: 'compression:visualizer.algorithms.huffman',
    description: 'catalog:compression.lossless.huffmanDescription',
  },
  modifiedHuffman: {
    label: 'compression:visualizer.algorithms.modifiedHuffman',
    description: 'catalog:compression.lossless.modifiedHuffmanDescription',
  },
  adaptiveHuffman: {
    label: 'compression:visualizer.algorithms.adaptiveHuffman',
    description: 'catalog:compression.lossless.adaptiveHuffmanDescription',
  },
  arithmetic: {
    label: 'compression:visualizer.algorithms.arithmetic',
    description: 'catalog:compression.lossless.arithmeticDescription',
  },
  dpcm: {
    label: 'compression:visualizer.algorithms.dpcm',
    description: 'catalog:compression.lossy.dpcmDescription',
  },
  linear: {
    label: 'compression:visualizer.algorithms.linear',
    description: 'catalog:compression.lossy.linearDescription',
  },
  dct: {
    label: 'compression:visualizer.algorithms.dct',
    description: 'catalog:compression.lossy.dctDescription',
  },
});

export const GROUP_COPY = Object.freeze({
  dictionary: 'compression:visualizer.groups.dictionary',
  huffman: 'compression:visualizer.groups.huffman',
  arithmetic: 'compression:visualizer.groups.arithmetic',
  predictive: 'compression:visualizer.groups.predictive',
  transform: 'compression:visualizer.groups.transform',
});
