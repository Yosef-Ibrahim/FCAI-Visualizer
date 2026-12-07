// @ts-check

import { algoNames, codeSnippets, complexity, explanations } from '../../data/algorithmData';
import { getStructureSpec } from './engine/index';

/**
 * Maps the operations the Compare page sends onto engine commands.
 *
 * @param {string} structureId
 * @param {string} variant
 * @param {{ op: string, value?: unknown, index?: number, at?: string }} operation
 * @returns {{ command: string, params: Record<string, unknown> } | null}
 */
function commandFor(structureId: string, variant: string, operation: { op: string; value?: unknown; index?: number; at?: string }): { command: string; params: Record<string, unknown> } | null {
  if (structureId === 'array') {
    if (operation.op === 'insert') return { command: 'insert', params: { value: operation.value, index: operation.index } };
    if (operation.op === 'delete') return { command: 'remove', params: { index: operation.index } };
    if (operation.op === 'set') return { command: 'update', params: { value: operation.value, index: operation.index } };
    return null;
  }
  if (structureId === 'stack') {
    if (operation.op === 'push' || operation.op === 'insert') return { command: 'push', params: { value: operation.value } };
    if (operation.op === 'pop' || operation.op === 'delete') return { command: 'pop', params: {} };
    if (operation.op === 'peek') return { command: 'peek', params: {} };
    return null;
  }
  if (structureId === 'queue') {
    if (operation.op === 'enqueue' || operation.op === 'insert') return { command: 'enqueue', params: { value: operation.value } };
    if (operation.op === 'dequeue' || operation.op === 'delete') return { command: 'dequeue', params: {} };
    if (operation.op === 'peek') return { command: 'peek', params: {} };
    return null;
  }
  if (operation.op === 'insert') {
    if (variant === 'ordered') return { command: 'insertOrdered', params: { value: operation.value } };
    if (operation.at === 'head') return { command: 'insertHead', params: { value: operation.value } };
    if (operation.at === 'tail') return { command: 'insertTail', params: { value: operation.value } };
    return { command: 'insertAt', params: { value: operation.value, index: operation.index } };
  }
  if (operation.op === 'delete') return { command: 'deleteAt', params: { index: operation.index } };
  return null;
}

/**
 * Resolves the pre-existing `steps:ds.*` narration keys so the registry steps
 * stay translatable without loading the visualizer bundle here.
 *
 * @param {string} structureId
 * @param {string} variant
 * @param {string} command
 * @param {{ values: unknown[] }} state
 * @param {{ highlight?: number }} [step]
 * @returns {{ msgKey?: string, msgParams?: Record<string, string | number> }}
 */
function registryMessage(structureId: string, variant: string, command: string, state: { values: unknown[] }, step?: { highlight?: number }): { msgKey?: string; msgParams?: Record<string, string | number> } {
  const index = step?.highlight ?? -1;
  const value = index >= 0 ? String(state.values[index]) : '';

  if (structureId === 'array') {
    if (command === 'insert') return { msgKey: 'steps:ds.array.insert', msgParams: { v: value, idx: index } };
    if (command === 'remove') return { msgKey: 'steps:ds.array.delete', msgParams: { v: value, idx: index } };
    if (command === 'update') return { msgKey: 'steps:ds.array.set', msgParams: { idx: index, v: value } };
    return {};
  }
  if (structureId === 'stack') {
    if (command === 'push') return { msgKey: 'steps:ds.stack.push', msgParams: { v: value } };
    if (command === 'pop') return { msgKey: 'steps:ds.stack.pop', msgParams: { v: value } };
    if (command === 'peek') return { msgKey: 'steps:ds.stack.peek', msgParams: { v: value } };
    return {};
  }
  if (structureId === 'queue') {
    if (command === 'enqueue') return { msgKey: 'steps:ds.queue.enqueue', msgParams: { v: value } };
    if (command === 'dequeue') return { msgKey: 'steps:ds.queue.dequeue', msgParams: { v: value } };
    return {};
  }
  if (command === 'insertOrdered' && variant === 'ordered') {
    return { msgKey: 'steps:ds.oll.insert', msgParams: { v: value, idx: index } };
  }
  if (command.startsWith('insert')) {
    return { msgKey: 'steps:ds.ll.insert', msgParams: { v: value, idx: index } };
  }
  if (command.startsWith('delete')) {
    return { msgKey: 'steps:ds.ll.delete', msgParams: { v: value, idx: index } };
  }
  return {};
}

