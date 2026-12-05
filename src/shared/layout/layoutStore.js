// @ts-check

import { create } from 'zustand';

/** localStorage key shared with the pre-store Layout. */
export const THEME_KEY = 'fcai_visualizer_theme';
/** Supported theme values; anything else falls back to `light`. */
export const THEMES = Object.freeze(['light', 'dark']);
export const DEFAULT_THEME = 'light';
/** The shell collapses the sidebar at this breakpoint. */
export const SIDEBAR_MEDIA_QUERY = '(max-width: 1199px)';

/**
 * @param {string | null} value
 * @returns {'light' | 'dark'}
 */
export function normalizeTheme(value) {
  return value === 'dark' ? 'dark' : DEFAULT_THEME;
}

/**
 * Read the persisted theme without throwing when storage is blocked
 * (Safari private mode, sandboxed tests).
 * @returns {'light' | 'dark'}
 */
export function readStoredTheme() {
  try {
    return normalizeTheme(localStorage.getItem(THEME_KEY));
  } catch {
    return DEFAULT_THEME;
  }
}

/** @param {'light' | 'dark'} theme */
export function applyTheme(theme) {
  try {
    document.documentElement.setAttribute('data-theme', theme);
  } catch {
    /* no document (Node/tests) */
  }
}

/** @param {'light' | 'dark'} theme */
export function persistTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* storage blocked */
  }
}

/** Initial sidebar state: collapsed on phone/tablet widths. */
export function preferredSidebarCollapsed() {
  try {
    return window.innerWidth <= 1199;
  } catch {
    return false;
  }
}

const initialTheme = readStoredTheme();
applyTheme(initialTheme);

export const useLayoutStore = create((set) => ({
  theme: initialTheme,
  sidebarCollapsed: preferredSidebarCollapsed(),
  /** Flip light <-> dark, persist it and update <html data-theme>. */
  toggleTheme: () => set((state) => {
    const theme = state.theme === 'dark' ? 'light' : 'dark';
    persistTheme(theme);
    applyTheme(theme);
    return { theme };
  }),
  /** @param {boolean} collapsed */
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: Boolean(collapsed) }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
}));

export default useLayoutStore;
