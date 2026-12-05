import { describe, expect, it } from 'vitest';
import {
  ANSWER_CHECKS,
  checkAnswer,
  createQuestion,
  validateQuestion,
} from './question.js';

const base = {
  id: 'sort-001',
  topic: 'sorting',
  question: 'Which sort is stable?',
  options: ['A) Merge', 'B) Heap', 'C) Quick', 'D) Selection'],
  correctAnswer: 'A',
  explanation: 'Merge sort keeps equal keys in order.',
};

describe('createQuestion', () => {
  it('applies the historical defaults', () => {
    const question = createQuestion(base);
    expect(question.type).toBe('mcq');
    expect(question.difficulty).toBe('easy');
    expect(question.subTopic).toBe('sorting');
    expect(question.questionMode).toBe('general');
    expect(question.algorithm).toBeNull();
    expect(question.language).toBeNull();
    expect(question.source).toBe('bank');
  });

  it('keeps explicit values and the legacy subtopic field', () => {
    const question = createQuestion({
      ...base,
      type: 'mcq',
      difficulty: 'hard',
      subTopic: 'partitioning',
      questionMode: 'code',
      algorithm: 'quick',
      language: 'js',
      tags: ['partition'],
      source: 'training',
    });
    expect(question.difficulty).toBe('hard');
    expect(question.subTopic).toBe('partitioning');
    expect(question.questionMode).toBe('code');
    expect(question.algorithm).toBe('quick');
    expect(question.language).toBe('js');
    expect(question.tags).toEqual(['partition']);
    expect(question.source).toBe('training');

    expect(createQuestion({ ...base, subtopic: 'legacy' }).subTopic).toBe('legacy');
  });

  it('returns an immutable record', () => {
    const question = createQuestion({ ...base, tags: ['a'] });
    expect(Object.isFrozen(question)).toBe(true);
    expect(Object.isFrozen(question.options)).toBe(true);
    expect(Object.isFrozen(question.tags)).toBe(true);
  });
});

describe('validateQuestion', () => {
  it('accepts every created question', () => {
    expect(validateQuestion(createQuestion(base))).toEqual([]);
  });

  it('reports malformed records', () => {
    const issues = validateQuestion(createQuestion({
      ...base,
      difficulty: 'impossible',
      questionMode: 'essay',
      options: ['A) one', 'B) two', 'B) two', 'D) four'],
      correctAnswer: 'E',
      explanation: '',
    }));
    expect(issues.join(' | ')).toContain('unknown difficulty');
    expect(issues.join(' | ')).toContain('unknown question mode');
    expect(issues.join(' | ')).toContain('options are not distinct');
    expect(issues.join(' | ')).toContain('correctAnswer');
    expect(issues.join(' | ')).toContain('explanation');
  });

  it('rejects options whose letters are out of order', () => {
    const issues = validateQuestion(createQuestion({ ...base, options: ['B) one', 'A) two', 'C) three', 'D) four'] }));
    expect(issues).toContain('option 1 must start with "A) "');
  });
});

describe('answer checking', () => {
  it('dispatches through the type map', () => {
    const question = createQuestion(base);
    expect(ANSWER_CHECKS.mcq(question, 'A')).toBe(true);
    expect(checkAnswer(question, 'A')).toBe(true);
    expect(checkAnswer(question, 'B')).toBe(false);
  });

  it('refuses unknown question types', () => {
    const question = createQuestion({ ...base, type: /** @type {any} */ ('essay') });
    expect(checkAnswer(question, 'A')).toBe(false);
  });
});
