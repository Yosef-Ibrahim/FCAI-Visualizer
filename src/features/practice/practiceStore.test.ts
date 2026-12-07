import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { initialPracticeState, usePracticeStore } from './practiceStore';
import { createQuestion } from './engine/question';
import { STORAGE_KEY, createDefaultProgress } from './utils/progressStorage';
import { loadPracticeTopic } from './data/index';

function question(overrides = {}) {
  return createQuestion({
    id: 'q-1',
    topic: 'arrays',
    difficulty: 'easy',
    question: 'Which index does this array use?',
    options: ['A) 0', 'B) 1', 'C) 2', 'D) 3'],
    correctAnswer: 'A',
    explanation: 'Arrays are zero-based.',
    ...overrides,
  });
}

function store() {
  return usePracticeStore.getState();
}

beforeEach(() => {
  usePracticeStore.setState(initialPracticeState());
  const data = new Map<string, string>();
  (globalThis as Record<string, unknown>).localStorage = {
    data,
    
    getItem(key: string) { return data.has(key) ? data.get(key) : null; },
    setItem(key: string, value: string) { data.set(key, String(value)); },
    removeItem(key: string) { data.delete(key); },
  };
});

afterEach(() => {
  Reflect.deleteProperty(globalThis, "localStorage");
});

describe('practice store navigation', () => {
  it('opens a topic and returns to the hub', () => {
    store().setFilter('algorithms');
    store().openTopic('greedy');
    expect(store().view).toBe('setup');
    expect(store().topic).toBe('greedy');
    expect(store().level).toBe('mixed');
    expect(store().length).toBe(10);
    expect(store().filter).toBe('algorithms');

    store().backToHub();
    expect(store().view).toBe('hub');
    expect(store().answers).toEqual([]);
  });

  it('builds a strict-difficulty session and advances to results', async () => {
    store().openTopic('bst');
    store().setLevel('easy');
    store().setLength(10);
    await store().beginSession();

    const state = store();
    expect(state.view).toBe('session');
    expect(state.session.pool).toHaveLength(10);
    expect(state.session.pool.every((item) => item.difficulty === 'easy')).toBe(true);
    expect(state.session.index).toBe(0);
    expect(state.session.checked).toBe(false);

    const last = state.session.pool.length - 1;
    usePracticeStore.setState({ session: { ...state.session, index: last, checked: true } });
    store().nextQuestion();
    expect(store().view).toBe('results');
  });
});

describe('practice store answering', () => {
  it('checks a correct answer and records progress', () => {
    const item = question();
    usePracticeStore.setState({
      session: { pool: [item], index: 0, selected: 'A', checked: false, loading: false },
    });

    store().checkAnswer();

    const state = store();
    expect(state.session.checked).toBe(true);
    expect(state.answers).toEqual([{ question: item, selected: 'A', isCorrect: true }]);
    expect(state.score).toEqual({ correct: 1, total: 1 });
    expect(state.streak).toBe(1);
    expect(state.progress.scores.arrays.total).toBe(1);
    expect(state.progress.scores.arrays.correct).toBe(1);
    expect(state.progress.scores.arrays.xp).toBe(10);
    expect(state.progress.history[0]).toMatchObject({
      topic: 'arrays', questionId: 'q-1', isCorrect: true, difficulty: 'easy', xpEarned: 10,
    });
    expect(JSON.parse(globalThis.localStorage.getItem(STORAGE_KEY)!).scores.arrays.total).toBe(1);
  });

  it('resets the streak and difficulty on a wrong answer', () => {
    const progress = createDefaultProgress();
    progress.scores.arrays = {
      ...progress.scores.arrays,
      total: 4, correct: 2, streak: 4, bestStreak: 4, xp: 50, difficulty: 'medium',
    };
    usePracticeStore.setState({
      progress,
      session: { pool: [question()], index: 0, selected: 'B', checked: false, loading: false },
    });

    store().checkAnswer();

    const state = store();
    expect(state.streak).toBe(0);
    expect(state.score).toEqual({ correct: 0, total: 1 });
    expect(state.progress.scores.arrays.streak).toBe(0);
    expect(state.progress.scores.arrays.difficulty).toBe('easy');
    expect(state.progress.scores.arrays.xp).toBe(52);
    expect(state.progress.history[0].isCorrect).toBe(false);
  });

  it('promotes difficulty after a five-answer streak', () => {
    const progress = createDefaultProgress();
    progress.scores.arrays = {
      ...progress.scores.arrays,
      total: 4, correct: 4, streak: 4, bestStreak: 4, xp: 40, difficulty: 'easy',
    };
    usePracticeStore.setState({
      progress,
      session: { pool: [question()], index: 0, selected: 'A', checked: false, loading: false },
    });

    store().checkAnswer();
    expect(store().progress.scores.arrays.streak).toBe(5);
    expect(store().progress.scores.arrays.difficulty).toBe('medium');
    expect(store().progress.achievements).toContain('first-correct');
  });

  it('counts algorithm-scoped answers separately', () => {
    const item = question({ algorithm: 'quickSort' });
    usePracticeStore.setState({
      session: { pool: [item], index: 0, selected: 'A', checked: false, loading: false },
    });
    store().checkAnswer();
    expect(store().progress.algorithms.quickSort).toMatchObject({ total: 1, correct: 1, xp: 10 });
    expect(store().progress.algorithms.quickSort.seenQuestionIds).toEqual(['q-1']);
  });

  it('locks option selection after checking and advances one question', () => {
    const first = question({ id: 'q-1' });
    const second = question({ id: 'q-2' });
    usePracticeStore.setState({
      session: { pool: [first, second], index: 0, selected: null, checked: false, loading: false },
    });

    store().selectOption('B');
    expect(store().session.selected).toBe('B');
    store().checkAnswer();
    store().selectOption('C');
    expect(store().session.selected).toBe('B');

    store().nextQuestion();
    expect(store().session).toMatchObject({ index: 1, selected: null, checked: false });
    expect(store().view).not.toBe('results');
  });
});

