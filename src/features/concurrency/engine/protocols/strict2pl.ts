import { createTwoPhase } from './twoPhase';

/**
 * Strict 2PL: every exclusive lock is held until commit or abort, which is what
 * makes the schedule strict (and therefore recoverable and cascadeless).
 * Shared locks may still be released early with `U`.
 */
export const strict2pl = createTwoPhase({
  id: 'strict-2pl',
  label: 'Strict 2PL',
  variant: 'strict',
  hold: 'exclusive',
  detectDeadlock: true,
});
