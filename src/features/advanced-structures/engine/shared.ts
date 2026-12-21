// Shared parsing and step envelope for the advanced-structures suite
// (range tree, kd tree, disjoint sets, bloom filter).

export interface CodeTrace {
  stepId: string;
  functionKey: string;
}

export interface BaseStep {
  msgKey: string;
  msgParams?: Record<string, string | number>;
  codeTrace: CodeTrace;
}

export type Point = [number, number];

/** [xLo, xHi, yLo, yHi] */
export type Rect = [number, number, number, number];

export const MAX_POINTS = 12;
export const MIN_POINTS = 2;

export interface ParseError {
  ok: false;
  errorKey: string;
}

export type ParseResult<T> = ({ ok: true } & T) | ParseError;

export function parsePoints(raw: string): ParseResult<{ points: Point[] }> {
  const parts = raw
    .split(/[;\n]+/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length < MIN_POINTS) return { ok: false, errorKey: 'errors.pointsCount' };
  if (parts.length > MAX_POINTS) return { ok: false, errorKey: 'errors.pointsMax' };
  const points: Point[] = [];
  const seen = new Set<string>();
  for (const part of parts) {
    const match = /^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/.exec(part);
    if (!match) return { ok: false, errorKey: 'errors.pointsFormat' };
    const x = Number(match[1]);
    const y = Number(match[2]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return { ok: false, errorKey: 'errors.pointsFormat' };
    const key = `${x},${y}`;
    if (seen.has(key)) return { ok: false, errorKey: 'errors.pointsDuplicate' };
    seen.add(key);
    points.push([x, y]);
  }
  return { ok: true, points };
}

export function parseRectangle(raw: string): ParseResult<{ rect: Rect }> {
  const match = /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/.exec(raw.trim());
  if (!match) return { ok: false, errorKey: 'errors.rectFormat' };
  const rect: Rect = [Number(match[1]), Number(match[2]), Number(match[3]), Number(match[4])];
  if (!rect.every(Number.isFinite)) return { ok: false, errorKey: 'errors.rectFormat' };
  if (rect[0] > rect[1] || rect[2] > rect[3]) return { ok: false, errorKey: 'errors.rectRange' };
  return { ok: true, rect };
}

export function pointInRect(point: Point, rect: Rect): boolean {
  return point[0] >= rect[0] && point[0] <= rect[1] && point[1] >= rect[2] && point[1] <= rect[3];
}

export function formatPoint(point: Point): string {
  return `(${point[0]}, ${point[1]})`;
}

export function formatRect(rect: Rect): string {
  return `[${rect[0]}, ${rect[1]}] × [${rect[2]}, ${rect[3]}]`;
}

export function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
}
