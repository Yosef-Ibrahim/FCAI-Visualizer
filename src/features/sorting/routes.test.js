import { describe, expect, it } from 'vitest';
import { SORTING_ROUTES } from './routes.js';

describe('SORTING_ROUTES', () => {
  it('preserves direct and course sorting URLs', () => {
    expect(SORTING_ROUTES.map(({ path }) => path).sort()).toEqual([
      'sorting',
      'sorting/:algo',
      'courses/data-structure/sorting',
      'courses/data-structure/sorting/:algo',
    ].sort());
  });
});
