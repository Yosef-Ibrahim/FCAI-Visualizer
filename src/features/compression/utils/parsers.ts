// @ts-check

// Pure input parsers for the compression rail. They throw
// `CompressionInputError` carrying an i18n key so the store never surfaces a
// raw English engine message.

import { TEXT_LIMITS, WAVEFORM_LIMITS, LOSSY_LIMITS, IMAGE_LIMITS } from '../engine/limits';

export class CompressionInputError extends Error {
  key: string;
  /**
   * @param {string} key Translation key under `compression:errors`.
   * @param {string} [detail]
   */
  constructor(key: string, detail = '') {
    super(detail || key);
    this.name = 'CompressionInputError';
    this.key = key;
  }
}

const SEPARATORS = /[\s,;]+/;

/**
 * @param {string} value
 * @returns {number[]}
 */
export function parseSignalText(value: string) {
  const parts = value.trim().split(SEPARATORS).filter(Boolean);
  if (!parts.length) throw new CompressionInputError('signalEmpty');
  if (parts.length > WAVEFORM_LIMITS.maxSamples) throw new CompressionInputError('signalTooLong');
  const samples = parts.map(Number);
  if (!samples.every(Number.isFinite)) throw new CompressionInputError('signalNumbers');
  if (!samples.every((sample) => Math.abs(sample) <= LOSSY_LIMITS.maxSampleMagnitude)) {
    throw new CompressionInputError('signalRange');
  }
  return samples;
}

/**
 * @param {string} value
 * @param {number} [size]
 * @returns {number[][]}
 */
export function parseBlockText(value: string, size: number = IMAGE_LIMITS.blockSize) {
  const rows = value.trim().split(/\r?\n/).map((row) => row.trim()).filter(Boolean);
  if (rows.length !== size) throw new CompressionInputError('blockShape');
  const block = rows.map((row) => {
    const cells = row.split(SEPARATORS).filter(Boolean).map(Number);
    if (cells.length !== size || !cells.every(Number.isFinite)) {
      throw new CompressionInputError('blockShape');
    }
    return cells;
  });
  if (!block.every((row) => row.every((pixel) => pixel >= 0 && pixel <= 255))) {
    throw new CompressionInputError('blockRange');
  }
  return block;
}

/**
 * @param {string} value
 * @returns {Record<string, number>}
 */
export function parseFrequencyJson(value: string) {
  let parsed;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new CompressionInputError('frequenciesInvalid');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || Object.keys(parsed).length === 0) {
    throw new CompressionInputError('frequenciesInvalid');
  }
  const entries = Object.entries(parsed) as Array<[string, number]>;
  if (!entries.every(([symbol]) => Array.from(symbol).length === 1)) {
    throw new CompressionInputError('frequenciesSymbols');
  }
  if (!entries.every(([, frequency]) => Number.isSafeInteger(frequency) && frequency > 0)) {
    throw new CompressionInputError('frequenciesValues');
  }
  return /** @type {Record<string, number>} */ (parsed);
}

/**
 * @param {string} value
 * @returns {number[]}
 */
export function parseCoefficientsText(value: string) {
  const parts = value.trim().split(SEPARATORS).filter(Boolean);
  const coefficients = parts.map(Number);
  if (coefficients.length < 1 || coefficients.length > 4
    || !coefficients.every((coefficient) => Number.isFinite(coefficient) && Math.abs(coefficient) <= 2)) {
    throw new CompressionInputError('coefficientsInvalid');
  }
  return coefficients;
}

/**
 * @param {string} value
 * @returns {unknown}
 */
export function parseEncodedJson(value: string) {
  if (value.length > TEXT_LIMITS.maxEncodedLength) throw new CompressionInputError('encodedTooLong');
  try {
    return JSON.parse(value);
  } catch {
    throw new CompressionInputError('encodedInvalid');
  }
}

/**
 * Map an engine error onto a translation key.
 *
 * @param {unknown} error
 * @returns {{ key: string, detail: string }}
 */
export function describeError(error: unknown) {
  if (error instanceof CompressionInputError) {
    return { key: error.key, detail: error.message };
  }
  const message = error instanceof Error ? error.message : String(error);
  if (/at most \d+ characters/i.test(message)) return { key: 'textTooLong', detail: message };
  if (/window size/i.test(message)) return { key: 'windowRange', detail: message };
  if (/7-bit ASCII/i.test(message)) return { key: 'asciiOnly', detail: message };
  if (/8×8|8x8/i.test(message)) return { key: 'blockShape', detail: message };
  if (/frequency/i.test(message)) return { key: 'frequenciesInvalid', detail: message };
  if (/samples|sample/i.test(message)) return { key: 'signalInvalid', detail: message };
  if (/quantization step/i.test(message)) return { key: 'qualityRange', detail: message };
  if (/token|LZ77 tag/i.test(message)) return { key: 'tokensInvalid', detail: message };
  if (/codebook|prefix-free|prefix/i.test(message)) return { key: 'payloadInvalid', detail: message };
  if (/payload|JSON|array|object/i.test(message)) return { key: 'payloadInvalid', detail: message };
  return { key: 'runFailed', detail: message };
}
