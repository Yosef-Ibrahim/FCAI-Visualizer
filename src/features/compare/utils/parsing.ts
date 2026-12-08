// Input parsing and validation for Compare. Every failure carries an i18n key
// (plus params) instead of a translated sentence so the page can resolve it in
// the active locale when it renders.

export interface ParsedGraph {
  nodes: string[];
  edges: [string, string, number][];
  start: string;
}

export type CompareOperation = { op: 'insert'; value: number } | { op: 'delete' };

export function i18nError(key: string, params: Record<string, string | number> | null = null) {
  const error: Error & { i18nKey?: string; i18nParams?: Record<string, string | number> | null } = new Error(key);
  error.i18nKey = key;
  error.i18nParams = params;
  return error;
}

const GRAPH_ITEM = /^([A-Za-z0-9]+)\s*-\s*([A-Za-z0-9]+)(?:\s*:\s*(\d+(?:\.\d+)?))?$/;
const OPERATION_ITEM = /^(insert|push|enqueue|delete|pop|dequeue)\b\s*(.*)$/i;

/** Node names mentioned by a graph text that has not been validated yet. */
export function graphNodes(text: string): string[] {
  const nodes = new Set<string>();
  for (const item of text.split(/[,\n]+/).map((value) => value.trim()).filter(Boolean)) {
    const match = item.match(GRAPH_ITEM);
    if (match) {
      nodes.add(match[1]);
      nodes.add(match[2]);
    }
  }
  return [...nodes];
}

export function parseGraph(text: string, start: string): ParsedGraph {
  const items = text.split(/[,\n]+/).map((value) => value.trim()).filter(Boolean);
  if (!items.length) throw i18nError('errors.graphEmpty');
  const nodes = new Set<string>();
  const edges: [string, string, number][] = [];
  const seen = new Set<string>();
  for (const item of items) {
    const match = item.match(GRAPH_ITEM);
    if (!match) throw i18nError('errors.graphItem', { item });
    const [, from, to, rawWeight] = match;
    if (from === to) throw i18nError('errors.selfLoop', { edge: `${from}-${to}` });
    const weight = rawWeight === undefined ? 1 : Number(rawWeight);
    if (weight <= 0 || weight > 999) throw i18nError('errors.weightRange');
    const key = [from, to].sort().join('-');
    if (seen.has(key)) throw i18nError('errors.duplicateEdge', { edge: `${from}-${to}` });
    seen.add(key);
    nodes.add(from);
    nodes.add(to);
    edges.push([from, to, weight]);
  }
  if (nodes.size > 12) throw i18nError('errors.tooManyNodes');
  if (edges.length > 24) throw i18nError('errors.tooManyEdges');
  const nodeList = [...nodes];
  return {
    nodes: nodeList,
    edges,
    start: nodeList.includes(start) ? start : nodeList[0],
  };
}

export function graphSummary(graph: ParsedGraph): string {
  return `${graph.nodes.length} nodes · ${graph.edges.length} edges · start ${graph.start}`;
}

export function parseOperations(text: string): CompareOperation[] {
  const items = text.split(/[,\n;]+/).map((value) => value.trim()).filter(Boolean);
  if (!items.length) throw i18nError('errors.opEmpty');
  const operations: CompareOperation[] = [];
  for (const item of items) {
    const match = item.match(OPERATION_ITEM);
    if (!match) throw i18nError('errors.opItem', { item });
    const action = match[1].toLowerCase();
    const rawValue = match[2].trim();
    if (['insert', 'push', 'enqueue'].includes(action)) {
      if (!/^-?\d+$/.test(rawValue)) throw i18nError('errors.opValue', { item });
      const value = Number(rawValue);
      if (value < -999 || value > 999) throw i18nError('errors.opRange');
      operations.push({ op: 'insert', value });
    } else {
      if (rawValue) throw i18nError('errors.opNoValue', { item });
      operations.push({ op: 'delete' });
    }
  }
  if (operations.length > 24) throw i18nError('errors.tooManyOps');
  if (!operations.some((operation) => operation.op === 'insert')) {
    throw i18nError('errors.needsInsert');
  }
  return operations;
}

export function operationSummary(operations: Array<{ op: string; value?: number }>): string {
  return operations.map((operation) => (
    operation.value === undefined ? operation.op : `${operation.op} ${operation.value}`
  )).join(' → ');
}

export function randomDistinctValues(count: number): string {
  const values: number[] = [];
  while (values.length < count) {
    const value = Math.floor(Math.random() * 90) + 10;
    if (!values.includes(value)) values.push(value);
  }
  return values.join(', ');
}

/**
 * Parse a comma-separated array or insertion order.
 */
export function parseValues(
  text: string,
  { max, errorKey, maxValue = 99, valueKey }: { max: number; errorKey: string; maxValue?: number; valueKey?: string },
): number[] {
  const parts = text.split(',').map((value) => value.trim());
  if (parts.some((value) => !/^\d+$/.test(value)) || parts.length === 0 || parts.length > max) {
    throw i18nError(errorKey);
  }
  const values = parts.map(Number);
  if (valueKey && values.some((value) => value > maxValue)) throw i18nError(valueKey);
  return values;
}

export function parseTarget(target: string): number {
  if (!/^\d+$/.test(target.trim()) || Number(target) > 99) throw i18nError('errors.target');
  return Number(target);
}
