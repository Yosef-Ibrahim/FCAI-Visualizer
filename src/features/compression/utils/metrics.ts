// @ts-check

// Presentation metrics derived from engine results. Every function is pure and
// returns plain numbers so components only format them.

const LOG2_10 = Math.log2(10);

/** @param {string} text */
export function countSymbols(text: string) {
  return Array.from(text).length;
}

/** @param {string} text */
export function originalTextBits(text: string) {
  return countSymbols(text) * 8;
}

/**
 * Shannon entropy in bits per symbol for a `{ symbol: count }` table.
 *
 * @param {Record<string, number>} frequencies
 */
export function entropyOf(frequencies: Record<string, number>) {
  const counts = (Object.values(frequencies) as number[]).filter((count) => count > 0);
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (!total) return 0;
  return counts.reduce((entropy, count) => {
    const probability = count / total;
    return entropy - probability * Math.log2(probability);
  }, 0);
}

/** @param {number} value */
export function signedBits(value: number) {
  const magnitude = Math.abs(Math.trunc(value));
  return magnitude === 0 ? 1 : Math.ceil(Math.log2(magnitude + 1)) + 1;
}

/**
 * Bits needed to write a decimal digit string (used for arithmetic payloads,
 * whose denominators can exceed Number range).
 *
 * @param {string} digits
 */
export function decimalDigitsToBits(digits: string) {
  return Math.max(1, Math.ceil(String(digits).length * LOG2_10));
}

/**
 * The lecture's LZ77 tag size: a fixed offset field, a fixed length field and
 * one 8-bit character.
 *
 * @param {Array<{ offset: number, length: number }>} tokens
 * @param {{ search: number, lookahead: number }} window
 */
export function lz77TagBits(tokens: readonly unknown[], { search, lookahead }: { search: number; lookahead: number }) {
  const offsetBits = Math.max(1, Math.ceil(Math.log2(search + 1)));
  const lengthBits = Math.max(1, Math.ceil(Math.log2(lookahead + 1)));
  return tokens.length * (offsetBits + lengthBits + 8);
}

/**
 * @param {Array<{ index: number, nextChar: string | null }>} tokens
 */
export function lz78TagBits(tokens: ReadonlyArray<{ index: number; nextChar?: string | null }>) {
  return tokens.reduce((bits, token) => bits + Math.max(1, Math.ceil(Math.log2(token.index + 2))) + (token.nextChar ? 8 : 0), 0);
}

/**
 * @param {number[]} codes
 */
export function lzwCodeBits(codes: number[]) {
  if (!codes.length) return 0;
  const maxCode = Math.max(128, ...codes);
  const width = Math.ceil(Math.log2(maxCode + 1));
  return codes.length * width;
}

/**
 * @param {number[]} quantizedResiduals
 */
export function residualBits(quantizedResiduals: number[]) {
  return quantizedResiduals.reduce((bits, value) => bits + signedBits(value), 0);
}

/**
 * @param {number} originalBits
 * @param {number} compressedBits
 */
export function compressionRatio(originalBits: number, compressedBits: number) {
  if (!compressedBits) return 0;
  return originalBits / compressedBits;
}

/**
 * @param {number} originalBits
 * @param {number} compressedBits
 */
export function spaceSaving(originalBits: number, compressedBits: number) {
  if (!originalBits) return 0;
  return 1 - compressedBits / originalBits;
}

/**
 * A uniform result summary for the results panel.
 *
 * @param {string} algoId
 * @param {object} input
 * @param {object} result
 */
interface LosslessResult {
  bits?: string;
  payload?: { decimal?: string; [key: string]: unknown };
  tokens?: Array<{ index: number; offset?: number; length?: number; nextChar?: string | null }>;
  codes?: number[];
  [key: string]: unknown;
}

export function summarizeLossless(algoId: string, input: { text?: string; search?: number; lookahead?: number; [key: string]: unknown }, result: LosslessResult) {
  const text = typeof input.text === 'string' ? input.text : '';
  const originalBits = originalTextBits(text);
  /** @type {number} */
  let compressedBits = 0;
  /** @type {Record<string, number>} */
  let frequencies = {};
  /** @type {number} */
  let symbolCount = countSymbols(text);
  /** @type {number|null} */
  let tokenCount = null;

  switch (algoId) {
    case 'huffman':
    case 'modifiedHuffman':
    case 'adaptiveHuffman':
      compressedBits = (result.bits ?? "").length;
      frequencies = result.frequencies ?? {};
      symbolCount = countSymbols(text);
      break;
    case 'arithmetic':
      compressedBits = decimalDigitsToBits(String(result.payload?.denominator ?? "1"));
      frequencies = (result.payload?.frequencies as Record<string, number> | undefined) ?? (input.frequencies as Record<string, number> | undefined) ?? {};
      break;
    case 'lz77':
      compressedBits = lz77TagBits(result.tokens ?? [], {
        search: Number(input.search),
        lookahead: Number(input.lookahead),
      });
      tokenCount = (result.tokens ?? []).length;
      break;
    case 'lz78':
      compressedBits = lz78TagBits(result.tokens ?? []);
      tokenCount = (result.tokens ?? []).length;
      break;
    case 'lzw':
      compressedBits = lzwCodeBits(result.codes ?? []);
      tokenCount = (result.codes ?? []).length;
      break;
    default:
      break;
  }

  return {
    originalBits,
    compressedBits,
    ratio: compressionRatio(Number(originalBits), Number(compressedBits)),
    saving: spaceSaving(Number(originalBits), Number(compressedBits)),
    entropy: entropyOf(frequencies),
    symbolCount,
    tokenCount,
  };
}

/**
 * @param {object} result `compressSignalSeries` output
 */
export function summarizeSignal(result: { samples: number[]; original?: number[]; reconstructed?: number[]; quantizedResiduals: number[]; metrics: Record<string, number>; [key: string]: unknown }) {
  const originalBits = result.samples.length * 8;
  const compressedBits = residualBits(result.quantizedResiduals);
  return {
    originalBits,
    compressedBits,
    ratio: compressionRatio(originalBits, compressedBits),
    saving: spaceSaving(originalBits, compressedBits),
    mse: result.metrics.mse,
    psnr: result.metrics.psnr,
    sampleCount: result.samples.length,
    chunked: Boolean(result.chunked),
    chunkCount: result.chunks ?? 1,
  };
}

/**
 * @param {object} result `compressDCT` or `compressDCTImage` output
 */
export function summarizeDCT(result: { metrics: Record<string, number>; originalBits?: number; compressedBitsEstimate?: number; totalCoefficients?: number; retainedCoefficients?: number; zeroCount?: number; quantized?: number[][]; blockCount?: number; [key: string]: unknown }) {
  const originalBits = Number(result.originalBits ?? 64 * 8);
  const compressedBits = Number(result.compressedBitsEstimate ?? (result.retainedCoefficients ?? 0) * 8);
  return {
    originalBits,
    compressedBits,
    ratio: compressionRatio(originalBits, compressedBits),
    saving: spaceSaving(originalBits, compressedBits),
    mse: result.metrics.mse,
    psnr: result.metrics.psnr,
    retained: result.retainedCoefficients,
    blockCount: result.blockCount ?? 1,
  };
}
