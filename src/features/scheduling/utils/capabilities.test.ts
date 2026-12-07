import { afterEach, describe, expect, it } from 'vitest';
import { readStoredViewMode, storeViewMode } from './capabilities';

const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');

function withStorage(entries: Record<string, string> = {}) {
  const data = new Map<string, string>(Object.entries(entries));
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => (data.has(key) ? data.get(key) ?? null : null),
      setItem: (key: string, value: string) => data.set(key, String(value)),
    },
  });
  return data;
}

afterEach(() => {
  if (original) Object.defineProperty(globalThis, 'localStorage', original);
  else delete (globalThis as { localStorage?: Storage }).localStorage;
});

describe('scheduler view mode preference', () => {
  it('starts on the 2D bench when nothing is stored', () => {
    withStorage();
    expect(readStoredViewMode()).toBe('2d');
  });

  it('starts on the 2D bench when the stored value is unknown', () => {
    withStorage({ fcai_scheduler_view: 'isometric' });
    expect(readStoredViewMode()).toBe('2d');
  });

  it('respects an explicit stored 3D choice', () => {
    withStorage({ fcai_scheduler_view: '3d' });
    expect(readStoredViewMode()).toBe('3d');
  });

  it('persists the selected mode for the next visit', () => {
    const data = withStorage();
    storeViewMode('3d');
    expect(data.get('fcai_scheduler_view')).toBe('3d');
    expect(readStoredViewMode()).toBe('3d');
  });
});
