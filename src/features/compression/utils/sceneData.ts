// @ts-check

// Small pure helpers shared by the text scenes.

/**
 * The bits produced up to (and including) the current step.
 *
 * @param {object[]} steps
 * @param {number} stepIdx
 * @param {'bits'|'code'} [field]
 * @returns {string}
 */
export function bitsUpTo(steps: ReadonlyArray<Record<string, unknown>>, stepIdx: number, field: 'bits'|'code' = 'bits') {
  let bits = '';
  for (let index = 0; index <= stepIdx && index < steps.length; index += 1) {
    const step = steps[index];
    if (typeof step[field] === 'string') bits += step[field];
    else if (typeof step.code === 'string' && !step.model) bits += step.code;
  }
  return bits;
}

/**
 * Cut a long bit string to the last `max` bits, with an ellipsis flag.
 *
 * @param {string} bits
 * @param {number} [max]
 */
export function bitTail(bits: string, max: number = 96) {
  if (bits.length <= max) return { text: bits, truncated: false };
  return { text: bits.slice(bits.length - max), truncated: true };
}

/**
 * @param {Record<string, number>} frequencies
 * @returns {Array<{ symbol: string, frequency: number, start: number, end: number }>}
 */
export function cumulativeIntervals(frequencies: Record<string, number>) {
  const entries = (Object.entries(frequencies) as Array<[string, number]>)
    .filter(([, frequency]) => Number.isFinite(frequency) && frequency > 0)
    .sort(([left], [right]) => (left.codePointAt(0) ?? 0) - (right.codePointAt(0) ?? 0));
  const total = entries.reduce((sum, [, frequency]) => sum + frequency, 0) || 1;
  let cursor = 0;
  return entries.map(([symbol, frequency]) => {
    const start = cursor / total;
    cursor += frequency;
    return { symbol, frequency, start, end: cursor / total };
  });
}

/**
 * @param {object} result lz78/lzw output
 * @param {string} algoId
 * @returns {Array<{ code: number, phrase: string }>}
 */
export function dictionaryRows(result: { dictionary?: Array<string | { index: number; phrase: string }>; [key: string]: unknown } | null | undefined, algoId: string) {
  if (!result) return [];
  if (algoId === 'lz78') {
    return (result.dictionary ?? []).map((phrase, index) => ({ code: index + 1, phrase }));
  }
  if (algoId === 'lzw' && result.dictionary instanceof Map) {
    return [...result.dictionary.entries()]
      .filter(([code]) => code >= 128)
      .sort(([left], [right]) => left - right)
      .map(([code, phrase]) => ({ code, phrase }));
  }
  return [];
}
