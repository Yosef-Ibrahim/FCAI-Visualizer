import {
  MAX_SEGMENT_ELEMENTS,
  SEGMENT_VALUE_LIMIT,
} from '../engine/segmentTree';
import type {
  SegmentOperation,
  SegmentUpdateType,
} from '../engine/segmentTree';

export interface SegmentParseError {
  key: string;
  params?: Record<string, unknown>;
}

export type SegmentParsedArgs =
  | { query: { lo: number; hi: number } }
  | { point: { index: number; value: number } }
  | { range: { lo: number; hi: number; delta: number } };

function error(key: string, params?: Record<string, unknown>): { error: SegmentParseError } {
  return { error: { key, params } };
}

function tokensOf(text: string): string[] {
  return text.split(/[\s,;]+/u).map((token) => token.trim()).filter(Boolean);
}

function parseIntegerToken(token: string): { value: number } | { error: SegmentParseError } {
  const value = Number(token);
  if (!Number.isFinite(value)) return error('segmentTree:visualizer.notice.invalidNumber', { value: token });
  if (!Number.isInteger(value)) return error('segmentTree:visualizer.notice.invalidInteger', { value: token });
  if (Math.abs(value) > SEGMENT_VALUE_LIMIT) {
    return error('segmentTree:visualizer.notice.valueTooLarge', { value: token, max: SEGMENT_VALUE_LIMIT });
  }
  return { value };
}

export function parseArrayInput(text: string): { values: number[] } | { error: SegmentParseError } {
  const tokens = tokensOf(text);
  if (!tokens.length) return error('segmentTree:visualizer.notice.emptyInput');
  if (tokens.length > MAX_SEGMENT_ELEMENTS) {
    return error('segmentTree:visualizer.notice.tooManyValues', { count: MAX_SEGMENT_ELEMENTS });
  }
  const values: number[] = [];
  for (const token of tokens) {
    const parsed = parseIntegerToken(token);
    if ('error' in parsed) return parsed;
    values.push(parsed.value);
  }
  return { values };
}

export function parseArgsInput(
  operation: SegmentOperation,
  updateType: SegmentUpdateType,
  argsText: string,
  deltaText: string,
  count: number,
): SegmentParsedArgs | { error: SegmentParseError } | Record<string, never> {
  if (operation === 'build') return {};
  if (operation === 'update' && updateType === 'point') {
    const tokens = tokensOf(argsText);
    if (!tokens.length) return error('segmentTree:visualizer.notice.emptyArgs');
    if (tokens.length !== 2) {
      return error('segmentTree:visualizer.notice.argsFormat', { value: argsText.trim(), count: 2 });
    }
    const indexResult = parseIntegerToken(tokens[0]);
    if ('error' in indexResult) return indexResult;
    const valueResult = parseIntegerToken(tokens[1]);
    if ('error' in valueResult) return valueResult;
    const index = indexResult.value;
    if (index < 0 || index >= count) {
      return error('segmentTree:visualizer.notice.invalidIndex', { index, max: Math.max(0, count - 1) });
    }
    return { point: { index, value: valueResult.value } };
  }

  const tokens = tokensOf(argsText);
  if (!tokens.length) return error('segmentTree:visualizer.notice.emptyArgs');
  if (tokens.length !== 2) {
    return error('segmentTree:visualizer.notice.argsFormat', { value: argsText.trim(), count: 2 });
  }
  const loResult = parseIntegerToken(tokens[0]);
  if ('error' in loResult) return loResult;
  const hiResult = parseIntegerToken(tokens[1]);
  if ('error' in hiResult) return hiResult;
  const lo = loResult.value;
  const hi = hiResult.value;
  if (lo > hi) return error('segmentTree:visualizer.notice.invalidRange', { lo, hi });
  if (lo < 0 || hi >= count) {
    return error('segmentTree:visualizer.notice.outOfRange', { lo, hi, max: Math.max(0, count - 1) });
  }
  if (operation === 'query') return { query: { lo, hi } };

  const deltaTokens = tokensOf(deltaText);
  if (deltaTokens.length !== 1) {
    if (!deltaTokens.length) return error('segmentTree:visualizer.notice.deltaMissing');
    return error('segmentTree:visualizer.notice.deltaFormat', { value: deltaText.trim() });
  }
  const deltaResult = parseIntegerToken(deltaTokens[0]);
  if ('error' in deltaResult) return deltaResult;
  return { range: { lo, hi, delta: deltaResult.value } };
}
