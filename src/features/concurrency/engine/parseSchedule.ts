// Schedule parser: turns `r1(x); w2(Y), c2` into operations.
//
// The scanner is hand-written (not a regex split) so every failure can point at
// the exact character that broke the schedule — the UI shows that position.

import type { Op, OpKind } from './types';

export interface ParseFailure {
  message: string;
  /** Zero-based offset into the input where the problem starts. */
  position: number;
}

export type ParseResult = { ok: true; ops: Op[] } | { ok: false; error: ParseFailure };

const ITEM_OPS: Record<string, OpKind> = { r: 'r', w: 'w', s: 'S', x: 'X', u: 'U' };
const BARE_OPS: Record<string, OpKind> = { c: 'c', a: 'a' };

const isDigit = (ch: string): boolean => ch >= '0' && ch <= '9';
const isLetter = (ch: string): boolean => /^[A-Za-z]$/.test(ch);
const isItemChar = (ch: string): boolean => /^[A-Za-z0-9_]$/.test(ch);
const isSeparator = (ch: string): boolean => ch === ';' || ch === ',' || ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r';

function fail(message: string, position: number): ParseResult {
  return { ok: false, error: { message, position } };
}

/**
 * Parse a schedule such as `R1(X); W2(Y); C1` or `S1(X) X2(Y) U1(X)`.
 * Operation letters are case-insensitive; a bare `s1` is a start marker and
 * `S1(x)` (with parentheses) is a shared lock.
 */
export function parseSchedule(input: string): ParseResult {
  const text = input ?? '';
  const ops: Op[] = [];
  let index = 0;

  while (index < text.length) {
    while (index < text.length && isSeparator(text[index])) index += 1;
    if (index >= text.length) break;

    const start = index;
    const letter = text[index];
    if (!isLetter(letter)) {
      return fail(`Unexpected "${letter}". Operations start with r, w, S, X, U, c or a.`, index);
    }
    const lower = letter.toLowerCase();
    if (!(lower in ITEM_OPS) && !(lower in BARE_OPS) && lower !== 's') {
      return fail(`Unknown operation "${letter}". Use r, w, S, X, U, c or a.`, index);
    }
    index += 1;

    const numberStart = index;
    while (index < text.length && isDigit(text[index])) index += 1;
    if (numberStart === index) {
      return fail(`Expected a transaction number after "${letter}", for example "${lower}1".`, index);
    }
    const tx = Number(text.slice(numberStart, index));
    if (tx < 1) {
      return fail('Transaction numbers start at 1.', numberStart);
    }

    while (index < text.length && text[index] === ' ') index += 1;

    let item: string | undefined;
    if (text[index] === '(') {
      index += 1;
      while (index < text.length && text[index] === ' ') index += 1;
      const itemStart = index;
      while (index < text.length && isItemChar(text[index])) index += 1;
      if (itemStart === index) {
        return fail('Expected a data item name inside the parentheses, for example "x".', index);
      }
      item = text.slice(itemStart, index).toLowerCase();
      while (index < text.length && text[index] === ' ') index += 1;
      if (text[index] !== ')') {
        return fail(`Expected ")" after the data item "${item}".`, index);
      }
      index += 1;
    }

    let kind: OpKind;
    if (lower === 's') {
      kind = item ? 'S' : 'start';
    } else if (item && lower in ITEM_OPS) {
      kind = ITEM_OPS[lower];
    } else if (!item && lower in BARE_OPS) {
      kind = BARE_OPS[lower];
    } else if (item) {
      return fail(`"${letter}" does not take a data item.`, start);
    } else {
      return fail(`"${letter}${tx}" needs a data item, for example "${lower}${tx}(x)".`, start);
    }

    ops.push({
      tx,
      kind,
      item,
      pos: ops.length,
      raw: text.slice(start, index).replace(/\s+/g, ''),
    });
  }

  if (ops.length === 0) {
    return fail('The schedule is empty. Try "r1(x); w2(y); c1".', 0);
  }
  return { ok: true, ops };
}

/** Render operations back to the canonical one-line form. */
export function formatSchedule(ops: readonly Op[]): string {
  return ops
    .map((op) => {
      switch (op.kind) {
        case 'c':
        case 'a':
          return `${op.kind}${op.tx}`;
        case 'start':
          return `s${op.tx}`;
        default:
          return `${op.kind}${op.tx}(${op.item ?? ''})`;
      }
    })
    .join('; ');
}

/** Every data item mentioned by the schedule, in first-appearance order. */
export function scheduleItems(ops: readonly Op[]): string[] {
  const seen = new Set<string>();
  for (const op of ops) {
    if (op.item) seen.add(op.item);
  }
  return [...seen];
}

/** Items a transaction touches, in first-appearance order. */
export function transactionItems(ops: readonly Op[], tx: number): string[] {
  const seen = new Set<string>();
  for (const op of ops) {
    if (op.tx === tx && op.item) seen.add(op.item);
  }
  return [...seen];
}
