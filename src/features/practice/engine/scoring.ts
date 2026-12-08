// @ts-check

// Scoring rules extracted from the legacy progress hook: XP, streak,
// difficulty progression and achievements. Pure so the store only applies the
// returned fields.

export const DIFFICULTY_LADDER = Object.freeze(['easy', 'medium', 'hard']);
const SEEN_LIMIT = 2000;

/**
 * @param {string} current
 * @param {boolean} isCorrect
 * @param {number} streak consecutive correct answers, including this one
 * @returns {'easy'|'medium'|'hard'}
 */
export function nextDifficulty(current: string, isCorrect: boolean, streak: number) {
  const index = Math.max(0, DIFFICULTY_LADDER.indexOf(current));
  if (!isCorrect) return DIFFICULTY_LADDER[Math.max(0, index - 1)];
  if (streak >= 5 && current === 'easy') return 'medium';
  if (streak >= 10 && current === 'medium') return 'hard';
  return DIFFICULTY_LADDER[index];
}

/**
 * @param {boolean} isCorrect
 * @param {number} streak the updated streak for a correct answer
 */
export function xpForAnswer(isCorrect: boolean, streak: number) {
  if (!isCorrect) return 2;
  return 10 + (streak > 0 && streak % 5 === 0 ? 15 : 0);
}

/** @typedef {{ total: number, correct: number, streak: number, bestStreak: number, xp: number }} Score */

/** @returns {Score} */
export function emptyScore() {
  return { total: 0, correct: 0, streak: 0, bestStreak: 0, xp: 0 };
}

/** @returns {Score & { seenQuestionIds: string[] }} */
export function emptyAlgorithmScore() {
  return { ...emptyScore(), seenQuestionIds: [] };
}

/**
 * @param {object} score previous topic score
 * @param {boolean} isCorrect
 * @param {string|null} questionId
 * @returns {object} updated topic score
 */
export interface TopicScore {
  total: number;
  correct: number;
  streak: number;
  bestStreak: number;
  xp: number;
  difficulty?: string;
  seenQuestionIds?: string[];
  [key: string]: unknown;
}

export function applyTopicAnswer(score: Partial<TopicScore>, isCorrect: boolean, questionId: string | null): TopicScore {
  const previous = /** @type {any} */ (score);
  const streak = isCorrect ? (previous.streak || 0) + 1 : 0;
  const seen = Array.isArray(previous.seenQuestionIds) ? previous.seenQuestionIds : [];
  const xpEarned = xpForAnswer(isCorrect, streak);
  return {
    ...previous,
    total: (previous.total || 0) + 1,
    correct: (previous.correct || 0) + (isCorrect ? 1 : 0),
    streak,
    bestStreak: Math.max(previous.bestStreak || 0, streak),
    xp: (previous.xp || 0) + xpEarned,
    difficulty: nextDifficulty(previous.difficulty ?? 'easy', isCorrect, streak),
    seenQuestionIds: questionId && !seen.includes(questionId) ? [...seen, questionId].slice(-SEEN_LIMIT) : seen,
  };
}

/**
 * @param {object} score previous algorithm score
 * @param {boolean} isCorrect
 * @param {string|null} questionId
 */
export function applyAlgorithmAnswer(score: Partial<TopicScore>, isCorrect: boolean, questionId: string | null): TopicScore {
  const previous = /** @type {any} */ (score);
  const streak = isCorrect ? (previous.streak || 0) + 1 : 0;
  const seen = Array.isArray(previous.seenQuestionIds) ? previous.seenQuestionIds : [];
  return {
    total: (previous.total || 0) + 1,
    correct: (previous.correct || 0) + (isCorrect ? 1 : 0),
    streak,
    bestStreak: Math.max(previous.bestStreak || 0, streak),
    xp: (previous.xp || 0) + xpForAnswer(isCorrect, streak),
    seenQuestionIds: questionId && !seen.includes(questionId) ? [...seen, questionId] : seen,
  };
}

/**
 * @param {Record<string, { correct?: number }>} scores
 * @param {Record<string, { bestStreak?: number }>} algorithms
 * @param {Iterable<string>} existing
 * @returns {string[]}
 */
export function collectAchievements(scores: Record<string, { correct?: number }>, algorithms: Record<string, { bestStreak?: number }>, existing: Iterable<string> = []): string[] {
  const achievements = new Set(existing);
  const totalCorrect = (Object.values(scores) as Array<{ correct: number; total: number; xp?: number; bestStreak?: number }>).reduce((sum, score) => sum + (score.correct ?? 0), 0);
  if (totalCorrect >= 1) achievements.add('first-correct');
  if (totalCorrect >= 100) achievements.add('century');
  if ((Object.values(algorithms) as Array<{ bestStreak?: number; total?: number; correct?: number }>).some((item) => (item.bestStreak ?? 0) >= 10)) achievements.add('streak-10');
  return [...achievements];
}
