import { createTwoPhase } from './twoPhase';

/**
 * Basic 2PL: locks are taken before use, but no new lock may be requested after
 * the transaction's first unlock. A late request is flagged and dropped.
 * Basic 2PL can deadlock, so wait-for detection is on.
 */
export const basic2pl = createTwoPhase({
  id: 'basic-2pl',
  label: 'Basic 2PL',
  variant: 'basic',
  hold: 'none',
  detectDeadlock: true,
});
