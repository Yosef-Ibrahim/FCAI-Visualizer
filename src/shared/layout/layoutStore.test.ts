import { beforeEach, describe, expect, it, vi } from 'vitest';

const THEME_KEY = 'fcai_visualizer_theme';

interface BrowserOptions {
  theme?: string | null;
  width?: number;
}

function installBrowser({ theme = null, width = 1440 }: BrowserOptions = {}) {
  const storage = new Map<string, string>();
  if (theme) storage.set(THEME_KEY, theme);
  const attributes: Record<string, string> = {};

  (globalThis as Record<string, unknown>).localStorage = {
    getItem: (key: string) => (storage.has(key) ? storage.get(key) ?? null : null),
    setItem: (key: string, value: string) => { storage.set(key, String(value)); },
    removeItem: (key: string) => storage.delete(key),
  };
  (globalThis as Record<string, unknown>).document = {
    documentElement: {
      setAttribute: (name: string, value: string) => { attributes[name] = value; },
    },
  };
  (globalThis as Record<string, unknown>).window = { innerWidth: width };

  return { storage, attributes };
}

async function loadStore(options?: BrowserOptions) {
  vi.resetModules();
  const browser = installBrowser(options);
  const module = await import('./layoutStore');
  return { ...module, ...browser };
}

beforeEach(() => {
  delete (globalThis as Record<string, unknown>).localStorage;
  delete (globalThis as Record<string, unknown>).document;
  delete (globalThis as Record<string, unknown>).window;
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

    useLayoutStore.getState().setSidebarCollapsed(1 as unknown as boolean);
    expect(useLayoutStore.getState().sidebarCollapsed).toBe(true);
  });
});
