export interface StorageLike { getItem: (key: string) => string | null; setItem: (key: string, value: string) => void; removeItem: (key: string) => void; }
// @ts-check

// Persistence adapter for training progress. The key, the saved shape and the
// cross-tab contract are unchanged from the legacy useProgress hook so existing
// users keep their scores. Storage access is wrapped: Safari private mode and
// Node tests may not provide localStorage.

export const STORAGE_KEY = 'fcai_visualizer_training_progress';

export const TRACKED_TOPICS = Object.freeze([
  'sorting', 'searching', 'trees', 'graphs', 'data-structures',
  'arrays', 'stacks', 'queues', 'linked-lists', 'hashing',
  'bst', 'avl', 'red-black', 'b-tree',
  'trie-suffix', 'dynamic-programming', 'greedy', 'cpu-scheduling', 'compression',
]);

/** @returns {any} */
export function createDefaultProgress() {
  return {
    scores: Object.fromEntries(TRACKED_TOPICS.map((topic) => [topic, {
      total: 0, correct: 0, streak: 0, bestStreak: 0, xp: 0, difficulty: 'easy',
    }])),
    algorithms: {},
    history: [],
    achievements: [],
    saved: [],
    settings: { soundEnabled: true, showHints: true, autoAdvance: false },
  };
}

/** @param {unknown} value */
function normalizeSaved(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  return value
    .filter((entry) => entry && typeof entry.id === 'string' && typeof entry.topic === 'string')
    .filter((entry) => {
      const key = `${entry.topic}::${entry.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 500)
    .map((entry) => ({ id: entry.id, topic: entry.topic, savedAt: entry.savedAt ?? Date.now() }));
}

/** @param {unknown} value */
export function normalizeProgress(value) {
  const defaults = createDefaultProgress();
  if (!value || typeof value !== 'object') return defaults;
  const input = /** @type {any} */ (value);
  return {
    ...defaults,
    ...input,
    scores: { ...defaults.scores, ...(input.scores || {}) },
    algorithms: input.algorithms && typeof input.algorithms === 'object' ? input.algorithms : {},
    history: Array.isArray(input.history) ? input.history.slice(0, 500) : [],
    achievements: Array.isArray(input.achievements) ? input.achievements : [],
    saved: normalizeSaved(input.saved),
    settings: { ...defaults.settings, ...(input.settings || {}) },
  };
}

export function readProgress(storage: StorageLike | undefined = globalThis.localStorage) {
  if (!storage) return createDefaultProgress();
  try {
    const stored = storage.getItem(STORAGE_KEY);
    return stored ? normalizeProgress(JSON.parse(stored)) : createDefaultProgress();
  } catch (error) {
    console.error('Failed to load saved training progress:', error);
    return createDefaultProgress();
  }
}

export function writeProgress(progress: unknown, storage: StorageLike | undefined = globalThis.localStorage) {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    console.error('Failed to save training progress:', error);
  }
}

export function clearProgress(storage: StorageLike | undefined = globalThis.localStorage) {
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // Storage may be unavailable; the in-memory reset still applies.
  }
}
