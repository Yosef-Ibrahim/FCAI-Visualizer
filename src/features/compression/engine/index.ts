// @ts-check

// One data-driven table for every compression algorithm. The page never
// branches on algorithm ids: it reads `inputKind`, `limits`, `run`, `decode`
// and the scene from here.
//
// `run(input, params)` returns `{ steps, result }`; `decode(input)` returns
// `{ steps, text }`. Inputs arrive already parsed by the store.

import { compressHuffman, compressModifiedHuffman, compressAdaptiveHuffman, decompressHuffman, decompressAdaptiveHuffman } from './huffman';
import { compressArithmetic, decompressArithmetic } from './arithmetic';
import { compressLZ78, compressLZW, decompressLZ78, decompressLZW } from './dictionary';
import { compressLZ77, decompressLZ77, parseLZ77Tokens, LZ77_LIMITS } from './lz77';
import { compressDCT, LOSSY_LIMITS } from './lossy';
import { compressSignalSeries } from './signalPipeline';
import { compressDCTImage } from './dctImage';
import { TEXT_LIMITS, IMAGE_LIMITS, WAVEFORM_LIMITS } from './limits';
import { makeTestImage } from './media/image';
import { makeTestWaveform } from './media/waveform';

export const ARITHMETIC_FREQUENCIES = Object.freeze({ A: 80, B: 2, C: 18 });
export const SIGNAL_SAMPLE_TEXT = '10, 12, 13, 11, 17, 20, 18, 22, 21, 26, 24, 25';
export const DCT_BLOCK_TEXT = Object.freeze([
  '52 55 61 66 70 61 64 73',
  '63 59 55 90 109 85 69 72',
  '62 59 68 113 144 104 66 73',
  '63 58 71 122 154 106 70 69',
  '67 61 68 104 126 88 68 70',
  '79 65 60 70 77 68 58 75',
  '85 71 64 59 55 61 65 83',
  '87 79 69 68 65 76 78 94',
].join('\n'));

export const PART_ALGORITHMS = Object.freeze({
  lossless: Object.freeze(['lz77', 'lz78', 'lzw', 'huffman', 'modifiedHuffman', 'adaptiveHuffman', 'arithmetic']),
  lossy: Object.freeze(['dpcm', 'linear', 'dct']),
});

export const ALGORITHM_GROUPS = Object.freeze({
  lossless: Object.freeze([
    Object.freeze({ id: 'dictionary', algos: Object.freeze(['lz77', 'lz78', 'lzw']) }),
    Object.freeze({ id: 'huffman', algos: Object.freeze(['huffman', 'modifiedHuffman', 'adaptiveHuffman']) }),
    Object.freeze({ id: 'arithmetic', algos: Object.freeze(['arithmetic']) }),
  ]),
  lossy: Object.freeze([
    Object.freeze({ id: 'predictive', algos: Object.freeze(['dpcm', 'linear']) }),
    Object.freeze({ id: 'transform', algos: Object.freeze(['dct']) }),
  ]),
});

export const DEFAULT_ALGO_BY_PART = Object.freeze({ lossless: 'lz77', lossy: 'dpcm' });
export const DEFAULT_GROUP_BY_PART = Object.freeze({ lossless: 'dictionary', lossy: 'predictive' });

/**
 * @param {string} algoId
 * @returns {object}
 */