/**
 * Builds one plain-object registry algorithm backed by the functional engine.
 *
 * @param {string} rawId
 * @param {string} [variant]
 * @returns {{
 *   id: string, name: string, category: 'data-structures',
 *   complexity: Record<string, string>,
 *   codeSnippets: Record<string, string[]>,
 *   explanation: unknown,
 *   getDefaultInput: () => { op: string, value?: number, index?: number }[],
 *   generateSteps: (input: { op: string, value?: number, index?: number }[]) => Record<string, unknown>[],
 * }}
 */
export function createDataStructureAlgorithm(rawId: string, variant?: string) {
  const { spec, id, variant: activeVariant, algorithmId } = getStructureSpec(rawId, variant);
  const snippets = (codeSnippets as Record<string, Record<string, string[]>>)[algorithmId] ?? {};
  const resolvedVariant = activeVariant ?? 'singly';

  return {
    id: algorithmId,
    name: (algoNames as Record<string, string>)[algorithmId] ?? algorithmId,
    category: 'data-structures',
    complexity: (complexity as Record<string, unknown>)[algorithmId],
    codeSnippets: snippets,
    explanation: (explanations as Record<string, unknown>)[algorithmId] ?? null,

    getDefaultInput: () => [
      { op: 'insert', value: 42 },
      { op: 'insert', value: 15 },
      { op: 'insert', value: 73, index: 2 },
    ],

    generateSteps(input: Array<{ op: string; value?: unknown; index?: number; at?: string }>) {
      let current = spec.createState(activeVariant ?? undefined);
      const steps = [];

      for (const operation of input) {
        const mapped = commandFor(id, resolvedVariant, operation);
        if (!mapped) continue;
        const command = (spec.commands as Record<string, (s: unknown, p?: Record<string, unknown>) => { state: { values: (string | number)[]; [key: string]: unknown }; steps: Array<{ highlight?: number; [key: string]: unknown }>; error?: unknown }>)[mapped.command];
        if (!command) continue;
        const result = command(current, mapped.params);
        if (result.error) continue;

        const last = result.steps[result.steps.length - 1];
        const message = registryMessage(id, resolvedVariant, mapped.command, result.state, last);
        current = result.state;
        steps.push({
          ds: id,
          data: {
            values: [...result.state.values],
            type: activeVariant ?? undefined,
            highlighted: last?.highlight ?? -1,
            operation: mapped.command,
          },
          msg: last?.msg || 'Operation complete',
          msgKey: message.msgKey,
          msgParams: message.msgParams,
          codeLine: last?.line ?? 0,
          codeLines: {},
        });
      }

      if (steps.length === 0) {
        steps.push({
          ds: id,
          data: { values: [], type: activeVariant ?? undefined, highlighted: -1 },
          msg: 'No operations applied',
          codeLine: 0,
          codeLines: {},
        });
      }

      return steps;
    },
  };
}

/** The seven registry entries previously supplied by the class hierarchy. */
export const dataStructureAlgorithms = Object.freeze([
  createDataStructureAlgorithm('array'),
  createDataStructureAlgorithm('stack'),
  createDataStructureAlgorithm('queue'),
  createDataStructureAlgorithm('linked-list', 'singly'),
  createDataStructureAlgorithm('linked-list', 'doubly'),
  createDataStructureAlgorithm('linked-list', 'circular'),
  createDataStructureAlgorithm('linked-list', 'ordered'),
]);
