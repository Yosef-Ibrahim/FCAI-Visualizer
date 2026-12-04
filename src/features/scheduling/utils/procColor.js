// @ts-check

/** Number of process colours defined by the scheduling palette. */
export const PROC_COLOR_COUNT = 8;

/**
 * Maps a pid to one of the eight palette slots, so every view (2D Gantt, ready
 * queue, trace table, 3D blocks) paints a process the same colour.
 *
 * @param {string|null|undefined} pid
 * @returns {number} 1-based palette index.
 */
export function getProcColorIndex(pid) {
  if (!pid) return 1;
  const text = String(pid);
  const match = text.match(/\d+/);
  if (match) {
    const num = Number(match[0]);
    if (Number.isInteger(num) && num >= 1) {
      return ((num - 1) % PROC_COLOR_COUNT) + 1;
    }
  }
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) % PROC_COLOR_COUNT;
  }
  return hash + 1;
}

/**
 * Palette as hex triples, used by the 3D scene (CSS variables cannot be read
 * from WebGL materials as colours directly).
 *
 * @param {string|null|undefined} pid
 * @returns {string}
 */
export function getProcColorHex(pid) {
  const index = getProcColorIndex(pid);
  return PALETTE[index - 1];
}

/** Palette shared with the CSS `--sched-proc-c1..8` variables. */
export const PALETTE = Object.freeze([
  '#8f9baa',
  '#c9a227',
  '#2f9e8f',
  '#4a7fd4',
  '#b05cb0',
  '#cf6b3c',
  '#5f9e3f',
  '#c94f6d',
]);
