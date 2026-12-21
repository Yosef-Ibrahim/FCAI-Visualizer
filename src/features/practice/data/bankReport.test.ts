import { describe, expect, it } from 'vitest';
import { PRACTICE_TOPICS, loadPracticeTopic } from './index';
import { TRAINING_QUESTIONS } from './training';
import { validateQuestion } from '../engine/question';

// Report of the bank consolidation. Every retired source is listed with what
// happened to it; the tests below pin the merged bank so nothing can disappear
// again without updating this file.
const RETIRED_SOURCES = [
  {
    file: 'src/data/questionBank.js',
    outcome: 'migrated',
    detail:
      '116 items moved to training.js: the 109 the old flatten step kept plus the 7 texts its '
      + 'manual duplicate list dropped (restored with ids 101+). Sorting, searching and graphs '
      + 'keep their topic; the flat trees pool is routed to bst/avl/red-black/b-tree/trie-suffix.',
  },
  {
    file: 'src/data/dataStructureQuestionBank.js',
    outcome: 'deleted',
    detail:
      'Built on demand and imported only by its own test; no page, store or registry used it. '
      + 'It generated 3000 rows per structure (21000 total) with 15883 repeated question texts, '
      + 'and the data-structures topic generators already cover those structures.',
  },
];

const EXPECTED_COUNTS = {
  arrays: 202,
  stacks: 215,
  queues: 209,
  'linked-lists': 203,
  sorting: 242,
  searching: 236,
  graphs: 242,
  hashing: 202,
  bst: 339,
  avl: 272,
  'red-black': 226,
  'b-tree': 219,
  'trie-suffix': 220,
  'interval-tree': 219,
  'range-tree': 207,
  'kd-tree': 203,
  'disjoint-sets': 207,
  'bloom-filter': 233,
  'dynamic-programming': 207,
  greedy: 217,
  'cpu-scheduling': 222,
  compression: 218,
};

const TRAINING_COUNTS = {
  sorting: 30,
  searching: 28,
  graphs: 30,
  bst: 17,
  avl: 4,
  'red-black': 2,
  'b-tree': 3,
  'trie-suffix': 2,
};

const normalizeText = (text: string) => text.replace(/\s+/g, ' ').trim().toLowerCase();

describe('consolidated practice bank report', () => {
  it('documents every retired source', () => {
    expect(RETIRED_SOURCES.map((source) => source.outcome).sort()).toEqual(['deleted', 'migrated']);
  });

  it('keeps every training id once and well formed', () => {
    const ids = new Set();
    const counts: Record<string, number> = {};
    for (const question of TRAINING_QUESTIONS) {
      expect(ids.has(question.id)).toBe(false);
      ids.add(question.id);
      expect(validateQuestion(question)).toEqual([]);
      expect(question.source).toBe('training');
      counts[question.topic] = (counts[question.topic] ?? 0) + 1;
    }
    expect(TRAINING_QUESTIONS).toHaveLength(116);
    expect(counts).toEqual(TRAINING_COUNTS);
  });

  it('publishes the merged count for every topic', async () => {
    expect(PRACTICE_TOPICS).toHaveLength(Object.keys(EXPECTED_COUNTS).length);
    for (const topic of PRACTICE_TOPICS) {
      const questions = await loadPracticeTopic(topic.id);
      expect(questions).toHaveLength((EXPECTED_COUNTS as Record<string, number>)[topic.id]);
      expect(topic.questionCount).toBe(questions.length);
      expect(new Set(questions.map((question) => question.id)).size).toBe(questions.length);
    }
  });

  it('merges every training question into its topic', async () => {
    for (const topic of Object.keys(TRAINING_COUNTS)) {
      const questions = await loadPracticeTopic(topic);
      const texts = new Set(questions.map((question) => normalizeText(question.question)));
      for (const question of TRAINING_QUESTIONS.filter((item) => item.topic === topic)) {
        expect(texts.has(normalizeText(question.question))).toBe(true);
      }
    }
  });
});
