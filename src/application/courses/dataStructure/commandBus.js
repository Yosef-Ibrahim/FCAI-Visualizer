// @ts-check

import { runOperationTemplate } from './operationTemplate.js';

/**
 * @typedef {Object} TraceStep
 * @property {number} line 0-based code line for the action.
 * @property {string} msg Narration for the action.
 * @property {() => void} [action] Optional side effect.
 */

/**
 * @typedef {Object} TraceCode
 * @property {string[]} js JavaScript snippet lines.
 * @property {string[]} python Python snippet lines.
 * @property {string[]} cpp C++ snippet lines.
 * @property {Record<string, number>} [lineOffsets] Optional per-language offsets.
 */

/**
 * @typedef {Object} TraceCommand
 * @property {string} label Human-readable command label.
 * @property {TraceCode} code Code snippet map used by the tracer.
 * @property {TraceStep[]} steps Ordered trace steps.
 */

/**
 * @typedef {Object} TraceCommandResult
 * @property {boolean} ok Whether the trace command ran.
 * @property {boolean} [skipped] Whether the command had no steps.
 * @property {unknown} [error] Captured execution error.
 */

/**
 * @typedef {(code: TraceCode, steps: TraceStep[]) => void} RunStepsFn
 */

/**
 * @typedef {Object} TraceCommandBus
 * @property {(runSteps: RunStepsFn) => (code: TraceCode, steps: TraceStep[], options?: { label?: string }) => TraceCommandResult} wrap Wraps a tracer with the command template.
 * @property {() => TraceCommand[]} history Returns executed commands in order.
 */

/**
 * Creates an immutable trace command from code and steps.
 *
 * @param {Object} input
 * @param {TraceCode} input.code
 * @param {TraceStep[]} input.steps
 * @param {string} [input.label]
 * @returns {TraceCommand}
 */
export function createTraceCommand({ code, steps, label = 'operation' }) {
  return Object.freeze({
    label,
    code,
    steps: Object.freeze([...steps]),
  });
}

/**
 * Creates a command bus that routes every traced data-structure operation
 * through the functional operation template. The legacy engine classes keep
 * their own state; the bus only owns invocation, validation, and history.
 *
 * @returns {TraceCommandBus}
 */
export function createCommandBus() {
  /** @type {TraceCommand[]} */
  const executed = [];

  return Object.freeze({
    wrap(runSteps) {
      return (code, steps, options = {}) => {
        const command = createTraceCommand({
          code,
          steps,
          label: options.label,
        });

        const result = runOperationTemplate(
          {
            validate: () => command.steps.length > 0,
            execute: () => runSteps(command.code, command.steps),
          },
          { command },
        );

        if (result.ok) executed.push(command);
        return result;
      };
    },

    history() {
      return [...executed];
    },
  });
}
