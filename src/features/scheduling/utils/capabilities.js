// @ts-check

// Device and preference probes for the scheduler bench. Nothing here throws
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

/**
 * The view to start in: the user's stored choice, otherwise 3D. Browsers
 * without WebGL still recover through the stage's 2D fallback notice.
 * @returns {'2d'|'3d'}
 */
export function readStoredViewMode() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === '2d' || stored === '3d') return stored;
  } catch { /* storage disabled */ }
  return '3d';
}

/** @param {'2d'|'3d'} mode */
export function storeViewMode(mode) {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch { /* storage disabled */ }
}