export function defaultInputFor(algoId) {
  switch (algoId) {
    case 'lz77':
      return {
        text: 'ABAABABAABBBBBBBBBBBBA',
        search: 5,
        lookahead: 5,
        tokensText: '<0, 0, A>\n<1, 1, B>\n<1, 1, A>\n<2, 2, B>\n<0, 0, B>\n<7, 1, A>',
        encodedText: '',
      };
    case 'lz78':
      return { text: 'ABAABABAABABBBBBBBBBBA', encodedText: '' };
    case 'lzw':
      return { text: 'ABAABABBAABAABAAAABABBBBBBBB', encodedText: '' };
    case 'huffman':
      return { text: 'abaacaadaa', encodedText: '' };
    case 'modifiedHuffman':
      return { text: 'abcazdafcqdadcuabapd', threshold: 0.05, encodedText: '' };
    case 'adaptiveHuffman':
      return { text: 'ABCCCAAAA', encodedText: '' };
    case 'arithmetic':
      return {
        text: 'ACBA',
        frequencies: { ...ARITHMETIC_FREQUENCIES },
        frequenciesText: JSON.stringify(ARITHMETIC_FREQUENCIES),
        encodedText: '',
      };
    case 'dpcm':
    case 'linear':
      return {
        source: 'preset',
        preset: 'sine',
        count: 64,
        signalText: SIGNAL_SAMPLE_TEXT,
        samples: makeTestWaveform('sine', 64),
      };
    case 'dct':
      return {
        source: 'image',
        imagePreset: 'gradient',
        imageSize: 64,
        image: makeTestImage('gradient', { size: 64 }),
        blockText: DCT_BLOCK_TEXT,
      };
    default:
      throw new RangeError(`Unknown compression algorithm "${algoId}".`);
  }
}

/**
 * @param {string} algoId
 * @returns {object}
 */
export function defaultParamsFor(algoId) {
  const base = { mode: 'compress' };
  if (algoId === 'dpcm' || algoId === 'linear') {
    return { ...base, stepSize: 2, coefficientsText: '0.75, -0.25' };
  }
  if (algoId === 'dct') {
    return { ...base, stepSize: 8 };
  }
  return base;
}

