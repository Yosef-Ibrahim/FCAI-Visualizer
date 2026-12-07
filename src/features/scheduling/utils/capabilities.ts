// @ts-check

// Device and preference probes for the scheduler bench. Nothing here throws
// when a browser API is missing; every probe answers "no" instead.

const STORAGE_KEY = 'fcai_scheduler_view';

export type ViewMode = '2d' | '3d';

/**
 * Whether the browser can create a WebGL context.
 */
export function supportsWebGL(): boolean {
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

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * The view to start in: the user's stored choice, otherwise 2D. The bench is
 * opt-in; a stored `3d` choice is always respected.
 */
export function readStoredViewMode(): ViewMode {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === '2d' || stored === '3d') return stored;
  } catch { /* storage disabled */ }
  return '2d';
}

export function storeViewMode(mode: ViewMode): void {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch { /* storage disabled */ }
}
