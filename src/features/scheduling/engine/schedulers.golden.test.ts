import { describe, expect, it } from 'vitest';
import golden from './__fixtures__/golden.json';
import { SCHEDULERS, isSchedulingAlgoId } from './index';
import type { RawSchedulingInput, SchedulingStep } from './index';

const FIELDS = [
  'msgKey',
  'msgParams',
  'phase',
  'time',
  'runningPid',
  'activeQueueLevel',
  'highlightPid',
  'gantt',
  'readyQueues',
  'metrics',
  'codeLines',
] as const;

type ProjectedStep = ReturnType<typeof project>;

interface GoldenCase {
  id: string;
  input: RawSchedulingInput;
  steps: ReadonlyArray<Record<string, unknown>>;
}

/**
 * Reduces a step to the fields the golden fixtures recorded, so the assertion
 * points at the first differing field and step instead of a huge diff.
 */
function project(step: SchedulingStep) {
  return {
    msgKey: step.msgKey,
    msgParams: step.msgParams,
    phase: step.sched.phase,
    time: step.sched.time,
    runningPid: step.sched.runningPid,
    activeQueueLevel: step.sched.activeQueueLevel,
    highlightPid: step.sched.highlightPid,
    gantt: step.sched.gantt,
    readyQueues: step.sched.readyQueues,
    metrics: step.sched.metrics,
    codeLines: step.codeLines,
  };
}

const GOLDEN_CASES: Record<string, ReadonlyArray<GoldenCase>> = golden;

describe('golden traces recorded from the legacy scheduler classes', () => {
  for (const [algoId, cases] of Object.entries(GOLDEN_CASES)) {
    if (!isSchedulingAlgoId(algoId)) continue;
    for (const testCase of cases) {
      it(`${algoId}/${testCase.id} matches step for step`, () => {
        const steps: ProjectedStep[] = SCHEDULERS[algoId].generateSteps(testCase.input).map(project);

        expect(steps).toHaveLength(testCase.steps.length);
        steps.forEach((step, index) => {
          for (const field of FIELDS) {
            expect(
              step[field],
              `${algoId}/${testCase.id} step ${index} (${step.phase}) field ${field}`,
            ).toEqual(testCase.steps[index][field]);
          }
        });
      });
    }
  }
});
