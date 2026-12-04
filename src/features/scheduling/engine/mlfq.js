// @ts-check

// ── Multilevel Feedback Queue ───────────────────────────────────────────────
// Selection rule: new processes start in Q0; every queue above Q2 hands the
// CPU over after its own quantum, and a process that exhausts that quantum is
// demoted one level. Q2 is FCFS.

import {
  SCHEDULING_PRESETS,
  buildCompletionFormula,
  cloneInput,
  makeCodeLines,
  recordGanttSlice,
  runSimulation,
  sameLine,
} from './simulationCore.js';

const LINES = {
  init: sameLine(2),
  arrive: sameLine(4),
  idle: sameLine(8),
  dispatch: sameLine(10),
  run: sameLine(13),
  complete: sameLine(16),
  demote: sameLine(17),
  preempt: sameLine(18),
  done: makeCodeLines(20, 19, 20, 20, 20),
};

/** @param {any} input @param {number} level */
function policyForLevel(input, level) {
  if (level === 0) return `RR (q=${input.mlfqQuanta[0]})`;
  if (level === 1) return `RR (q=${input.mlfqQuanta[1]})`;
  return 'FCFS';
}

/** @type {any} */
export const mlfqStrategy = {
  id: 'mlfq',
  summaryLabel: 'MLFQ',
  LINES,
  defaultInput: cloneInput(SCHEDULING_PRESETS.mlfq[0].input),
  createQueues: () => [[], [], []],
  readyQueues: (/** @type {any} */ ctx) => [
    {
      level: 0,
      label: 'Q0 (High)',
      policy: policyForLevel(ctx.input, 0),
      pids: ctx.queues[0].map((/** @type {any} */ p) => p.pid),
    },
    {
      level: 1,
      label: 'Q1 (Medium)',
      policy: policyForLevel(ctx.input, 1),
      pids: ctx.queues[1].map((/** @type {any} */ p) => p.pid),
    },
    {
      level: 2,
      label: 'Q2 (Low)',
      policy: policyForLevel(ctx.input, 2),
      pids: ctx.queues[2].map((/** @type {any} */ p) => p.pid),
    },
  ],
  initStep: (/** @type {any} */ ctx) => ({
    msg: `Initialized MLFQ scheduler (Q0 q=${ctx.input.mlfqQuanta[0]} → Q1 q=${ctx.input.mlfqQuanta[1]} → Q2 FCFS) with ${ctx.simProcs.length} processes.`,
    msgKey: 'scheduling:steps.init',
    msgParams: { count: ctx.simProcs.length },
    codeLines: LINES.init,
  }),
  admit: (/** @type {any} */ ctx, /** @type {any} */ p) => {
    p.queue = 0;
    p.sliceLeft = ctx.input.mlfqQuanta[0];
    ctx.queues[0].push(p);
  },
  arriveStep: (/** @type {any} */ ctx, /** @type {any} */ p) => ({
    msg: `${p.pid} arrived at t=${p.arrival} and entered Q0.`,
    msgKey: 'scheduling:steps.arriveQueue',
    msgParams: { pid: p.pid, time: p.arrival, queue: 'Q0' },
    codeLines: LINES.arrive,
  }),
  selectLevel: (/** @type {any} */ ctx) => ctx.queues.findIndex((/** @type {any[]} */ q) => q.length > 0),
  take: (/** @type {any} */ ctx, /** @type {number} */ level) => ctx.queues[level].shift(),
  sliceLength: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level) => {
    const quanta = [ctx.input.mlfqQuanta[0], ctx.input.mlfqQuanta[1], Number.POSITIVE_INFINITY];
    const allowance = Number.isFinite(p.sliceLeft) ? p.sliceLeft : quanta[level];
    const nextArrival = level > 0 && ctx.nextIdx < ctx.ordered.length
      ? ctx.ordered[ctx.nextIdx].arrival
      : Number.POSITIVE_INFINITY;
    return Math.min(p.remaining, allowance, nextArrival - ctx.time);
  },
  consumeAllowance: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level, /** @type {number} */ slice) => {
    if (Number.isFinite(p.sliceLeft)) p.sliceLeft -= slice;
  },
  recordRun: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level, /** @type {number} */ start, /** @type {number} */ end) => {
    recordGanttSlice(ctx.gantt, p.pid, start, end, level, false);
  },
  dispatchStep: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level) => {
    const policy = policyForLevel(ctx.input, level);
    return {
      msg: `Dispatched ${p.pid} from Q${level} (${policy}) at t=${ctx.time}.`,
      msgKey: 'scheduling:steps.dispatchQueue',
      msgParams: { pid: p.pid, time: ctx.time, queue: `Q${level}`, policy },
      codeLines: LINES.dispatch,
      activeQueueLevel: level,
      formulaHint: `Highest non-empty queue = Q${level} (${policy}) | Remaining(${p.pid}) = ${p.remaining}`,
    };
  },
  runStep: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level, /** @type {number} */ start, /** @type {number} */ end) => ({
    msg: `${p.pid} ran from t=${start} to t=${end} in Q${level} (remaining=${p.remaining}).`,
    msgKey: 'scheduling:steps.runSlice',
    msgParams: { pid: p.pid, start, end, remaining: p.remaining },
    codeLines: LINES.run,
    activeQueueLevel: level,
  }),
  arrivalsAfterRun: true,
  afterRunArrivalArgs: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level) => ({
    runningPid: p.remaining > 0 ? p.pid : null,
    activeQueueLevel: p.remaining > 0 ? level : null,
  }),
  afterRun: (/** @type {any} */ ctx, /** @type {any} */ p, /** @type {number} */ level) => {
    if (p.remaining === 0) {
      ctx.completeRunning(p);
      return;
    }

    const quanta = [ctx.input.mlfqQuanta[0], ctx.input.mlfqQuanta[1], Number.POSITIVE_INFINITY];
    ctx.running = null;
    p.state = 'ready';

    if (level < 2 && p.sliceLeft === 0) {
      const nextLevel = level + 1;
      p.queue = nextLevel;
      p.sliceLeft = quanta[nextLevel];
      ctx.queues[nextLevel].push(p);
      ctx.push({
        msg: `${p.pid} exhausted its Q${level} quantum at t=${ctx.time} and was demoted to Q${nextLevel} (remaining=${p.remaining}).`,
        msgKey: 'scheduling:steps.demote',
        msgParams: {
          pid: p.pid,
          fromQueue: `Q${level}`,
          toQueue: `Q${nextLevel}`,
          time: ctx.time,
          remaining: p.remaining,
        },
        codeLines: LINES.demote,
        phase: 'demote',
        runningPid: null,
        activeQueueLevel: null,
        highlightPid: p.pid,
        formulaHint: `Demotion: ${p.pid} used full Q${level} quantum (${quanta[level]}) → Q${nextLevel} (${policyForLevel(ctx.input, nextLevel)})`,
      });
      return;
    }

    ctx.queues[level].unshift(p);
    const incomingPid = ctx.queues[0][0] ? ctx.queues[0][0].pid : 'Q0';
    const reason = `higher-priority Q0 arrival while running in Q${level}`;
    ctx.push({
      msg: `${incomingPid} preempted ${p.pid} at t=${ctx.time} (${reason}).`,
      msgKey: 'scheduling:steps.preempt',
      msgParams: { currentPid: p.pid, incomingPid, time: ctx.time, reason },
      codeLines: LINES.preempt,
      phase: 'preempt',
      runningPid: null,
      activeQueueLevel: null,
      highlightPid: incomingPid,
      formulaHint: `Preempt: Q0 > Q${level} (${p.pid} keeps remaining slice in Q${level})`,
    });
  },
  completeStep: (/** @type {any} */ ctx, /** @type {any} */ p) => ({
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
  idleStep: (/** @type {any} */ ctx, /** @type {number} */ start, /** @type {number} */ end) => ({
    msg: `CPU idle from t=${start} to t=${end} waiting for next arrival.`,
    msgKey: 'scheduling:steps.idle',
    msgParams: { start, end },
    codeLines: LINES.idle,
  }),
};

/** @param {any} input */
export function generateMlfqSteps(input) {
  return runSimulation(input, mlfqStrategy);
}
