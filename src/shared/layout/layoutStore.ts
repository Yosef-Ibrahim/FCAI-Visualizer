import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark';

export interface LayoutState {
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  /** Flip light <-> dark, persist it and update <html data-theme>. */
  toggleTheme: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
}

/** localStorage key shared with the pre-store Layout. */
export const THEME_KEY = 'fcai_visualizer_theme';
/** Supported theme values; anything else falls back to `light`. */
export const THEMES: readonly ThemeMode[] = Object.freeze(['light', 'dark']);
export const DEFAULT_THEME: ThemeMode = 'light';
/** The shell collapses the sidebar at this breakpoint. */
export const SIDEBAR_MEDIA_QUERY = '(max-width: 1199px)';

export function normalizeTheme(value?: string | null): ThemeMode {
  return value === 'dark' ? 'dark' : DEFAULT_THEME;
}

/**
 * Read the persisted theme without throwing when storage is blocked
 * (Safari private mode, sandboxed tests).
 */
export function readStoredTheme(): ThemeMode {
  try {
    return normalizeTheme(localStorage.getItem(THEME_KEY));
  } catch {
    return DEFAULT_THEME;
  }
}

export function applyTheme(theme: ThemeMode): void {
  try {
    document.documentElement.setAttribute('data-theme', theme);
  } catch {
    /* no document (Node/tests) */
  }
}

export function persistTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* storage blocked */
  }
}

/** Initial sidebar state: collapsed on phone/tablet widths. */
export function preferredSidebarCollapsed(): boolean {
  try {
    return window.innerWidth <= 1199;
  } catch {
    return false;
  }
}

const initialTheme = readStoredTheme();
applyTheme(initialTheme);

export const useLayoutStore = create<LayoutState>((set) => ({
  theme: initialTheme,
  sidebarCollapsed: preferredSidebarCollapsed(),
  toggleTheme: () => set((state) => {
    const theme: ThemeMode = state.theme === 'dark' ? 'light' : 'dark';
    persistTheme(theme);
    applyTheme(theme);
    return { theme };
  }),
  setSidebarCollapsed: (collapsed: boolean) => set({ sidebarCollapsed: Boolean(collapsed) }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
}));

export default useLayoutStore;
