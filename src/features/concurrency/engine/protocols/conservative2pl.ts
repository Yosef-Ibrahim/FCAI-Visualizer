import { createTwoPhase } from './twoPhase';

/**
 * Conservative (static) 2PL: every lock the transaction needs is taken before
 * its first operation, in ascending item order. Acquiring in one global order
 * is what makes it deadlock-free, so no detection is needed.
 */
export const conservative2pl = createTwoPhase({
  id: 'conservative-2pl',
  label: 'Conservative 2PL',
  variant: 'conservative',
  hold: 'none',
  detectDeadlock: false,
  prelockAll: true,
});
