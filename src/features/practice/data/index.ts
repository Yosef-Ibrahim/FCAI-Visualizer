// ── Practice topic registry ─────────────────────────────────────────────────
// Single source of truth for the practice hub. Each topic module is loaded on
// demand, so the question text never ships in the initial bundle. Content lives
// in this folder (not a separate service) so practice keeps working offline;
// the schema is stable enough to extract into its own package later.
// `training.js` holds the questions migrated from the retired training bank and
// is merged into its topic at load time.

import { createQuestion } from '../engine/question';
import type { Question } from '../engine/question';
import { TRAINING_QUESTIONS } from './training';

export const PRACTICE_COURSES = [
  { id: 'data-structure', color: 'blue' },
  { id: 'advanced-data-structure', color: 'gold' },
  { id: 'algorithms', color: 'emerald' },
  { id: 'operating-systems', color: 'coral' },
  { id: 'information-theory-compression', color: 'violet' },
];

export const PRACTICE_TOPICS = [
  { id: 'arrays', course: 'data-structure', icon: 'array', labelKey: 'catalog:topic.arrays.title', descriptionKey: 'catalog:topic.arrays.description', questionCount: 202 },
  { id: 'stacks', course: 'data-structure', icon: 'stack', labelKey: 'catalog:topic.stacks.title', descriptionKey: 'catalog:topic.stacks.description', questionCount: 215 },
  { id: 'queues', course: 'data-structure', icon: 'queue', labelKey: 'catalog:topic.queues.title', descriptionKey: 'catalog:topic.queues.description', questionCount: 209 },
  { id: 'linked-lists', course: 'data-structure', icon: 'linked', labelKey: 'catalog:topic.linked-lists.title', descriptionKey: 'catalog:topic.linked-lists.description', questionCount: 203 },
  { id: 'sorting', course: 'data-structure', icon: 'sorting', labelKey: 'catalog:topic.sorting.title', descriptionKey: 'catalog:topic.sorting.description', questionCount: 242 },
  { id: 'searching', course: 'data-structure', icon: 'search', labelKey: 'catalog:topic.searching.title', descriptionKey: 'catalog:topic.searching.description', questionCount: 236 },
  { id: 'graphs', course: 'data-structure', icon: 'graph', labelKey: 'catalog:topic.graphs.title', descriptionKey: 'catalog:topic.graphs.description', questionCount: 242 },
  { id: 'hashing', course: 'data-structure', icon: 'hash', labelKey: 'catalog:topic.hashing.title', descriptionKey: 'catalog:topic.hashing.description', questionCount: 202 },
  { id: 'bst', course: 'advanced-data-structure', icon: 'tree', labelKey: 'practice:hub.topics.bst', descriptionKey: 'practice:hub.topicDescriptions.bst', questionCount: 339 },
  { id: 'avl', course: 'advanced-data-structure', icon: 'tree', labelKey: 'practice:hub.topics.avl', descriptionKey: 'practice:hub.topicDescriptions.avl', questionCount: 272 },
  { id: 'red-black', course: 'advanced-data-structure', icon: 'tree', labelKey: 'practice:hub.topics.red-black', descriptionKey: 'practice:hub.topicDescriptions.red-black', questionCount: 226 },
  { id: 'b-tree', course: 'advanced-data-structure', icon: 'tree', labelKey: 'practice:hub.topics.b-tree', descriptionKey: 'practice:hub.topicDescriptions.b-tree', questionCount: 219 },
  { id: 'trie-suffix', course: 'advanced-data-structure', icon: 'string', labelKey: 'practice:hub.topics.trie-suffix', descriptionKey: 'practice:hub.topicDescriptions.trie-suffix', questionCount: 220 },
  { id: 'interval-tree', course: 'advanced-data-structure', icon: 'tree', labelKey: 'practice:hub.topics.interval-tree', descriptionKey: 'practice:hub.topicDescriptions.interval-tree', questionCount: 219 },
  { id: 'range-tree', course: 'advanced-data-structure', icon: 'tree', labelKey: 'practice:hub.topics.range-tree', descriptionKey: 'practice:hub.topicDescriptions.range-tree', questionCount: 207 },
  { id: 'kd-tree', course: 'advanced-data-structure', icon: 'tree', labelKey: 'practice:hub.topics.kd-tree', descriptionKey: 'practice:hub.topicDescriptions.kd-tree', questionCount: 203 },
  { id: 'disjoint-sets', course: 'advanced-data-structure', icon: 'grid', labelKey: 'practice:hub.topics.disjoint-sets', descriptionKey: 'practice:hub.topicDescriptions.disjoint-sets', questionCount: 207 },
  { id: 'bloom-filter', course: 'advanced-data-structure', icon: 'hash', labelKey: 'practice:hub.topics.bloom-filter', descriptionKey: 'practice:hub.topicDescriptions.bloom-filter', questionCount: 233 },
  { id: 'dynamic-programming', course: 'algorithms', icon: 'grid', labelKey: 'catalog:topic.dynamic-programming.title', descriptionKey: 'catalog:topic.dynamic-programming.description', questionCount: 207 },
  { id: 'greedy', course: 'algorithms', icon: 'zap', labelKey: 'catalog:topic.greedy.title', descriptionKey: 'catalog:topic.greedy.description', questionCount: 217 },
  { id: 'cpu-scheduling', course: 'operating-systems', icon: 'cpu', labelKey: 'catalog:topic.cpu-scheduling.title', descriptionKey: 'catalog:topic.cpu-scheduling.description', questionCount: 222 },
  { id: 'compression', course: 'information-theory-compression', icon: 'archive', labelKey: 'practice:hub.topics.compression', descriptionKey: 'practice:hub.topicDescriptions.compression', questionCount: 218 },
];

