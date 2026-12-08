export interface OperationHooks<TContext> {
  /** Rejects invalid operations. */
  validate?: (context: TContext) => boolean | void;
  /** Runs before the core action. */
  before?: (context: TContext) => void;
  /** Core operation body. */
  execute: (context: TContext) => void;
  /** Runs after a successful action. */
  after?: (context: TContext) => void;
  /** Handles a thrown error. */
  onError?: (error: unknown, context: TContext) => void;
  /** Always runs, success or failure. */
  finalize?: (context: TContext) => void;
}

export interface OperationResult {
  /** Whether the operation executed successfully. */
  ok: boolean;
  /** Whether validation rejected the operation. */
  skipped?: boolean;
  /** Captured error when the operation failed. */
  error?: unknown;
}

/**
 * Functional Template Method for data-structure operations.
 *
 * The order is fixed: `validate → before → execute → after → finalize`.
 * When `execute` throws, `onError` runs and `finalize` still runs. Item-specific
 * behaviour is injected as closures, so no classes are required.
 */
export function runOperationTemplate<TContext>(
  hooks: OperationHooks<TContext>,
  context: TContext,
): OperationResult {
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
 */
export function bindOperationTemplate<TContext>(
  hooks: OperationHooks<TContext>,
): (context: TContext) => OperationResult {
  return (context: TContext) => runOperationTemplate(hooks, context);
}
