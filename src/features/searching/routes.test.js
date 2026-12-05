import { describe, expect, it } from 'vitest';
import { SEARCHING_ROUTES } from './routes.js';

describe('SEARCHING_ROUTES', () => {
  it('preserves direct and course searching URLs', () => {
    expect(SEARCHING_ROUTES.map(({ path }) => path).sort()).toEqual([
      'searching',
      'searching/:algo',
      'courses/data-structure/searching',
      'courses/data-structure/searching/:algo',
    ].sort());
  });
});
