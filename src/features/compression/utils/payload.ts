// @ts-check

// Serializes a compression result into the editable payload shown in the input
// rail, and back. The formats match the engine decoders exactly.

/**
 * @param {string} symbol
 */
function lz77Symbol(symbol: string | null) {
  if (symbol === ' ') return 'space';
  return symbol ?? 'null';
}

/**
 * @param {object|null} result
 * @param {string} algoId
 * @returns {string}
 */
export function encodedPayloadText(algoId: string, result: Record<string, unknown> | null | undefined) {
  if (!result) return '';
  switch (algoId) {
    case 'lz77':
      return (result.tokens as Array<{ offset: number; length: number; nextChar: string | null }>).map((token) => `<${token.offset}, ${token.length}, ${lz77Symbol(token.nextChar)}>`).join('\n');
    case 'huffman':
    case 'modifiedHuffman':
      return JSON.stringify({ bits: result.bits, codebook: result.codebook });
    case 'adaptiveHuffman':
      return JSON.stringify({
        bits: result.bits,
        alphabet: result.alphabet,
        events: result.events,
        shortWidth: result.shortWidth,
      });
    case 'arithmetic':
      return JSON.stringify(result.payload);
    case 'lz78':
      return JSON.stringify({ tokens: result.tokens });
    case 'lzw':
      return JSON.stringify({ codes: result.codes });
    default:
      return '';
  }
}

/**
 * @param {string} algoId
 * @param {object} result
 * @returns {unknown}
 */
export function decodedPayloadValue(algoId: string, result: Record<string, unknown> | null | undefined) {
  if (!result) return null;
  switch (algoId) {
    case 'huffman':
    case 'modifiedHuffman':
      return { bits: result.bits, codebook: result.codebook };
    case 'adaptiveHuffman':
      return {
        bits: result.bits,
        alphabet: result.alphabet,
        events: result.events,
        shortWidth: result.shortWidth,
      };
    case 'arithmetic':
      return result.payload;
    case 'lz78':
      return result.tokens;
    case 'lzw':
      return { codes: result.codes };
    case 'lz77':
      return result.tokens;
    default:
      return null;
  }
}
