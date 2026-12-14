import { describe, expect, it } from 'vitest';
import { formatSchedule, parseSchedule, scheduleItems, transactionItems } from './parseSchedule';

const opsOf = (text: string) => {
  const result = parseSchedule(text);
  if (!result.ok) throw new Error(`unexpected parse error: ${result.error.message}`);
  return result.ops;
};

describe('parseSchedule', () => {
  it('parses access operations separated by ; or ,', () => {
    const ops = opsOf('R1(X); W2(y), c1');
    expect(ops.map((op) => [op.kind, op.tx, op.item])).toEqual([
      ['r', 1, 'x'],
      ['w', 2, 'y'],
      ['c', 1, undefined],
    ]);
    expect(ops.map((op) => op.pos)).toEqual([0, 1, 2]);
  });

  it('is case-insensitive and normalises items to lower case', () => {
    const ops = opsOf('  w1( X ) ');
    expect(ops[0]).toMatchObject({ kind: 'w', tx: 1, item: 'x', raw: 'w1(X)' });
  });

  it('parses explicit lock operations', () => {
    const ops = opsOf('S1(x) X2(y) U1(x)');
    expect(ops.map((op) => op.kind)).toEqual(['S', 'X', 'U']);
  });

  it('treats a bare s as a start marker and S(x) as a shared lock', () => {
    const ops = opsOf('s1; S1(x)');
    expect(ops[0]).toMatchObject({ kind: 'start', item: undefined });
    expect(ops[1]).toMatchObject({ kind: 'S', item: 'x' });
  });

  it('rejects a commit that carries a data item, pointing at the operation', () => {
    const result = parseSchedule('r1(x); c1(y)');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.position).toBe(7);
    expect(result.error.message).toContain('does not take a data item');
  });

  it('rejects an unknown operation letter with its position', () => {
    const result = parseSchedule('r1(x); q2(y)');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.position).toBe(7);
    expect(result.error.message).toContain('Unknown operation');
  });

  it('rejects a missing transaction number', () => {
    const result = parseSchedule('w(x)');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.position).toBe(1);
    expect(result.error.message).toContain('transaction number');
  });

  it('rejects an access without a data item', () => {
    const result = parseSchedule('r1; c1');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.message).toContain('needs a data item');
  });

  it('rejects an unclosed parenthesis', () => {
    const result = parseSchedule('r1(x');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.message).toContain('Expected ")"');
  });

  it('rejects an empty schedule', () => {
    const result = parseSchedule('  ;  ');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.message).toContain('empty');
  });
});

describe('schedule helpers', () => {
  it('formats operations back to one line', () => {
    const text = 'r1(x); w2(Y); c2';
    expect(formatSchedule(opsOf(text))).toBe('r1(x); w2(y); c2');
  });

  it('lists items in first-appearance order', () => {
    expect(scheduleItems(opsOf('w1(y); r1(x); w2(y)'))).toEqual(['y', 'x']);
  });

  it('lists the items a transaction touches', () => {
    expect(transactionItems(opsOf('w1(y); r2(x); r1(z)'), 1)).toEqual(['y', 'z']);
  });
});
