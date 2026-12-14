import { createTwoPhase } from './twoPhase';

/**
 * Rigorous 2PL: no lock at all (shared or exclusive) is released before commit
 * or abort. The strongest of the four variants.
 */
export const rigorous2pl = createTwoPhase({
  id: 'rigorous-2pl',
  label: 'Rigorous 2PL',
  variant: 'rigorous',
  hold: 'all',
  detectDeadlock: true,
});
