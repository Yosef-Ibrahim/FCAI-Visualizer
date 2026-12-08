// @ts-check

// ── Shortest-Remaining-Time-First ───────────────────────────────────────────
// Selection rule: the smallest remaining time wins, and a newly admitted
// process preempts the CPU as soon as it is strictly shorter.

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
  preempt: sameLine(10),
  run: sameLine(12),
  complete: sameLine(14),
  done: makeCodeLines(16, 15, 16, 16, 16),
};

function compareRemainingOrder(a: SimProcess, b: SimProcess): number {
  return a.remaining - b.remaining || compareArrivalOrder(a, b);
}

export const srtfStrategy: SchedulingStrategy = {
  id: 'srtf',
  summaryLabel: 'SRTF',
  LINES,
  defaultInput: cloneInput(SCHEDULING_PRESETS.srtf[0].input),
  createQueues: () => [[]],
  readyQueues: (ctx) => {
    ctx.queues[0].sort(compareRemainingOrder);
    return [
      { level: 0, label: 'Ready Queue', policy: 'SRTF', pids: ctx.queues[0].map((p) => p.pid) },
    ];
  },
  initStep: (ctx) => ({
    msg: `Initialized SRTF scheduler with ${ctx.simProcs.length} processes.`,
    msgKey: 'scheduling:steps.init',
    msgParams: { count: ctx.simProcs.length },
    codeLines: LINES.init,
  }),
  admit: (ctx, p) => {
    ctx.queues[0].push(p);
    ctx.queues[0].sort(compareRemainingOrder);
  },
  arriveStep: (ctx, p) => ({
    msg: `${p.pid} arrived at t=${p.arrival} (burst=${p.burst}) and entered the ready queue.`,
    msgKey: 'scheduling:steps.arrive',
    msgParams: { pid: p.pid, time: p.arrival, burst: p.burst },
    codeLines: LINES.arrive,
    runningPid: ctx.running ? ctx.running.pid : null,
  }),
  preempt: (ctx) => {
    if (!ctx.running) return null;
    const queue = ctx.queues[0];
    queue.sort(compareRemainingOrder);
    if (queue.length === 0) return null;
    const challenger = queue[0];
    const prev = ctx.running;
    if (!(challenger.remaining < prev.remaining)) return null;

    const reason = `shorter remaining time (${challenger.remaining} < ${prev.remaining})`;
    prev.state = 'ready';
    queue.push(prev);
    queue.sort(compareRemainingOrder);
    ctx.running = null;
    return {
      msg: `${challenger.pid} preempted ${prev.pid} at t=${ctx.time} (${reason}).`,
      msgKey: 'scheduling:steps.preempt',
      msgParams: { currentPid: prev.pid, incomingPid: challenger.pid, time: ctx.time, reason },
      codeLines: LINES.preempt,
      runningPid: null,
      highlightPid: challenger.pid,
      formulaHint: `Preempt: remaining(${challenger.pid})=${challenger.remaining} < remaining(${prev.pid})=${prev.remaining}`,
    };
  },
  selectLevel: (ctx) => (ctx.queues[0].length > 0 ? 0 : -1),
  take: (ctx, level) => {
    ctx.queues[level].sort(compareRemainingOrder);
    return ctx.queues[level].shift();
  },
  sliceLength: (ctx, p) => {
    const nextArrival = ctx.nextIdx < ctx.ordered.length ? ctx.ordered[ctx.nextIdx].arrival : Infinity;
    return Math.min(p.remaining, nextArrival - ctx.time);
  },
  recordRun: (ctx, p, _level, start, end) => {
    recordGanttSlice(ctx.gantt, p.pid, start, end, null, true);
  },
  dispatchStep: (ctx, p) => ({
    msg: `Dispatched ${p.pid} at t=${ctx.time} (remaining=${p.remaining}).`,
    msgKey: 'scheduling:steps.dispatch',
    msgParams: { pid: p.pid, time: ctx.time, remaining: p.remaining },
    codeLines: LINES.dispatch,
    formulaHint: `Shortest remaining = ${p.remaining} | Response(${p.pid}) = ${p.startTime} - ${p.arrival} = ${p.response}`,
  }),
  runStep: (_ctx, p, _level, start, end) => ({
    msg: `${p.pid} ran from t=${start} to t=${end} (remaining=${p.remaining}).`,
    msgKey: 'scheduling:steps.runSlice',
    msgParams: { pid: p.pid, start, end, remaining: p.remaining },
    codeLines: LINES.run,
  }),
  afterRun: (ctx, p) => {
    if (p.remaining === 0) ctx.completeRunning(p);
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

export function generateSrtfSteps(input?: RawSchedulingInput): SchedulingStep[] {
  return runSimulation(input, srtfStrategy);
}
