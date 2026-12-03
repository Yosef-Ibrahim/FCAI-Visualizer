// @ts-check

/**
 * @template TContext
 * @typedef {Object} OperationHooks
 * @property {(context: TContext) => boolean | void} [validate] Rejects invalid operations.
 * @property {(context: TContext) => void} [before] Runs before the core action.
 * @property {(context: TContext) => void} execute Core operation body.
 * @property {(context: TContext) => void} [after] Runs after a successful action.
 * @property {(error: unknown, context: TContext) => void} [onError] Handles a thrown error.
 * @property {(context: TContext) => void} [finalize] Always runs, success or failure.
 */

/**
 * @template TContext
 * @typedef {Object} OperationResult
 * @property {boolean} ok Whether the operation executed successfully.
 * @property {boolean} [skipped] Whether validation rejected the operation.
 * @property {unknown} [error] Captured error when the operation failed.
 */

/**
 * Functional Template Method for data-structure operations.
 *
 * The order is fixed: `validate → before → execute → after → finalize`.
 * When `execute` throws, `onError` runs and `finalize` still runs. Item-specific
 * behaviour is injected as closures, so no classes are required.
 *
 * @template TContext
 * @param {OperationHooks<TContext>} hooks
 * @param {TContext} context
 * @returns {OperationResult}
 */
export function runOperationTemplate(hooks, context) {
  try {
    const isValid = hooks.validate ? hooks.validate(context) : true;
    if (isValid === false) {
      return { ok: false, skipped: true };
    }
    if (hooks.before) hooks.before(context);
    hooks.execute(context);
    if (hooks.after) hooks.after(context);
    return { ok: true };
  } catch (error) {
    if (hooks.onError) hooks.onError(error, context);
    return { ok: false, error };
  } finally {
    if (hooks.finalize) hooks.finalize(context);
  }
}

/**
 * Creates a reusable operation template with a fixed hook set. Useful when an
 * item always wraps operations with the same logging/cleanup behaviour.
 *
 * @template TContext
 * @param {OperationHooks<TContext>} hooks
 * @returns {(context: TContext) => OperationResult} Bound template runner.
 */
export function bindOperationTemplate(hooks) {
  return (context) => runOperationTemplate(hooks, context);
}
