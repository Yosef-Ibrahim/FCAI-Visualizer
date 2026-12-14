import { describe, expect, it } from 'vitest';
import {
  LOST_UPDATE_SCHEDULE,
  SERIAL_SCHEDULE,
  lostUpdateRun,
} from './lostUpdate';

describe('lost update (golden 10)', () => {
  it('loses the second update when nothing is controlled', () => {
    const run = lostUpdateRun(LOST_UPDATE_SCHEDULE, null);
    expect(run.final).toEqual({ x: 79, y: 25 });
  });

  it('applies both updates when the transactions run one after the other', () => {
    expect(lostUpdateRun(SERIAL_SCHEDULE, null).final).toEqual({ x: 78, y: 30 });
  });

  it('keeps the serial outcome under basic 2PL', () => {
    const serial = lostUpdateRun(SERIAL_SCHEDULE, null).final;
    expect(lostUpdateRun(SERIAL_SCHEDULE, 'basic-2pl').final).toEqual(serial);
    expect(lostUpdateRun(SERIAL_SCHEDULE, 'strict-2pl').final).toEqual(serial);
  });

  it('attaches the running values to each snapshot', () => {
    const run = lostUpdateRun(SERIAL_SCHEDULE, 'strict-2pl');
    expect(run.snapshots[0].values).toEqual({ x: 80, y: 20 });
    expect(run.snapshots.at(-1)?.values).toEqual({ x: 78, y: 30 });
    expect(run.history.map((entry) => entry.label)).toEqual(['w1(x)', 'w1(y)', 'w2(x)', 'w2(y)']);
  });

  it('turns the uncontrolled interleaving into an abort instead of a silent overwrite', () => {
    // Both transactions hold S(x) and both want to upgrade: 2PL turns the lost
    // update into a deadlock, so one transaction is rolled back.
    const run = lostUpdateRun(LOST_UPDATE_SCHEDULE, 'basic-2pl');
    const last = run.snapshots.at(-1);
    expect(Boolean(last?.summary?.deadlock)).toBe(true);
    expect([last?.txState[1], last?.txState[2]]).toContain('aborted');
  });
});
