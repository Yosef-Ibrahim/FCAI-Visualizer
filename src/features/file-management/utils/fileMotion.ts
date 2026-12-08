// @ts-check

// ── File Management custom Framer Motion presets ────────────────────────────
// Tailored after live visual review: directional SVG pointer draw-in
// (`pathLength: 0 -> 1`), staggered byte-tape I/O sweep, odometer flip for
// `AVAIL Header` / `RAM Buffer`, and crisp row slides without tree-node zoom.

const SPEED_SCALE = Object.freeze({ 0.5: 0.65, 1: 1, 2: 1.75 });

/**
 * @param {number} [speed]
 * @returns {number}
 */
export function speedScale(speed: number = 1) {
  return (SPEED_SCALE as Record<number, number>)[speed] ?? 1;
}

export const ROW_ENTER = Object.freeze({ opacity: 0, x: -10 });
export const ROW_SETTLE = Object.freeze({ opacity: 1, x: 0 });
export const ROW_EXIT = Object.freeze({ opacity: 0, x: 10 });

/**
 * Crisp spring tuned for tabular record rows, splits, and compaction shifts.
 *
 * @param {number} speed
 * @param {boolean} reduceMotion
 */
export function rowTransition(speed: number, reduceMotion: boolean) {
  if (reduceMotion) return { duration: 0 };
  const scale = speedScale(speed);
  return {
    type: 'spring' as const,
    stiffness: 420 * scale,
    damping: 34 * Math.sqrt(scale),
    mass: 0.65,
  };
}

export const ODOMETER_ENTER = Object.freeze({ opacity: 0, y: -9, scale: 0.94 });
export const ODOMETER_SETTLE = Object.freeze({ opacity: 1, y: 0, scale: 1 });
export const ODOMETER_EXIT = Object.freeze({ opacity: 0, y: 9, scale: 0.94 });

/**
 * Odometer flip transition for `AVAIL List Header` and `RAM Buffer` updates.
 *
 * @param {number} speed
 * @param {boolean} reduceMotion
 */
export function odometerTransition(speed: number, reduceMotion: boolean) {
  if (reduceMotion) return { duration: 0 };
  const scale = speedScale(speed);
  return {
    duration: Math.max(0.14, 0.24 / scale),
    ease: [0.22, 1, 0.36, 1] as const,
  };
}

/**
 * Directional `pathLength` draw-on transition for pointer-chasing SVG arrows,
 * staggered in hop order so students follow the pointer chain from source to target.
 *
 * @param {number} hopIndex
 * @param {number} speed
 * @param {boolean} reduceMotion
 */
export function arrowDrawTransition(hopIndex: number, speed: number, reduceMotion: boolean) {
  if (reduceMotion) return { duration: 0 };
  const scale = speedScale(speed);
  return {
    pathLength: {
      duration: Math.max(0.16, 0.34 / scale),
      delay: (Math.min(hopIndex, 5) * 0.07) / scale,
      ease: [0.22, 1, 0.36, 1] as const,
    },
    opacity: {
      duration: Math.max(0.1, 0.16 / scale),
      delay: (Math.min(hopIndex, 5) * 0.07) / scale,
    },
  };
}

/**
 * Staggered left-to-right disk read/write sweep across touched Physical Byte Tape cells.
 *
 * @param {number} ioRank 0-based order of this byte within the active I/O range
 * @param {number} speed
 * @param {boolean} reduceMotion
 */
export function byteSweepTransition(ioRank: number, speed: number, reduceMotion: boolean) {
  if (reduceMotion) return { duration: 0 };
  const scale = speedScale(speed);
  return {
    duration: Math.max(0.12, 0.22 / scale),
    delay: (Math.min(ioRank, 28) * 0.014) / scale,
    ease: [0.22, 1, 0.36, 1] as const,
  };
}
