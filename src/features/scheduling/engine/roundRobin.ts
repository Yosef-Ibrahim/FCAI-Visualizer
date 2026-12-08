// @ts-check

// ── Round Robin ─────────────────────────────────────────────────────────────
// Selection rule: FIFO order, at most one quantum per turn; a process that
// still has work returns to the tail of the queue.

import {
  SCHEDULING_PRESETS,
  buildCompletionFormula,
  cloneInput,
  makeCodeLines,
  recordGanttSlice,
  runSimulation,
  sameLine,
} from './simulationCore';
import type { RawSchedulingInput, SchedulingStep, SchedulingStrategy } from './simulationCore';

const LINES = {
  init: sameLine(2),
  arrive: sameLine(4),
  idle: sameLine(6),
  dispatch: sameLine(9),
  run: sameLine(11),
  quantumExpire: sameLine(14),
  complete: sameLine(15),
  done: makeCodeLines(17, 16, 17, 17, 17),
};

export const roundRobinStrategy: SchedulingStrategy = {
  id: 'round-robin',
  summaryLabel: 'Round Robin',
  LINES,
  defaultInput: cloneInput(SCHEDULING_PRESETS['round-robin'][0].input),
  createQueues: () => [[]],
  readyQueues: (ctx) => [
    {
      level: 0,
      label: 'Ready Queue',
      policy: `RR (q=${ctx.input.quantum})`,
      pids: ctx.queues[0].map((p) => p.pid),
    },
  ],
  initStep: (ctx) => ({
    msg: `Initialized Round Robin scheduler (q=${ctx.input.quantum}) with ${ctx.simProcs.length} processes.`,
    msgKey: 'scheduling:steps.init',
    msgParams: { count: ctx.simProcs.length },
    codeLines: LINES.init,
  }),
  admit: (ctx, p) => {
    ctx.queues[0].push(p);
  },
  arriveStep: (_ctx, p) => ({
    msg: `${p.pid} arrived at t=${p.arrival} (burst=${p.burst}) and entered the ready queue.`,
    msgKey: 'scheduling:steps.arrive',
    msgParams: { pid: p.pid, time: p.arrival, burst: p.burst },
    codeLines: LINES.arrive,
  }),
  selectLevel: (ctx) => (ctx.queues[0].length > 0 ? 0 : -1),
  take: (ctx, level) => ctx.queues[level].shift(),
  sliceLength: (ctx, p) => Math.min(p.remaining, ctx.input.quantum),
  recordRun: (ctx, p, _level, start, end) => {
    recordGanttSlice(ctx.gantt, p.pid, start, end, null, false);
  },
  dispatchStep: (ctx, p) => {
    const slice = Math.min(p.remaining, ctx.input.quantum);
    return {
      msg: `Dispatched ${p.pid} at t=${ctx.time} with quantum q=${ctx.input.quantum} (remaining=${p.remaining}).`,
      msgKey: 'scheduling:steps.dispatchQuantum',
      msgParams: { pid: p.pid, time: ctx.time, quantum: ctx.input.quantum, remaining: p.remaining },
      codeLines: LINES.dispatch,
      formulaHint: `Slice = min(remaining=${p.remaining}, q=${ctx.input.quantum}) = ${slice}`,
    };
  },
  runStep: (_ctx, p, _level, start, end) => ({
    msg: `${p.pid} ran from t=${start} to t=${end} (remaining=${p.remaining}).`,
    msgKey: 'scheduling:steps.runSlice',
    msgParams: { pid: p.pid, start, end, remaining: p.remaining },
    codeLines: LINES.run,
  }),
  // Arrivals that happen exactly at the slice boundary must be queued before
  // the expired process returns to the tail.
  arrivalsAfterRun: true,
  afterRunArrivalArgs: (_ctx, p) => ({
    runningPid: p.remaining > 0 ? p.pid : null,
  }),
  afterRun: (ctx, p) => {
    if (p.remaining > 0) {
      p.state = 'ready';
      ctx.queues[0].push(p);
      ctx.running = null;
      ctx.push({
        msg: `${p.pid}'s time quantum expired at t=${ctx.time}; re-queued with remaining=${p.remaining}.`,
        msgKey: 'scheduling:steps.quantumExpire',
        msgParams: { pid: p.pid, time: ctx.time, remaining: p.remaining },
        codeLines: LINES.quantumExpire,
        phase: 'preempt',
        runningPid: null,
        highlightPid: p.pid,
        formulaHint: `Quantum expired: remaining(${p.pid}) = ${p.remaining} > 0 → tail of ready queue`,
      });
      return;
    }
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

export function generateRoundRobinSteps(input?: RawSchedulingInput): SchedulingStep[] {
  return runSimulation(input, roundRobinStrategy);
}
