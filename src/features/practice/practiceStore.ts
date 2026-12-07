// @ts-check

// One store owns every practice screen: hub filters, setup choices, the loaded
// session, answers, saved questions and the persisted progress object. The hook
// only drives timers and listeners, and the view components render props.

import { create } from 'zustand';
import {
  MIXED_TOPIC,
  loadPracticeTopic,
  selectSessionQuestions,
  shuffleQuestionSet,
} from './data/index';
import { checkAnswer as evaluateAnswer } from './engine/question';
import {
  applyAlgorithmAnswer,
  applyTopicAnswer,
  collectAchievements,
  emptyAlgorithmScore,
  emptyScore,
  xpForAnswer,
} from './engine/scoring';
import {
  clearProgress,
  createDefaultProgress,
  normalizeProgress,
  readProgress,
  writeProgress,
} from './utils/progressStorage';

const EMPTY_SESSION = Object.freeze({ pool: [], index: 0, selected: null, checked: false, loading: false });

/** @returns {any} */
export function initialPracticeState() {
  return {
    view: 'hub',
    filter: 'all',
    topic: null,
    level: 'mixed',
    length: 10,
    session: { ...EMPTY_SESSION },
    answers: [],
    score: { correct: 0, total: 0 },
    streak: 0,
    progress: createDefaultProgress(),
    showTrace: false,
    savedQuestions: [],
    savedLoading: false,
    resetArmed: false,
  };
}

/** @param {any} progress @param {any} question @param {boolean} isCorrect */
function recordAnswer(progress, question, isCorrect) {
  const topicScore = progress.scores[question.topic] ?? { ...emptyScore(), seenQuestionIds: [] };
  const updatedTopic = applyTopicAnswer(topicScore, isCorrect, question.id);
  const algorithms = { ...progress.algorithms };
  if (question.algorithm) {
    algorithms[question.algorithm] = applyAlgorithmAnswer(
      algorithms[question.algorithm] ?? emptyAlgorithmScore(),
      isCorrect,
      question.id,
    );
  }
  const next = {
    ...progress,
    scores: { ...progress.scores, [question.topic]: updatedTopic },
    algorithms,
    history: [
      {
        topic: question.topic,
        algorithm: question.algorithm ?? null,
        questionId: question.id,
        isCorrect,
        difficulty: question.difficulty,
        xpEarned: xpForAnswer(isCorrect, updatedTopic.streak),
        timestamp: Date.now(),
      },
      ...(progress.history ?? []),
    ].slice(0, 500),
  };
  next.achievements = collectAchievements(next.scores, next.algorithms, next.achievements);
  return next;
}

export interface PracticeStoreState {
  view: string;
  filter: string;
  topic: string | null;
  level: string;
  length: number | 'all';
  showTrace: boolean;
  resetArmed: boolean;
  savedLoading: boolean;
  savedQuestions: Array<Record<string, unknown>>;
  session: {
    loading?: boolean;
    pool: Array<Record<string, unknown>>;
    index: number;
    selected: string | null;
    checked: boolean;
  [key: string]: unknown;
  };
  answers: Array<Record<string, unknown>>;
  score: { correct: number; total: number };
  streak: number;
  progress: { saved?: Array<{ id: string; topic: string; [key: string]: unknown }>; byTopic?: Record<string, { attempts?: number; correct?: number; [key: string]: unknown }>; scores?: Record<string, { total: number; correct: number; xp: number; [key: string]: unknown }>; history?: Array<Record<string, unknown>>; algorithms?: Record<string, { total: number; correct: number; [key: string]: unknown }>; topics?: Record<string, { attempts?: number; correct?: number; bestStreak?: number; mastered?: boolean; [key: string]: unknown }>; [key: string]: unknown };
  setFilter: (filter: string) => void;
  setLevel: (level: string) => void;
  setLength: (length: number | 'all') => void;
  toggleTrace: () => void;
  setResetArmed: (resetArmed: boolean) => void;
  openTopic: (topic: string) => void;
  backToHub: () => void;
  loadSavedQuestions: () => Promise<Array<Record<string, unknown>>>;
  openSaved: () => Promise<void>;
  beginSession: () => Promise<void>;
  startSavedSession: () => Promise<void>;
  selectOption: (letter: string) => void;
  checkAnswer: () => void;
  nextQuestion: () => void;
  toggleSaved: (question: Record<string, unknown>) => void;
  isSaved: (questionId: string, topic: string) => boolean;
  resetProgress: () => void;
  hydrateProgress: (value: unknown) => void;
  resetSession: () => void;
  [key: string]: unknown;
}

