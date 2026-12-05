import { beforeEach, describe, expect, it, vi } from 'vitest';

const THEME_KEY = 'fcai_visualizer_theme';

function installBrowser({ theme = null, width = 1440 } = {}) {
  const storage = new Map();
  if (theme) storage.set(THEME_KEY, theme);
  /** @type {Record<string, string>} */
  const attributes = {};

  globalThis.localStorage = {
    getItem: (key) => (storage.has(key) ? storage.get(key) : null),
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: (key) => storage.delete(key),
  };
  globalThis.document = {
    documentElement: {
      setAttribute: (name, value) => { attributes[name] = value; },
    },
  };
  globalThis.window = { innerWidth: width };

  return { storage, attributes };
}

/** @param {{ theme?: string | null, width?: number }} [options] */
async function loadStore(options) {
  vi.resetModules();
  const browser = installBrowser(options);
  const module = await import('./layoutStore.js');
  return { ...module, ...browser };
}

beforeEach(() => {
  delete globalThis.localStorage;
  delete globalThis.document;
  delete globalThis.window;
});

describe('layout store', () => {
  it('defaults to the light theme and applies it to <html>', async () => {
    const { useLayoutStore, attributes } = await loadStore();
    expect(useLayoutStore.getState().theme).toBe('light');
    expect(attributes['data-theme']).toBe('light');
  });

  it('restores a stored valid theme', async () => {
    const { useLayoutStore, attributes } = await loadStore({ theme: 'dark' });
    expect(useLayoutStore.getState().theme).toBe('dark');
    expect(attributes['data-theme']).toBe('dark');
  });

  it('falls back to light for an invalid stored value', async () => {
    const { useLayoutStore } = await loadStore({ theme: 'sepia' });
    expect(useLayoutStore.getState().theme).toBe('light');
  });

  it('toggles, persists and applies the theme', async () => {
    const { useLayoutStore, storage, attributes } = await loadStore();
    useLayoutStore.getState().toggleTheme();
    expect(useLayoutStore.getState().theme).toBe('dark');
    expect(storage.get(THEME_KEY)).toBe('dark');
    expect(attributes['data-theme']).toBe('dark');

    useLayoutStore.getState().toggleTheme();
    expect(useLayoutStore.getState().theme).toBe('light');
    expect(storage.get(THEME_KEY)).toBe('light');
    expect(attributes['data-theme']).toBe('light');
  });

  it('starts collapsed on phone/tablet widths', async () => {
    const { useLayoutStore } = await loadStore({ width: 1024 });
    expect(useLayoutStore.getState().sidebarCollapsed).toBe(true);
  });

  it('starts expanded on desktop widths', async () => {
    const { useLayoutStore } = await loadStore({ width: 1440 });
    expect(useLayoutStore.getState().sidebarCollapsed).toBe(false);
  });

  it('toggles and explicitly sets the sidebar state', async () => {
    const { useLayoutStore } = await loadStore({ width: 1440 });
    useLayoutStore.getState().toggleSidebar();
    expect(useLayoutStore.getState().sidebarCollapsed).toBe(true);

    useLayoutStore.getState().setSidebarCollapsed(false);
    expect(useLayoutStore.getState().sidebarCollapsed).toBe(false);

    useLayoutStore.getState().setSidebarCollapsed(1);
    expect(useLayoutStore.getState().sidebarCollapsed).toBe(true);
  });
});
