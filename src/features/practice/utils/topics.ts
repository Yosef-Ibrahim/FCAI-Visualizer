// @ts-check

import {
  Binary, Bookmark, Cpu, FileArchive, GitBranch, Grid3x3, Hash, Layers,
  ListOrdered, Network, Search, Shuffle, Target, TreePine, Type, Workflow, Zap,
} from 'lucide-react';
import { PRACTICE_TOPICS } from '../data/index';

export const TOPIC_ICONS = Object.freeze({
  array: Binary,
  stack: Layers,
  queue: Workflow,
  linked: GitBranch,
  sorting: ListOrdered,
  search: Search,
  graph: Network,
  hash: Hash,
  tree: TreePine,
  string: Type,
  grid: Grid3x3,
  zap: Zap,
  cpu: Cpu,
  archive: FileArchive,
  bookmark: Bookmark,
  shuffle: Shuffle,
  fallback: Target,
});

/** Synthetic topic used when the user practises only their saved questions. */
export const SAVED_TOPIC = Object.freeze({
  id: 'saved',
  course: 'advanced-data-structure',
  icon: 'bookmark',
  labelKey: 'hub.saved.title',
  descriptionKey: 'hub.saved.description',
  questionCount: 0,
});

export const DIFFICULTY_OPTIONS = Object.freeze(['mixed', 'easy', 'medium', 'hard']);
export const SESSION_LENGTHS = Object.freeze([10, 20, 50, 'all']);

export const COURSE_ORDER = Object.freeze([
  'data-structure',
  'advanced-data-structure',
  'algorithms',
  'operating-systems',
  'information-theory-compression',
]);

export const TOTAL_QUESTIONS = PRACTICE_TOPICS.reduce((sum, topic) => sum + topic.questionCount, 0);

/** Strip the "A) " prefix from a stored option. */
export function optionText(option: string): string {
  return option.slice(3);
}

/** @param {{ total?: number, correct?: number } | null | undefined} score */
export function accuracyOf(score: { total?: number; correct?: number } | null | undefined): number {
  if (!score?.total) return 0;
  return Math.round(((score.correct ?? 0) / score.total) * 100);
}

/** @param {any} progress */
export function statsOf(progress: { scores?: Record<string, { total?: number; correct?: number; xp?: number; bestStreak?: number }>; saved?: unknown[] } | null | undefined) {
  const allTopics = (Object.values(progress?.scores ?? {}) as Array<{ total?: number; correct?: number; bestStreak?: number; streak?: number; xp?: number }>);
  const totalQuestions = allTopics.reduce((sum, score) => sum + (score.total ?? 0), 0);
  const totalCorrect = allTopics.reduce((sum, score) => sum + (score.correct ?? 0), 0);
  return {
    totalQuestions,
    totalCorrect,
    accuracy: totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
    bestStreak: Math.max(0, ...allTopics.map((score) => score.bestStreak || score.streak || 0)),
    totalXp: allTopics.reduce((sum, score) => sum + (score.xp ?? 0), 0),
    topics: progress?.scores,
    savedCount: (progress?.saved ?? []).length,
  };
}
