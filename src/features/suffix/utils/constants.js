// @ts-check

// Shared constants for the suffix suite. Kept framework-free so the store,
// the hook and the tests can import them without React.
export const DEFAULT_TEXT = 'banana';
export const DEFAULT_PATTERN = 'ana';

/** @type {readonly number[]} */
export const SPEED_OPTIONS = Object.freeze([0.5, 1, 2]);
export const DEFAULT_SPEED = 1;

/** Playback delay in ms per speed value (legacy suffix timings). */
export const STEP_DELAYS = Object.freeze({ 0.5: 1400, 1: 750, 2: 280 });

export const MODES = Object.freeze(['build', 'search']);

/** i18n section for each structure (`suffix.json` → trie/tree/array). */
export const SECTION_KEYS = Object.freeze({
  'suffix-trie': 'trie',
  'suffix-tree': 'tree',
  'suffix-array': 'array',
});