export const usePracticeStore = create<PracticeStoreState>((set, get) => ({
  ...initialPracticeState(),
  progress: readProgress(),

  setFilter: (filter) => set({ filter }),
  setLevel: (level) => set({ level }),
  setLength: (length) => set({ length }),
  toggleTrace: () => set((state) => ({ showTrace: !state.showTrace })),
  setResetArmed: (resetArmed) => set({ resetArmed }),

  openTopic: (topic) => set({ topic, level: 'mixed', length: 10, view: 'setup' }),

  backToHub: () => set({
    view: 'hub',
    session: { ...EMPTY_SESSION },
    answers: [],
    score: { correct: 0, total: 0 },
    streak: 0,
    resetArmed: false,
  }),

  loadSavedQuestions: async () => {
    const { progress } = get();
    const banks = new Map();
    const questions = [];
    for (const entry of progress.saved ?? []) {
      if (!banks.has(entry.topic)) banks.set(entry.topic, await loadPracticeTopic(entry.topic));
      const question = banks.get(entry.topic).find((item) => item.id === entry.id);
      if (question) questions.push(question);
    }
    return questions;
  },

  openSaved: async () => {
    set({ view: 'saved', savedLoading: true });
    const savedQuestions = await get().loadSavedQuestions();
    set({ savedQuestions, savedLoading: false });
  },

  beginSession: async () => {
    const { topic, length, level, progress, savedQuestions } = get();
    if (!topic) return;
    set({ session: { ...EMPTY_SESSION, loading: true } });

    let pool;
    if (topic === 'saved') {
      const questions = savedQuestions.length ? savedQuestions : await get().loadSavedQuestions();
      set({ savedQuestions: questions });
      pool = shuffleQuestionSet(questions);
    } else {
      const bank = await loadPracticeTopic(topic);
      // A mixed session is made of real topic questions, so answered ids live
      // under those topics; unions keep the whole pool moving forward.
      const seenIds = topic === MIXED_TOPIC.id
        ? Object.values(progress.scores).flatMap((score) => score.seenQuestionIds ?? [])
        : progress.scores[topic]?.seenQuestionIds ?? [];
      pool = selectSessionQuestions(bank, {
        limit: length === 'all' ? Infinity : Number(length),
        difficulty: level,
        seenIds: seenIds as Iterable<string>,
      });
    }

    set({
      view: 'session',
      session: { pool, index: 0, selected: null, checked: false, loading: false },
      answers: [],
      score: { correct: 0, total: 0 },
      streak: 0,
    });
  },

  startSavedSession: async () => {
    const { savedQuestions } = get();
    const questions = savedQuestions.length ? savedQuestions : await get().loadSavedQuestions();
    const pool = shuffleQuestionSet(questions);
    set({
      topic: 'saved',
      level: 'mixed',
      savedQuestions: questions,
      view: 'session',
      session: { pool, index: 0, selected: null, checked: false, loading: false },
      answers: [],
      score: { correct: 0, total: 0 },
      streak: 0,
    });
  },

  selectOption: (letter) => set((state) => (
    state.session.checked ? {} : { session: { ...state.session, selected: letter } }
  )),

  checkAnswer: () => {
    const state = get();
    const { pool, index, selected, checked } = state.session;
    const current = pool[index] ?? null;
    if (!current || checked || !selected) return;
    const isCorrect = evaluateAnswer(current, selected);
    const progress = recordAnswer(state.progress, current, isCorrect);
    writeProgress(progress);
    set({
      progress,
      session: { ...state.session, checked: true },
      answers: [...state.answers, { question: current, selected, isCorrect }],
      score: {
        correct: state.score.correct + (isCorrect ? 1 : 0),
        total: state.score.total + 1,
      },
      streak: isCorrect ? state.streak + 1 : 0,
    });
  },

  nextQuestion: () => {
    const { session, answers, score, streak, progress } = get();
    if (!session.checked) return;
    if (session.index + 1 >= session.pool.length) {
      set({ view: 'results', answers, score, streak, progress });
      return;
    }
    set({
      session: { ...session, index: session.index + 1, selected: null, checked: false },
    });
  },

  toggleSaved: (question) => {
    if (!question?.id || !question?.topic) return;
    const { progress, savedQuestions } = get();
    const saved = progress.saved ?? [];
    const exists = saved.some((entry) => entry.id === question.id && entry.topic === question.topic);
    const next = {
      ...progress,
      saved: exists
        ? saved.filter((entry) => !(entry.id === question.id && entry.topic === question.topic))
        : [{ id: question.id, topic: question.topic, savedAt: Date.now() }, ...saved].slice(0, 500),
    };
    writeProgress(next);
    set({
      progress: next as PracticeStoreState["progress"],
      savedQuestions: exists
        ? savedQuestions.filter((entry) => !(entry.id === question.id && entry.topic === question.topic))
        : savedQuestions,
    });
  },

  isSaved: (questionId, topic) => (get().progress.saved ?? [])
    .some((entry) => entry.id === questionId && entry.topic === topic),

  resetProgress: () => {
    clearProgress();
    set({
      progress: createDefaultProgress(),
      view: 'hub',
      session: { ...EMPTY_SESSION },
      answers: [],
      score: { correct: 0, total: 0 },
      streak: 0,
      savedQuestions: [],
      savedLoading: false,
      resetArmed: false,
    });
  },

  hydrateProgress: (value) => set({ progress: normalizeProgress(value) }),

  /** Unmount cleanup: drop session state but keep saved progress. */
  resetSession: () => set({
    view: 'hub',
    topic: null,
    session: { ...EMPTY_SESSION },
    answers: [],
    score: { correct: 0, total: 0 },
    streak: 0,
    savedQuestions: [],
    savedLoading: false,
    resetArmed: false,
  }),
}));
