// @ts-check

/**
 * Small deterministic PRNG (mulberry32) so generated media is identical on
 * every run and in every test.
 *
 * @param {number} [seed]
 * @returns {() => number} A function returning floats in [0, 1).
 */
export function createRng(seed: number = 0x9e3779b9) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
