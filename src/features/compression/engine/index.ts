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
export function defaultInputFor(algoId: string) {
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
export function defaultParamsFor(algoId: string) {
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
      const result = compressLZ77(String(input.text ?? ""), {
        searchBufferSize: Number(input.search),
        lookaheadBufferSize: Number(input.lookahead),
      });
      return { result, steps: result.steps };
    },
    decode: (payload: unknown) => {
      const tokens = typeof payload === 'string' ? parseLZ77Tokens(payload) : payload;
      return decompressLZ77(tokens as Array<{ offset: number; length: number; nextChar: string | null }>);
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
      const result = compressLZ78(String(input.text ?? ""));
      return { result, steps: result.steps };
    },
    decode: (payload: unknown) => { const p = payload as { tokens?: Array<{ index: number; nextChar: string | null }> } | Array<{ index: number; nextChar: string | null }>; return decompressLZ78(Array.isArray(p) ? p : (p?.tokens ?? [])); },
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
      const result = compressLZW(String(input.text ?? ""));
      return { result, steps: result.steps };
    },
    decode: (payload: unknown) => {
      const p = payload as { codes?: number[] } | null;
      if (!p || !Array.isArray(p.codes)) {
        throw new TypeError('LZW data must contain an array of codes.');
      }
      return decompressLZW(p.codes);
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
      const result = compressHuffman(String(input.text ?? ""));
      return { result, steps: result.steps };
    },
    decode: (payload: unknown) => {
      const p0 = payload as { bits?: string; codebook?: Record<string, string> } | null;
      if (!p0 || typeof p0.bits !== 'string') {
        throw new TypeError('Huffman data must contain a bit string and codebook.');
      }
      const p = payload as { bits: string; codebook: Record<string, string> }; return decompressHuffman(p.bits, p.codebook);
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
      const result = compressModifiedHuffman(String(input.text ?? ""), Number(input.threshold));
      return { result, steps: result.steps };
    },
    decode: (payload: unknown) => {
      const p0 = payload as { bits?: string; codebook?: Record<string, string> } | null;
      if (!p0 || typeof p0.bits !== 'string') {
        throw new TypeError('Huffman data must contain a bit string and codebook.');
      }
      const p = payload as { bits: string; codebook: Record<string, string> }; return decompressHuffman(p.bits, p.codebook);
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
      const result = compressAdaptiveHuffman(String(input.text ?? ""));
      return { result, steps: result.steps };
    },
    decode: (payload: unknown) => decompressAdaptiveHuffman(payload as Parameters<typeof decompressAdaptiveHuffman>[0]),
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
      const result = compressArithmetic(String(String(input.text ?? "")), input.frequencies as Record<string, number> | undefined);
      return { result, steps: result.steps };
    },
    decode: (payload: unknown) => decompressArithmetic(payload as Parameters<typeof decompressArithmetic>[0]),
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
    run: (input: Record<string, unknown>, params: Record<string, unknown> = {}) => {
      const result = compressSignalSeries('dpcm', input.samples as number[], { stepSize: Number(params.stepSize) });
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
    run: (input: Record<string, unknown>, params: Record<string, unknown> = {}) => {
      const result = compressSignalSeries('linear', input.samples as number[], {
        stepSize: Number(params.stepSize),
        coefficients: input.coefficients as number[],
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
    run: (input: Record<string, unknown>, params: Record<string, unknown> = {}) => {
      const stepSize = Number(params.stepSize);
      const result = input.source === 'block'
        ? compressDCT(input.block as number[][], stepSize)
        : compressDCTImage(input.image as { width: number; height: number; data: number[] | Uint8ClampedArray }, stepSize);
      return { result, steps: result.steps };
    },
    decode: null,
  },
};

/** @param {string} algoId */
export function algorithmFor(algoId: string) {
  const algorithm = (ALGORITHMS as Record<string, typeof ALGORITHMS[keyof typeof ALGORITHMS]>)[algoId];
  if (!algorithm) throw new RangeError(`Unknown compression algorithm "${algoId}".`);
  return algorithm;
}

/** @param {string} part */
export function algorithmsForPart(part: string) {
  return ((PART_ALGORITHMS as Record<string, readonly string[]>)[part] ?? PART_ALGORITHMS.lossless).map((id: string) => (ALGORITHMS as Record<string, typeof ALGORITHMS[keyof typeof ALGORITHMS]>)[id]);
}

export { makeTestImage, makeTestWaveform };