/** @type {Record<string, object>} */
export const ALGORITHMS = {
  lz77: {
    id: 'lz77',
    part: 'lossless',
    family: 'lossless',
    group: 'dictionary',
    medium: 'sliding-window',
    scene: 'lz77',
    inputKind: 'lz77',
    limits: { text: LZ77_LIMITS.maxInputLength, window: LZ77_LIMITS.maxWindowSize },
    run: (input: Record<string, unknown>, _params?: Record<string, unknown>) => {
      const result = compressLZ77(input.text, {
        searchBufferSize: Number(input.search),
        lookaheadBufferSize: Number(input.lookahead),
      });
      return { result, steps: result.steps };
    },
    decode: (payload) => {
      const tokens = typeof payload === 'string' ? parseLZ77Tokens(payload) : payload;
      return decompressLZ77(tokens);
    },
    decodeKind: 'tokens',
  },
  lz78: {
    id: 'lz78',
    part: 'lossless',
    family: 'lossless',
    group: 'dictionary',
    medium: 'dictionary',
    scene: 'dictionary',
    inputKind: 'text',
    limits: { text: TEXT_LIMITS.maxTextLength },
    run: (input: Record<string, unknown>, _params?: Record<string, unknown>) => {
      const result = compressLZ78(input.text);
      return { result, steps: result.steps };
    },
    decode: (payload) => decompressLZ78(Array.isArray(payload) ? payload : payload?.tokens),
    decodeKind: 'json',
  },
  lzw: {
    id: 'lzw',
    part: 'lossless',
    family: 'lossless',
    group: 'dictionary',
    medium: 'dictionary',
    scene: 'dictionary',
    inputKind: 'text',
    limits: { text: TEXT_LIMITS.maxTextLength },
    run: (input: Record<string, unknown>, _params?: Record<string, unknown>) => {
      const result = compressLZW(input.text);
      return { result, steps: result.steps };
    },
    decode: (payload) => {
      if (!payload || !Array.isArray(payload.codes)) {
        throw new TypeError('LZW data must contain an array of codes.');
      }
      return decompressLZW(payload.codes);
    },
    decodeKind: 'json',
  },
  huffman: {
    id: 'huffman',
    part: 'lossless',
    family: 'lossless',
    group: 'huffman',
    medium: 'tree',
    scene: 'huffman',
    inputKind: 'text',
    limits: { text: TEXT_LIMITS.maxTextLength },
    run: (input: Record<string, unknown>, _params?: Record<string, unknown>) => {
      const result = compressHuffman(input.text);
      return { result, steps: result.steps };
    },
    decode: (payload) => {
      if (!payload || typeof payload.bits !== 'string') {
        throw new TypeError('Huffman data must contain a bit string and codebook.');
      }
      return decompressHuffman(payload.bits, payload.codebook);
    },
    decodeKind: 'json',
  },
  modifiedHuffman: {
    id: 'modifiedHuffman',
    part: 'lossless',
    family: 'lossless',
    group: 'huffman',
    medium: 'tree',
    scene: 'huffman',
    inputKind: 'text',
    limits: { text: TEXT_LIMITS.maxTextLength, threshold: 1 },
    run: (input: Record<string, unknown>, _params?: Record<string, unknown>) => {
      const result = compressModifiedHuffman(input.text, Number(input.threshold));
      return { result, steps: result.steps };
    },
    decode: (payload) => {
      if (!payload || typeof payload.bits !== 'string') {
        throw new TypeError('Huffman data must contain a bit string and codebook.');
      }
      return decompressHuffman(payload.bits, payload.codebook);
    },
    decodeKind: 'json',
  },
  adaptiveHuffman: {
    id: 'adaptiveHuffman',
    part: 'lossless',
    family: 'lossless',
    group: 'huffman',
    medium: 'tree',
    scene: 'huffman',
    inputKind: 'text',
    limits: { text: TEXT_LIMITS.maxTextLength },
    run: (input: Record<string, unknown>, _params?: Record<string, unknown>) => {
      const result = compressAdaptiveHuffman(input.text);
      return { result, steps: result.steps };
    },
    decode: (payload) => decompressAdaptiveHuffman(payload),
    decodeKind: 'json',
  },
  arithmetic: {
    id: 'arithmetic',
    part: 'lossless',
    family: 'lossless',
    group: 'arithmetic',
    medium: 'interval',
    scene: 'arithmetic',
    inputKind: 'text',
    limits: { text: TEXT_LIMITS.maxTextLength },
    run: (input: Record<string, unknown>, _params?: Record<string, unknown>) => {
      const result = compressArithmetic(String(input.text), input.frequencies as Record<string, number> | undefined);
      return { result, steps: result.steps };
    },
    decode: (payload) => decompressArithmetic(payload),
    decodeKind: 'json',
  },
  dpcm: {
    id: 'dpcm',
    part: 'lossy',
    family: 'lossy',
    group: 'predictive',
    medium: 'waveform',
    scene: 'waveform',
    inputKind: 'signal',
    limits: { samples: WAVEFORM_LIMITS.maxSamples, magnitude: LOSSY_LIMITS.maxSampleMagnitude },
    run: (input, params) => {
      const result = compressSignalSeries('dpcm', input.samples, { stepSize: Number(params.stepSize) });
      return { result, steps: result.steps };
    },
    decode: null,
  },
  linear: {
    id: 'linear',
    part: 'lossy',
    family: 'lossy',
    group: 'predictive',
    medium: 'waveform',
    scene: 'waveform',
    inputKind: 'signal',
    limits: { samples: WAVEFORM_LIMITS.maxSamples, magnitude: LOSSY_LIMITS.maxSampleMagnitude },
    run: (input, params) => {
      const result = compressSignalSeries('linear', input.samples, {
        stepSize: Number(params.stepSize),
        coefficients: input.coefficients,
      });
      return { result, steps: result.steps };
    },
    decode: null,
  },
  dct: {
    id: 'dct',
    part: 'lossy',
    family: 'lossy',
    group: 'transform',
    medium: 'image',
    scene: 'dct',
    inputKind: 'dct',
    limits: { image: IMAGE_LIMITS.maxSize, block: LOSSY_LIMITS.dctSize },
    run: (input, params) => {
      const stepSize = Number(params.stepSize);
      const result = input.source === 'block'
        ? compressDCT(input.block, stepSize)
        : compressDCTImage(input.image, stepSize);
      return { result, steps: result.steps };
    },
    decode: null,
  },
};

/** @param {string} algoId */
export function algorithmFor(algoId) {
  const algorithm = ALGORITHMS[algoId];
  if (!algorithm) throw new RangeError(`Unknown compression algorithm "${algoId}".`);
  return algorithm;
}

/** @param {string} part */
export function algorithmsForPart(part) {
  return (PART_ALGORITHMS[part] ?? PART_ALGORITHMS.lossless).map((id) => ALGORITHMS[id]);
}

export { makeTestImage, makeTestWaveform };
