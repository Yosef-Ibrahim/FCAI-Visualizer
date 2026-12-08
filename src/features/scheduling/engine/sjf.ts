// @ts-check

// ── Shortest-Job-First ──────────────────────────────────────────────────────
// Selection rule: among admitted processes, the smallest burst (ties by arrival).

import {
  SCHEDULING_PRESETS,
  buildCompletionFormula,
  cloneInput,
  compareArrivalOrder,
  makeCodeLines,
  recordGanttSlice,
  runSimulation,
  sameLine,
} from './simulationCore';
import type { RawSchedulingInput, SchedulingStep, SchedulingStrategy, SimProcess } from './simulationCore';

const LINES = {
  init: sameLine(1),
  arrive: sameLine(3),
  idle: sameLine(6),
  dispatch: sameLine(9),
  run: sameLine(10),
  complete: sameLine(11),
  done: makeCodeLines(14, 13, 14, 14, 14),
};

function compareBurstOrder(a: SimProcess, b: SimProcess): number {
  return a.burst - b.burst || compareArrivalOrder(a, b);
}

export const sjfStrategy: SchedulingStrategy = {
  id: 'sjf',
  summaryLabel: 'SJF',
  LINES,
  defaultInput: cloneInput(SCHEDULING_PRESETS.sjf[0].input),
  createQueues: () => [[]],
  readyQueues: (ctx) => {
    ctx.queues[0].sort(compareBurstOrder);
    return [
      { level: 0, label: 'Ready Queue', policy: 'SJF', pids: ctx.queues[0].map((p) => p.pid) },
    ];
  },
  initStep: (ctx) => ({
    msg: `Initialized SJF scheduler with ${ctx.simProcs.length} processes.`,
    msgKey: 'scheduling:steps.init',
    msgParams: { count: ctx.simProcs.length },
    codeLines: LINES.init,
  }),
  admit: (ctx, p) => {
    ctx.queues[0].push(p);
    ctx.queues[0].sort(compareBurstOrder);
  },
  arriveStep: (_ctx, p) => ({
    msg: `${p.pid} arrived at t=${p.arrival} (burst=${p.burst}) and entered the ready queue.`,
    msgKey: 'scheduling:steps.arrive',
    msgParams: { pid: p.pid, time: p.arrival, burst: p.burst },
    codeLines: LINES.arrive,
  }),
  selectLevel: (ctx) => (ctx.queues[0].length > 0 ? 0 : -1),
  take: (ctx, level) => {
    ctx.queues[level].sort(compareBurstOrder);
    return ctx.queues[level].shift();
  },
  sliceLength: (_ctx, p) => p.remaining,
  recordRun: (ctx, p, _level, start, end) => {
    recordGanttSlice(ctx.gantt, p.pid, start, end, null, false);
  },
  dispatchStep: (ctx, p) => ({
    msg: `Dispatched shortest job ${p.pid} at t=${ctx.time} (remaining=${p.remaining}).`,
    msgKey: 'scheduling:steps.dispatch',
    msgParams: { pid: p.pid, time: ctx.time, remaining: p.remaining },
    codeLines: LINES.dispatch,
    formulaHint: `Shortest ready burst = ${p.burst} | Response(${p.pid}) = ${p.startTime} - ${p.arrival} = ${p.response}`,
  }),
  runStep: (_ctx, p, _level, start, end) => ({
    msg: `${p.pid} ran from t=${start} to t=${end} (remaining=${p.remaining}).`,
    msgKey: 'scheduling:steps.runSlice',
    msgParams: { pid: p.pid, start, end, remaining: p.remaining },
    codeLines: LINES.run,
  }),
  afterRun: (ctx, p) => {
    ctx.completeRunning(p);
  },
  completeStep: (_ctx, p) => ({
    msg: `${p.pid} completed at t=${p.finishTime} (TAT=${p.turnaround}, WT=${p.waiting}, RT=${p.response}).`,
    msgKey: 'scheduling:steps.complete',
    msgParams: {
      pid: p.pid,
      finish: p.finishTime,
      turnaround: p.turnaround,
      waiting: p.waiting,
      response: p.response,
    },
    codeLines: LINES.complete,
    formulaHint: buildCompletionFormula(p),
  }),
  idleStep: (_ctx, start, end) => ({
    msg: `CPU idle from t=${start} to t=${end} waiting for next arrival.`,
    msgKey: 'scheduling:steps.idle',
    msgParams: { start, end },
    codeLines: LINES.idle,
  }),
};

export function generateSjfSteps(input?: RawSchedulingInput): SchedulingStep[] {
  return runSimulation(input, sjfStrategy);
}
