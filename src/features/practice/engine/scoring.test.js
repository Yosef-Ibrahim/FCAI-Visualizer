import { describe, expect, it } from 'vitest';
import {
  applyAlgorithmAnswer,
  applyTopicAnswer,
  collectAchievements,
  emptyAlgorithmScore,
  emptyScore,
  nextDifficulty,
  xpForAnswer,
} from './scoring.js';

describe('scoring rules', () => {
  it('awards 10 XP per correct answer, 15 more every fifth streak, and 2 on a miss', () => {
    expect(xpForAnswer(true, 1)).toBe(10);
    expect(xpForAnswer(true, 4)).toBe(10);
    expect(xpForAnswer(true, 5)).toBe(25);
    expect(xpForAnswer(true, 10)).toBe(25);
    expect(xpForAnswer(false, 0)).toBe(2);
  });

  it('moves difficulty one step down on a miss and up after sustained streaks', () => {
    expect(nextDifficulty('easy', false, 0)).toBe('easy');
    expect(nextDifficulty('medium', false, 0)).toBe('easy');
    expect(nextDifficulty('hard', false, 0)).toBe('medium');
    expect(nextDifficulty('easy', true, 4)).toBe('easy');
    expect(nextDifficulty('easy', true, 5)).toBe('medium');
    expect(nextDifficulty('medium', true, 9)).toBe('medium');
    expect(nextDifficulty('medium', true, 10)).toBe('hard');
    expect(nextDifficulty('hard', true, 20)).toBe('hard');
  });

  it('updates a topic score without mutating the previous one', () => {
    const before = { ...emptyScore(), difficulty: 'easy' };
    const after = applyTopicAnswer(before, true, 'q1');
    expect(before.total).toBe(0);
    expect(after.total).toBe(1);
    expect(after.correct).toBe(1);
    expect(after.streak).toBe(1);
    expect(after.bestStreak).toBe(1);
    expect(after.xp).toBe(10);
    expect(after.seenQuestionIds).toEqual(['q1']);

    const again = applyTopicAnswer(after, true, 'q1');
    expect(again.seenQuestionIds).toEqual(['q1']);

    const miss = applyTopicAnswer(again, false, 'q2');
    expect(miss.streak).toBe(0);
    expect(miss.bestStreak).toBe(2);
    expect(miss.difficulty).toBe('easy');
    expect(miss.xp).toBe(22);
    expect(miss.seenQuestionIds).toEqual(['q1', 'q2']);
  });

  it('caps the seen-question list for a topic', () => {
    const seen = Array.from({ length: 2000 }, (_, index) => `q${index}`);
    const updated = applyTopicAnswer({ ...emptyScore(), seenQuestionIds: seen }, true, 'next');
    expect(updated.seenQuestionIds).toHaveLength(2000);
    expect(updated.seenQuestionIds.at(-1)).toBe('next');
    expect(updated.seenQuestionIds).not.toContain('q0');
  });

  it('updates an algorithm score with its own streak', () => {
    const first = applyAlgorithmAnswer(emptyAlgorithmScore(), true, 'q1');
    expect(first).toMatchObject({ total: 1, correct: 1, streak: 1, bestStreak: 1, xp: 10 });
    const miss = applyAlgorithmAnswer(first, false, 'q2');
    expect(miss).toMatchObject({ total: 2, correct: 1, streak: 0, bestStreak: 1, xp: 12 });
  });

  it('collects achievements from the updated progress', () => {
    const scores = { sorting: { correct: 1 } };
    const algorithms = { bubble: { bestStreak: 10 } };
    expect(collectAchievements(scores, algorithms)).toEqual(['first-correct', 'streak-10']);
    expect(collectAchievements({ sorting: { correct: 100 } }, {})).toEqual(['first-correct', 'century']);
    expect(collectAchievements({}, {}, ['century'])).toEqual(['century']);
  });
});
