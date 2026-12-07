// @ts-check

// Plain-object question model. The bank and the UI exchange frozen records;
// no class is instantiated anywhere. `createQuestion` normalizes both the
// authored practice bank and the migrated training bank into this one shape.

export const QUESTION_TYPES = Object.freeze(['mcq']);
export const QUESTION_MODES = Object.freeze(['general', 'code', 'complexity']);
export const DIFFICULTIES = Object.freeze(['easy', 'medium', 'hard']);
const LETTERS = Object.freeze(['A', 'B', 'C', 'D']);

/**
 * @typedef {object} Question
 * @property {string} id
 * @property {'mcq'} type
 * @property {'easy'|'medium'|'hard'} difficulty
 * @property {string} topic
 * @property {string} subTopic
 * @property {'general'|'code'|'complexity'} questionMode
 * @property {string} question
 * @property {readonly string[]} options
 * @property {string} correctAnswer
 * @property {string} explanation
 * @property {string|null} algorithm
 * @property {string|null} language
 * @property {readonly string[]} tags
 * @property {string} source
 */

/**
 * Build an immutable question with the historical defaults.
 *
 * @param {Partial<Question> & { subtopic?: string|null }} [raw]
 * @returns {Question}
 */
export interface Question {
  id: string;
  type: 'mcq';
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
  subTopic: string;
  questionMode: 'general' | 'code' | 'complexity';
  question: string;
  options: readonly string[];
  correctAnswer: string;
  explanation: string;
  algorithm: string | null;
  language: string | null;
  tags: readonly string[];
  source: string;
}

export function createQuestion(raw: Record<string, unknown> = {}): Question {
  const topic = String(raw.topic ?? '');
  const options = Array.isArray(raw.options) ? raw.options.map(String) : [];
  const tags = Array.isArray(raw.tags) ? raw.tags.map(String) : [];
  return Object.freeze({
    id: String(raw.id ?? ''),
    type: (raw.type ?? 'mcq') as 'mcq',
    difficulty: (raw.difficulty ?? 'easy') as 'easy' | 'medium' | 'hard',
    topic,
    subTopic: String(raw.subTopic ?? raw.subtopic ?? topic),
    questionMode: (raw.questionMode ?? 'general') as 'general' | 'code' | 'complexity',
    question: String(raw.question ?? ''),
    options: Object.freeze(options),
    correctAnswer: String(raw.correctAnswer ?? ''),
    explanation: String(raw.explanation ?? ''),
    algorithm: raw.algorithm ? String(raw.algorithm) : null,
    language: raw.language ? String(raw.language) : null,
    tags: Object.freeze(tags),
    source: String(raw.source ?? 'bank'),
  });
}

/**
 * Pure structural validation used by the bank test. Returns one message per
 * defect; an empty array means the question is well formed.
 *
 * @param {Partial<Question>} question
 * @returns {string[]}
 */
export function validateQuestion(question: Partial<Question>): string[] {
  const issues = [];
  if (!question || typeof question !== 'object') return ['question is not an object'];
  if (typeof question.id !== 'string' || question.id.length === 0) issues.push('id is empty');
  if (typeof question.topic !== 'string' || question.topic.length === 0) issues.push('topic is empty');
  if (!QUESTION_TYPES.includes(String(question.type ?? ''))) {
    issues.push(`unknown type "${question.type}"`);
  }
  if (!DIFFICULTIES.includes(String(question.difficulty ?? ''))) {
    issues.push(`unknown difficulty "${question.difficulty}"`);
  }
  if (!QUESTION_MODES.includes(String(question.questionMode ?? ''))) {
    issues.push(`unknown question mode "${question.questionMode}"`);
  }
  if (typeof question.subTopic !== 'string' || question.subTopic.length === 0) {
    issues.push('subTopic is empty');
  }
  if (typeof question.question !== 'string' || question.question.length === 0) {
    issues.push('question text is empty');
  }
  if (typeof question.explanation !== 'string' || question.explanation.length === 0) {
    issues.push('explanation is empty');
  }

  const options = Array.isArray(question.options) ? question.options : [];
  if (options.length !== 4) issues.push(`expected 4 options, found ${options.length}`);
  if (new Set(options).size !== options.length) issues.push('options are not distinct');
  options.forEach((option, index) => {
    const letter = LETTERS[index] ?? '?';
    if (!String(option).startsWith(`${letter}) `)) {
      issues.push(`option ${index + 1} must start with "${letter}) "`);
    }
  });

  const answer = String(question.correctAnswer ?? '');
  if (!LETTERS.includes(answer)) {
    issues.push(`correctAnswer "${answer}" is not A-D`);
  } else {
    const index = LETTERS.indexOf(answer);
    if (!options[index]) issues.push(`option ${answer} is missing`);
  }

  return issues;
}

/** @typedef {(question: Question, selected: unknown) => boolean} AnswerCheck */

/** Dispatch table so answer checking never branches on the question type. */
export const ANSWER_CHECKS = Object.freeze({
  /** @type {AnswerCheck} */
  mcq: (question: Question, selected: unknown): boolean => selected === question.correctAnswer,
});

/**
 * @param {Question} question
 * @param {unknown} selected
 * @returns {boolean}
 */
export function checkAnswer(question: Question, selected: unknown): boolean {
  const check = ANSWER_CHECKS[/** @type {'mcq'} */ (question.type)];
  return check ? check(question, selected) : false;
}
