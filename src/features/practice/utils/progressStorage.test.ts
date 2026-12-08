import { describe, expect, it } from 'vitest';
import {
  STORAGE_KEY,
  clearProgress,
  createDefaultProgress,
  normalizeProgress,
  readProgress,
  writeProgress,
} from './progressStorage';

function memoryStorage(initial = {}) {
  const data = new Map<string, string>(Object.entries(initial) as Array<[string, string]>);
  return {
    getItem: (key: string): string | null => (data.has(key) ? String(data.get(key)) : null),
    setItem: (key: string, value: string) => { data.set(key, String(value)); },
    removeItem: (key: string) => { data.delete(key); },
    data,
  };
}

// Shape written by the legacy useProgress hook; it must keep loading.
const LEGACY_FIXTURE = {
  scores: {
    sorting: {
      total: 12, correct: 9, streak: 2, bestStreak: 5, xp: 140,
      difficulty: 'medium', seenQuestionIds: ['sorting-a', 'sorting-b'],
    },
    trees: { total: 3, correct: 1, streak: 0, bestStreak: 1, xp: 22, difficulty: 'easy' },
    legacyTopic: { total: 1, correct: 1, streak: 1, bestStreak: 1, xp: 10, difficulty: 'hard' },
  },
  algorithms: { bubbleSort: { total: 4, correct: 3, streak: 1, bestStreak: 2, xp: 40 } },
  history: [{ topic: 'sorting', isCorrect: true, timestamp: 1 }],
  achievements: ['first-correct'],
  saved: [
    { id: 'sorting-a', topic: 'sorting', savedAt: 10 },
    { id: 'sorting-a', topic: 'sorting', savedAt: 11 },
    { id: 'bad' },
  ],
  settings: { soundEnabled: false },
};

describe('progress storage', () => {
  it('keeps the public storage key and default shape', () => {
    expect(STORAGE_KEY).toBe('fcai_visualizer_training_progress');
    const defaults = createDefaultProgress();
    expect(defaults.scores.sorting).toEqual({
      total: 0, correct: 0, streak: 0, bestStreak: 0, xp: 0, difficulty: 'easy',
    });
    expect(defaults.settings).toEqual({ soundEnabled: true, showHints: true, autoAdvance: false });
  });

  it('loads progress saved by the legacy hook', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify(LEGACY_FIXTURE) });
    const progress = readProgress(storage);
    expect(progress.scores.sorting.total).toBe(12);
    expect(progress.scores.trees.correct).toBe(1);
    expect(progress.scores.legacyTopic.difficulty).toBe('hard');
    expect(progress.scores.arrays.total).toBe(0);
    expect(progress.algorithms.bubbleSort.bestStreak).toBe(2);
    expect(progress.history).toHaveLength(1);
    expect(progress.achievements).toEqual(['first-correct']);
    expect(progress.saved).toEqual([{ id: 'sorting-a', topic: 'sorting', savedAt: 10 }]);
    expect(progress.settings.soundEnabled).toBe(false);
    expect(progress.settings.showHints).toBe(true);
  });

  it('falls back to defaults for missing or invalid storage', () => {
    expect(readProgress(undefined).scores.sorting.total).toBe(0);
    expect(readProgress(memoryStorage()).scores.sorting.total).toBe(0);
    expect(readProgress(memoryStorage({ [STORAGE_KEY]: '{not json' })).scores.sorting.total).toBe(0);
  });

  it('round-trips progress and clears the key', () => {
    const storage = memoryStorage();
    const progress = createDefaultProgress();
    progress.scores.sorting = { ...progress.scores.sorting, total: 4, correct: 3, xp: 30 };
    writeProgress(progress, storage);
    expect(JSON.parse(storage.getItem(STORAGE_KEY) ?? "{}").scores.sorting.total).toBe(4);
    clearProgress(storage);
    expect(storage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('caps saved entries and history', () => {
    const normalized = normalizeProgress({
      saved: Array.from({ length: 620 }, (_, index) => ({ id: `q${index}`, topic: 'sorting' })),
      history: Array.from({ length: 620 }, (_, index) => ({ topic: 'sorting', index })),
    });
    expect(normalized.saved).toHaveLength(500);
    expect(normalized.history).toHaveLength(500);
  });
});
