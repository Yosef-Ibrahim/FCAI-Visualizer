// @ts-check

import { useEffect, useMemo, useRef } from 'react';
import { getPracticeTopic, PRACTICE_TOPICS } from './data/index';
import { usePracticeStore } from './practiceStore';
import { SAVED_TOPIC, accuracyOf, statsOf } from './utils/topics';
import { STORAGE_KEY, normalizeProgress, readProgress } from './utils/progressStorage';

/**
 * Practice lifecycle: progress hydration and cross-tab sync, keyboard
 * shortcuts, the two-step reset timer and the unmount session reset. All data
 * lives in the store; view components only receive props.
 */
export function usePractice() {
  const state = usePracticeStore();
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    usePracticeStore.getState().hydrateProgress(readProgress());

    const syncFromAnotherTab = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        usePracticeStore.getState().hydrateProgress(normalizeProgress(JSON.parse(event.newValue)));
      } catch {
        // Ignore invalid external writes.
      }
    };
    window.addEventListener('storage', syncFromAnotherTab);
    return () => window.removeEventListener('storage', syncFromAnotherTab);
  }, []);

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    usePracticeStore.getState().resetSession();
  }, []);

  useEffect(() => {
    if (state.view !== 'session') return undefined;
    const handleKey = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      // Let a focused button handle Enter through its native click so the
      // shortcut does not advance twice (handler + click) on the same press.
      if (event.key === 'Enter' && tag === 'BUTTON') return;
      const current = usePracticeStore.getState();
      const question = current.session.pool[current.session.index] ?? null;
      if (/^[1-4]$/.test(event.key) && !current.session.checked) {
        const option = question?.options[Number(event.key) - 1];
        if (option) current.selectOption(option.charAt(0));
        return;
      }
      if (event.key === 'Enter') {
        if (current.session.checked) current.nextQuestion();
        else current.checkAnswer();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [state.view]);

  const handleReset = () => {
    const store = usePracticeStore.getState();
    if (!store.resetArmed) {
      store.setResetArmed(true);
      resetTimer.current = setTimeout(() => {
        usePracticeStore.getState().setResetArmed(false);
      }, 3200);
      return;
    }
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = null;
    store.resetProgress();
  };

  const topic = state.topic === 'saved' ? SAVED_TOPIC : (state.topic ? getPracticeTopic(state.topic) : null);
  const current = state.session.pool[state.session.index] ?? null;
  const topicScore = state.topic && state.topic !== 'saved'
    ? state.progress.scores[state.topic] ?? null
    : null;
  const correctCount = state.answers.filter((answer) => answer.isCorrect).length;

  const visibleTopics = useMemo(
    () => (state.filter === 'all'
      ? PRACTICE_TOPICS
      : PRACTICE_TOPICS.filter((entry) => entry.course === state.filter)),
    [state.filter],
  );

  return {
    ...state,
    topic,
    current,
    topicScore,
    correctCount,
    accuracy: accuracyOf(topicScore),
    visibleTopics,
    stats: statsOf(state.progress),
    currentSaved: current ? state.isSaved(String(current.id), String(current.topic)) : false,
    handleReset,
  };
}

export default usePractice;