/**
 * Session that draws from every topic. It is not a course card: it stays out of
 * PRACTICE_TOPICS so course filters and per-topic scoring are untouched.
 */
export const MIXED_TOPIC = {
  id: 'mixed',
  course: 'all',
  icon: 'shuffle',
  labelKey: 'practice:hub.mixed.title',
  descriptionKey: 'practice:hub.mixed.description',
  questionCount: 4960,
};

const LOADERS = {
  arrays: () => import('./topics/dataStructures').then((module) => module.buildDataStructureTopic('arrays')),
  stacks: () => import('./topics/dataStructures').then((module) => module.buildDataStructureTopic('stacks')),
  queues: () => import('./topics/dataStructures').then((module) => module.buildDataStructureTopic('queues')),
  'linked-lists': () => import('./topics/dataStructures').then((module) => module.buildDataStructureTopic('linked-lists')),
  sorting: () => import('./topics/sortingSearching').then((module) => module.buildSortingQuestions()),
  searching: () => import('./topics/sortingSearching').then((module) => module.buildSearchingQuestions()),
  graphs: () => import('./topics/graphs').then((module) => module.buildGraphsQuestions()),
  hashing: () => import('./topics/hashing').then((module) => module.buildHashingQuestions()),
  bst: () => import('./topics/trees').then((module) => module.buildTreeTopic('bst')),
  avl: () => import('./topics/trees').then((module) => module.buildTreeTopic('avl')),
  'red-black': () => import('./topics/trees').then((module) => module.buildTreeTopic('red-black')),
  'b-tree': () => import('./topics/trees').then((module) => module.buildTreeTopic('b-tree')),
  'trie-suffix': () => import('./topics/strings').then((module) => module.buildStringQuestions()),
  'interval-tree': () => import('./topics/advancedStructures').then((module) => module.buildAdvancedStructureTopic('interval-tree')),
  'range-tree': () => import('./topics/advancedStructures').then((module) => module.buildAdvancedStructureTopic('range-tree')),
  'kd-tree': () => import('./topics/advancedStructures').then((module) => module.buildAdvancedStructureTopic('kd-tree')),
  'disjoint-sets': () => import('./topics/advancedStructures').then((module) => module.buildAdvancedStructureTopic('disjoint-sets')),
  'bloom-filter': () => import('./topics/advancedStructures').then((module) => module.buildAdvancedStructureTopic('bloom-filter')),
  'dynamic-programming': () => import('./topics/algorithms').then((module) => module.buildDynamicProgrammingQuestions()),
  greedy: () => import('./topics/algorithms').then((module) => module.buildGreedyQuestions()),
  'cpu-scheduling': () => import('./topics/scheduling').then((module) => module.buildSchedulingQuestions()),
  compression: () => import('./topics/compression').then((module) => module.buildCompressionQuestions()),
  mixed: async () => {
    const banks = await Promise.all(PRACTICE_TOPICS.map((topic) => loadPracticeTopic(topic.id)));
    const seen = new Set();
    return banks.flat().filter((question) => {
      const key = `${question.topic}::${question.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  },
};

const cache = new Map<string, Question[]>();

const TRAINING_BY_TOPIC = TRAINING_QUESTIONS.reduce<Record<string, Question[]>>((groups, question) => {
  (groups[question.topic] ??= []).push(question);
  return groups;
}, {});

const normalizeText = (text: string) => text.replace(/\s+/g, ' ').trim().toLowerCase();

/** Merge migrated training questions into a topic, skipping ids or texts it already has. */
function withTraining(topicId: string, questions: Question[]): Question[] {
  const training = TRAINING_BY_TOPIC[topicId] ?? [];
  if (training.length === 0) return questions;
  const ids = new Set(questions.map((question) => question.id));
  const texts = new Set(questions.map((question) => normalizeText(question.question)));
  const merged = [...questions];
  for (const question of training) {
    const text = normalizeText(question.question);
    if (ids.has(question.id) || texts.has(text)) continue;
    ids.add(question.id);
    texts.add(text);
    merged.push(question);
  }
  return merged;
}

export function getPracticeTopic(topicId: string) {
  if (topicId === MIXED_TOPIC.id) return MIXED_TOPIC;
  return PRACTICE_TOPICS.find((topic) => topic.id === topicId) ?? null;
}

/** Load (and cache) one topic's normalized questions. Returns [] for unknown topic ids. */
export async function loadPracticeTopic(topicId: string): Promise<Question[]> {
  const cached = cache.get(topicId);
  if (cached) return cached;
  const loader = (LOADERS as unknown as Record<string, () => Promise<Array<Record<string, unknown>>>>)[topicId];
  if (!loader) return [];
  const generated = await loader();
  const questions = withTraining(
    topicId,
    generated.map((question) => createQuestion({
      ...question,
      questionMode: question.questionMode ?? question.type ?? 'general',
    })),
  );
  cache.set(topicId, questions);
  return questions;
}

export function shuffleQuestionSet<T>(questions: readonly T[], limit = Infinity): T[] {
  const copy = [...questions];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return Number.isFinite(limit) ? copy.slice(0, limit) : copy;
}

/**
 * Pick a session pool. A named difficulty is strict — an easy session never
 * falls back to medium or hard questions. When the level runs out of fresh
 * questions we reuse already answered ones rather than changing the level.
 */
export function buildSessionPool<T extends { difficulty: string }>(questions: T[], difficulty = 'mixed'): T[] {
  if (difficulty === 'mixed') return questions;
  return questions.filter((question) => question.difficulty === difficulty);
}

/**
 * Build one session: unseen questions first, then already answered questions
 * (oldest first) only if the requested length needs them. Difficulty stays
 * strict, so the session length is capped by the level's available pool.
 */
export function selectSessionQuestions<T extends { id: string; difficulty: string }>(questions: T[], options: { limit?: number; difficulty?: string; seenIds?: Iterable<string>; [key: string]: unknown } = {}): T[] {
  const { limit = Infinity, difficulty = 'mixed', seenIds = [] } = options;
  const pool = buildSessionPool(questions, difficulty);
  const seen = new Set(seenIds);
  const fresh = shuffleQuestionSet(pool.filter((question) => !seen.has(question.id)));
  const answered = shuffleQuestionSet(pool.filter((question) => seen.has(question.id)));
  const ordered = [...fresh, ...answered];
  return Number.isFinite(limit) ? ordered.slice(0, limit) : ordered;
}

/** Count how many questions each difficulty contributes to a bank. */
export function countByDifficulty(questions: readonly Question[]): Record<string, number> {
  return questions.reduce<Record<string, number>>((counts, question) => {
    counts[question.difficulty] = (counts[question.difficulty] || 0) + 1;
    return counts;
  }, { easy: 0, medium: 0, hard: 0 });
}
