import { runOperationTemplate } from './operationTemplate';

export interface TraceStep {
  /** 0-based code line for the action. */
  line: number;
  /** Narration for the action. */
  msg: string;
  /** Optional side effect. */
  action?: () => void;
}

export interface TraceCode {
  /** JavaScript snippet lines. */
  js: string[];
  /** Python snippet lines. */
  python: string[];
  /** C++ snippet lines. */
  cpp: string[];
  /** Optional per-language offsets. */
  lineOffsets?: Record<string, number>;
}

export interface TraceCommand {
  /** Human-readable command label. */
  label: string;
  /** Code snippet map used by the tracer. */
  code: TraceCode;
  /** Ordered trace steps. */
  steps: readonly TraceStep[];
}

export interface TraceCommandResult {
  /** Whether the trace command ran. */
  ok: boolean;
  /** Whether the command had no steps. */
  skipped?: boolean;
  /** Captured execution error. */
  error?: unknown;
}

export type RunStepsFn = (code: TraceCode, steps: readonly TraceStep[]) => void;

export interface TraceCommandBus {
  /** Wraps a tracer with the command template. */
  wrap: (
    runSteps: RunStepsFn,
  ) => (code: TraceCode, steps: readonly TraceStep[], options?: { label?: string }) => TraceCommandResult;
  /** Returns executed commands in order. */
  history: () => TraceCommand[];
}

export interface CreateTraceCommandInput {
  code: TraceCode;
  steps: readonly TraceStep[];
  label?: string;
}

/**
 * Creates an immutable trace command from code and steps.
 */
export function createTraceCommand({
  code,
  steps,
  label = 'operation',
}: CreateTraceCommandInput): TraceCommand {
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
 */
export function createCommandBus(): TraceCommandBus {
  const executed: TraceCommand[] = [];

  return Object.freeze({
    wrap(runSteps: RunStepsFn) {
      return (code: TraceCode, steps: readonly TraceStep[], options: { label?: string } = {}): TraceCommandResult => {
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

    history(): TraceCommand[] {
      return [...executed];
    },
  });
}