describe('practice store saved questions', () => {
  it('toggles saved questions and persists the list', () => {
    const item = question({ topic: 'sorting' });
    store().toggleSaved(item);
    expect(store().progress.saved).toHaveLength(1);
    expect(store().isSaved('q-1', 'sorting')).toBe(true);
    expect(JSON.parse(globalThis.localStorage.getItem(STORAGE_KEY)!).saved).toHaveLength(1);

    store().toggleSaved(item);
    expect(store().progress.saved).toHaveLength(0);
    expect(store().isSaved('q-1', 'sorting')).toBe(false);
  });

  it('loads saved questions from their source topics', async () => {
    const sorting = await loadPracticeTopic('sorting');
    const target = sorting.find((entry) => entry.id === 'sort-001');
    const progress = createDefaultProgress();
    progress.saved = [{ id: target!.id, topic: 'sorting', savedAt: 1 }];
    usePracticeStore.setState({ progress });

    const loaded = await store().loadSavedQuestions();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe('sort-001');

    await store().openSaved();
    expect(store().view).toBe('saved');
    expect(store().savedQuestions).toHaveLength(1);

    await store().startSavedSession();
    expect(store().view).toBe('session');
    expect(store().topic).toBe('saved');
    expect(store().session.pool.map((entry) => entry.id)).toEqual(['sort-001']);
  });
});

describe('practice store progress lifecycle', () => {
  it('hydrates normalized progress from another tab', () => {
    store().hydrateProgress({
      scores: { sorting: { total: 9, correct: 7, streak: 1, bestStreak: 3, xp: 90, difficulty: 'hard' } },
      history: 'not-an-array',
    });
    expect(store().progress.scores.sorting.total).toBe(9);
    expect(store().progress.scores.arrays.total).toBe(0);
    expect(store().progress.history).toEqual([]);
  });

  it('resets progress and clears storage', () => {
    usePracticeStore.setState({ progress: { ...createDefaultProgress(), saved: [{ id: 'a', topic: 'sorting', savedAt: 1 }] } });
    store().resetProgress();
    expect(store().progress.saved).toEqual([]);
    expect(store().progress.scores.sorting.total).toBe(0);
    expect(globalThis.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(store().view).toBe('hub');
  });

  it('drops the session on unmount but keeps progress', () => {
    const progress = createDefaultProgress();
    progress.scores.sorting.total = 3;
    usePracticeStore.setState({
      progress,
      view: 'session',
      answers: [{ isCorrect: true }],
      session: { pool: [question()], index: 0, selected: 'A', checked: true, loading: false },
    });

    store().resetSession();
    expect(store().view).toBe('hub');
    expect(store().answers).toEqual([]);
    expect(store().session.pool).toEqual([]);
    expect(store().progress.scores.sorting.total).toBe(3);
  });
});
