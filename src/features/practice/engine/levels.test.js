import { describe, expect, it } from 'vitest';
import {
  QUESTIONS_PER_LEVEL,
  QUESTIONS_PER_STAGE,
  buildLevelSet,
  getStageQuestions,
} from './levels.js';

describe('level sets', () => {
  it('uses two fixed five-question stages per complete ten-question level', () => {
    const pool = Array.from({ length: 29 }, (_, index) => ({ id: `q-${index}` }));
    const ladder = buildLevelSet('demo', { demo: pool });
    expect(ladder.levels).toHaveLength(2);
    expect(ladder.levels[0].stages.map((stage) => stage.questions.length)).toEqual([5, 5]);
    expect(ladder.levels[0].id).toBe('level-1');
    expect(ladder.levels[1].stages[1].id).toBe('level-2-stage-2');
    expect(ladder.playableQuestions).toBe(20);
    expect(ladder.withheldQuestions).toBe(9);
    expect(ladder.hasMoreContent).toBe(true);
    expect(getStageQuestions('demo', 2, 2, { demo: pool }).map((question) => question.id)).toEqual(
      ['q-15', 'q-16', 'q-17', 'q-18', 'q-19'],
    );
  });

  it('does not create partial levels or partial stages', () => {
    expect(buildLevelSet('small', { small: Array.from({ length: 9 }, (_, i) => i) }).levels).toHaveLength(0);
    expect(getStageQuestions('demo', 3, 1, { demo: Array(20).fill({}) })).toEqual([]);
    expect(getStageQuestions('demo', 1, 3, { demo: Array(20).fill({}) })).toEqual([]);
    expect(QUESTIONS_PER_LEVEL).toBe(10);
    expect(QUESTIONS_PER_STAGE).toBe(5);
  });

  it('handles missing pools and exactly complete ladders', () => {
    const empty = buildLevelSet('missing');
    expect(empty.levels).toEqual([]);
    expect(empty.hasMoreContent).toBe(true);

    const complete = buildLevelSet('full', { full: Array(20).fill({ id: 'q' }) });
    expect(complete.hasMoreContent).toBe(false);
    expect(complete.withheldQuestions).toBe(0);
  });
});
