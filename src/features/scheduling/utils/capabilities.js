// @ts-check

// Device and preference probes behind the 2D/3D default. Nothing here throws
// when a browser API is missing; every probe answers "no" instead.

const STORAGE_KEY = 'fcai_scheduler_view';

/**
 * Whether the browser can create a WebGL context.
 * @returns {boolean}
 */
export function supportsWebGL() {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    const lose = gl.getExtension('WEBGL_lose_context');
    lose?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** @returns {boolean} */
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** @returns {boolean} */
export function isSaveData() {
  if (typeof navigator === 'undefined') return false;
  const connection = /** @type {any} */ (navigator).connection;
  return Boolean(connection?.saveData);
}

/** @returns {boolean} */
export function isLowMemory() {
  if (typeof navigator === 'undefined') return false;
  const memory = /** @type {any} */ (navigator).deviceMemory;
  return typeof memory === 'number' && memory <= 4;
}

/** @returns {boolean} */
export function isSmallScreen() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(max-width: 479px)').matches;
}

/**
 * Why 3D should not be the default, or `null` when it can be.
 * @returns {string|null}
 */
export function threeDBlockReason() {
  if (!supportsWebGL()) return 'webgl';
  if (prefersReducedMotion()) return 'reduced-motion';
  if (isSaveData()) return 'save-data';
  if (isLowMemory()) return 'low-memory';
  if (isSmallScreen()) return 'small-screen';
  return null;
}

/** @returns {'2d'|'3d'} */
export function readStoredViewMode() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === '2d' || stored === '3d') return stored;
  } catch { /* storage disabled */ }
  return threeDBlockReason() ? '2d' : '3d';
}

/** @param {'2d'|'3d'} mode */
export function storeViewMode(mode) {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch { /* storage disabled */ }
}
