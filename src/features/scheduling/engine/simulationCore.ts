// @ts-check

// ── Shared CPU scheduling simulation core ───────────────────────────────────
// Every scheduler in this folder is nothing but a selection rule: which ready
// process runs, when it may be preempted, how long a slice lasts and which
// queue it returns to. The event loop, snapshots, metrics and step emission
// live here exactly once.
//
// Step payloads keep the legacy `sched` shape so the Gantt, ready-queue and
// trace views (2D and 3D) read the same data.

import { Step } from '../../../domain/algorithms/Step';

export const MIN_PROCESSES = 1;
export const MAX_PROCESSES = 8;
export const MIN_BURST = 1;
export const MAX_BURST = 100;
export const MIN_QUANTUM = 1;
export const MAX_QUANTUM = 30;

/** A scheduling algorithm id. @typedef {'fcfs'|'sjf'|'srtf'|'priority'|'round-robin'|'mlq'|'mlfq'} SchedulingAlgoId */

/**
 * @typedef {Object} SimProcess A process during the simulation.
 * @property {string} pid
 * @property {number} arrival
 * @property {number} burst
 * @property {number} priority
 * @property {number} queue
 * @property {number} remaining
 * @property {number|null} startTime
 * @property {number|null} finishTime
 * @property {number|null} turnaround
 * @property {number|null} waiting
 * @property {number|null} response
 * @property {string} state
 * @property {number} origIndex
 */

/**
 * @typedef {Object} GanttSlice
 * @property {string} pid
 * @property {number} start
 * @property {number} end
 * @property {number|null} queueLevel
 */

/**
 * @typedef {Object} ReadyQueueSnapshot
 * @property {number} level
 * @property {string} label
 * @property {string} policy
 * @property {string[]} pids
 */

/** @param {string} pid @param {number} arrival @param {number} burst @param {number} [priority] @param {number} [queue] */
function makeProc(pid, arrival, burst, priority = 1, queue = 0) {
  return { pid, arrival, burst, priority, queue };
}

export const SCHEDULING_PRESETS = {
  fcfs: [
    {
      id: 'fcfsSlide11',
      labelKey: 'presets.fcfsSlide11',
      input: {
        processes: [
          makeProc('P1', 0, 24),
          makeProc('P2', 0, 3),
          makeProc('P3', 0, 3),
        ],
      },
    },
    {
      id: 'fcfsConvoy',
      labelKey: 'presets.fcfsConvoy',
      input: {
        processes: [
          makeProc('P2', 0, 3),
          makeProc('P3', 0, 3),
          makeProc('P1', 0, 24),
        ],
      },
    },
    {
      id: 'fcfsIdle',
      labelKey: 'presets.fcfsIdle',
      input: {
        processes: [
          makeProc('P1', 0, 4),
          makeProc('P2', 6, 3),
          makeProc('P3', 7, 2),
        ],
      },
    },
  ],
  sjf: [
    {
      id: 'sjfSlide19',
      labelKey: 'presets.sjfSlide19',
      input: {
        processes: [
          makeProc('P1', 0, 7),
          makeProc('P2', 2, 4),
          makeProc('P3', 4, 1),
          makeProc('P4', 5, 4),
        ],
      },
    },
    {
      id: 'sjfSlide14',
      labelKey: 'presets.sjfSlide14',
      input: {
        processes: [
          makeProc('P1', 0, 6),
          makeProc('P2', 0, 8),
          makeProc('P3', 0, 7),
          makeProc('P4', 0, 3),
        ],
      },
    },
  ],
  srtf: [
    {
      id: 'srtfSlide20',
      labelKey: 'presets.srtfSlide20',
      input: {
        processes: [
          makeProc('P1', 0, 7),
          makeProc('P2', 2, 4),
          makeProc('P3', 4, 1),
          makeProc('P4', 5, 4),
        ],
      },
    },
    {
      id: 'srtfSlide21',
      labelKey: 'presets.srtfSlide21',
      input: {
        processes: [
          makeProc('P1', 0, 8),
          makeProc('P2', 1, 4),
          makeProc('P3', 2, 9),
          makeProc('P4', 3, 5),
        ],
      },
    },
  ],
  priority: [
    {
      id: 'prioSlide23',
      labelKey: 'presets.prioSlide23',
      input: {
        processes: [
          makeProc('P1', 0, 10, 3),
          makeProc('P2', 0, 1, 1),
          makeProc('P3', 0, 2, 4),
          makeProc('P4', 0, 1, 5),
          makeProc('P5', 0, 5, 2),
        ],
        preemptive: false,
      },
    },
    {
      id: 'prioPreemptive',
      labelKey: 'presets.prioPreemptive',
      input: {
        processes: [
          makeProc('P1', 0, 8, 3),
          makeProc('P2', 1, 4, 1),
          makeProc('P3', 2, 3, 2),
          makeProc('P4', 4, 2, 4),
        ],
        preemptive: true,
      },
    },
  ],
  'round-robin': [
    {
      id: 'rrSlide25',
      labelKey: 'presets.rrSlide25',
      input: {
        processes: [
          makeProc('P1', 0, 24),
          makeProc('P2', 0, 3),
          makeProc('P3', 0, 3),
        ],
        quantum: 4,
      },
    },
    {
      id: 'rrSlide26',
      labelKey: 'presets.rrSlide26',
      input: {
        processes: [
          makeProc('P1', 0, 53),
          makeProc('P2', 0, 17),
          makeProc('P3', 0, 68),
          makeProc('P4', 0, 24),
        ],
        quantum: 20,
      },
    },
    {
      id: 'rrSlide39',
      labelKey: 'presets.rrSlide39',
      input: {
        processes: [
          makeProc('P1', 0, 10),
          makeProc('P2', 0, 29),
          makeProc('P3', 0, 3),
          makeProc('P4', 0, 7),
          makeProc('P5', 0, 12),
        ],
        quantum: 10,
      },
    },
  ],
  mlq: [
    {
      id: 'mlqDefault',
      labelKey: 'presets.mlqDefault',
      input: {
        processes: [
          makeProc('P1', 0, 8, 1, 0),
          makeProc('P2', 1, 6, 1, 1),
          makeProc('P3', 2, 5, 1, 0),
          makeProc('P4', 3, 4, 1, 1),
          makeProc('P5', 6, 3, 1, 0),
        ],
        quantum: 4,
      },
    },
  ],
  mlfq: [
    {
      id: 'mlfqSlide32',
      labelKey: 'presets.mlfqSlide32',
      input: {
        processes: [
          makeProc('P1', 0, 26),
          makeProc('P2', 2, 6),
          makeProc('P3', 5, 12),
          makeProc('P4', 10, 4),
        ],
        mlfqQuanta: [8, 16],
      },
    },
  ],
};

/** @param {unknown} value @param {number} fallback @param {number} min @param {number} [max] */
function toClampedInt(value: unknown, fallback: number, min: number, max = Number.MAX_SAFE_INTEGER) {
  if (value === '' || value === null || value === undefined) return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  const rounded = Math.round(parsed);
  if (rounded < min) return min;
  if (max !== undefined && rounded > max) return max;
  return rounded;
}

/**
 * Clamps a raw scheduling workload into the ranges every engine expects.
 * @param {any} input
 * @returns {{ processes: Array<{pid: string, arrival: number, burst: number, priority: number, queue: number}>, quantum: number, preemptive: boolean, mlfqQuanta: [number, number] }}
 */
export function normalizeSchedulingInput(input) {
  const rawList = Array.isArray(input)
    ? input
    : Array.isArray(input?.processes)
      ? input.processes
      : [];

  const sliced = rawList.slice(0, MAX_PROCESSES);
  const usedPids = new Set();

  const processes = sliced.map((raw, idx) => {
    const basePid =
      typeof raw?.pid === 'string' && raw.pid.trim().length > 0
        ? raw.pid.trim()
        : `P${idx + 1}`;
    let pid = basePid;
    let suffix = 2;
    while (usedPids.has(pid)) {
      pid = `${basePid}_${suffix}`;
      suffix += 1;
    }
    usedPids.add(pid);

    return {
      pid,
      arrival: toClampedInt(raw?.arrival, 0, 0),
      burst: toClampedInt(raw?.burst, 1, MIN_BURST, MAX_BURST),
      priority: toClampedInt(raw?.priority, 1, 1),
      queue: toClampedInt(raw?.queue, 0, 0, 1),
    };
  });

  if (processes.length < MIN_PROCESSES) {
    processes.push(makeProc('P1', 0, 4, 1, 0));
  }

  const quantum = toClampedInt(input?.quantum, 4, MIN_QUANTUM, MAX_QUANTUM);
  const preemptive = Boolean(input?.preemptive);
  const rawQuanta = Array.isArray(input?.mlfqQuanta) ? input.mlfqQuanta : [];
  /** @type {[number, number]} */
  const mlfqQuanta = [
    toClampedInt(rawQuanta[0], 8, MIN_QUANTUM, MAX_QUANTUM),
    toClampedInt(rawQuanta[1], 16, MIN_QUANTUM, MAX_QUANTUM),
  ];

  return { processes, quantum, preemptive, mlfqQuanta };
}

/** Deep copy of a scheduling input (the only clone helper in the feature). @param {any} input */
export function cloneInput(input) {
  return {
    ...input,
    processes: (input.processes || []).map((/** @type {any} */ p) => ({ ...p })),
    ...(input.mlfqQuanta ? { mlfqQuanta: [...input.mlfqQuanta] } : {}),
  };
}

/** @param {Array<{pid: string, arrival: number, burst: number, priority: number, queue: number}>} normalizedProcesses @returns {SimProcess[]} */
export function createSimProcesses(normalizedProcesses) {
  return normalizedProcesses.map((p, origIndex) => ({
    pid: p.pid,
    arrival: p.arrival,
    burst: p.burst,
    priority: p.priority,
    queue: p.queue,
    remaining: p.burst,
    startTime: null,
    finishTime: null,
    turnaround: null,
    waiting: null,
    response: null,
    state: 'new',
    origIndex,
  }));
}

/** @param {SimProcess} a @param {SimProcess} b */
export function compareArrivalOrder(a, b) {
  return a.arrival - b.arrival || a.origIndex - b.origIndex;
}

/**
 * Records a Gantt slice, optionally merging it into an adjacent identical one.
 * @param {GanttSlice[]} gantt
 * @param {string} pid
 * @param {number} start
 * @param {number} end
 * @param {number|null} [queueLevel]
 * @param {boolean} [mergeAdjacent]
 */
export function recordGanttSlice(gantt, pid, start, end, queueLevel = null, mergeAdjacent = false) {
  if (end <= start) return;
  const last = gantt[gantt.length - 1];
  if (
    mergeAdjacent &&
    last &&
    last.pid === pid &&
    last.end === start &&
    (last.queueLevel ?? null) === (queueLevel ?? null)
  ) {
    last.end = end;
    return;
  }
  gantt.push({ pid, start, end, queueLevel: queueLevel ?? null });
}

/**
 * @param {SimProcess[]} simProcs
 * @param {number} time
 * @param {number} busyTime
 * @param {number} contextSwitches
 */
export function computeMetrics(simProcs, time, busyTime, contextSwitches) {
  const completed = simProcs.filter((p) => p.finishTime !== null);
  const started = simProcs.filter((p) => p.startTime !== null);

  const avgWaiting =
    completed.length > 0
      ? completed.reduce((sum, p) => sum + (p.waiting ?? 0), 0) / completed.length
      : 0;
  const avgTurnaround =
    completed.length > 0
      ? completed.reduce((sum, p) => sum + (p.turnaround ?? 0), 0) / completed.length
      : 0;
  const avgResponse =
    started.length > 0
      ? started.reduce((sum, p) => sum + (p.response ?? 0), 0) / started.length
      : 0;
  const cpuUtilization = time > 0 ? (busyTime / time) * 100 : 0;
  const throughput = time > 0 ? completed.length / time : 0;

  return {
    avgWaiting,
    avgTurnaround,
    avgResponse,
    cpuUtilization,
    throughput,
    contextSwitches,
    totalTime: time,
    busyTime,
  };
}

/** @param {SimProcess[]} simProcs */
export function snapshotProcesses(simProcs) {
  return simProcs.map((p) => ({
    pid: p.pid,
    arrival: p.arrival,
    burst: p.burst,
    priority: p.priority,
    queue: p.queue,
    remaining: p.remaining,
    startTime: p.startTime,
    finishTime: p.finishTime,
    turnaround: p.turnaround,
    waiting: p.waiting,
    response: p.response,
    state: p.state,
  }));
}

/** @param {Array<{level: number, label: string, policy: string, pids: string[]}>} readyQueues @returns {ReadyQueueSnapshot[]} */
export function snapshotReadyQueues(readyQueues) {
  return readyQueues.map((q) => ({
    level: q.level,
    label: q.label,
    policy: q.policy,
    pids: [...q.pids],
  }));
}

/** @param {GanttSlice[]} gantt */
export function snapshotGantt(gantt) {
  return gantt.map((seg) => ({
    pid: seg.pid,
    start: seg.start,
    end: seg.end,
    queueLevel: seg.queueLevel ?? null,
  }));
}

/** @param {SimProcess} p */
export function buildCompletionFormula(p) {
  return (
    `Turnaround(${p.pid}) = ${p.finishTime} - ${p.arrival} = ${p.turnaround} | ` +
    `Waiting(${p.pid}) = ${p.finishTime} - (${p.arrival} + ${p.burst}) = ${p.waiting} | ` +
    `Response(${p.pid}) = ${p.startTime} - ${p.arrival} = ${p.response}`
  );
}

/** @param {{avgWaiting: number, avgTurnaround: number, avgResponse: number, cpuUtilization: number}} metrics */
export function buildSummaryFormula(metrics) {
  return (
    `Avg Waiting = ${formatMetric(metrics.avgWaiting)} | ` +
    `Avg Turnaround = ${formatMetric(metrics.avgTurnaround)} | ` +
    `Avg Response = ${formatMetric(metrics.avgResponse)} | ` +
    `CPU Util = ${formatMetric(metrics.cpuUtilization)}%`
  );
}

/**
 * Single number formatter used by the engines and the UI.
 * @param {number} value
 */
export function formatMetric(value) {
  if (!Number.isFinite(value)) return '0';
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0$/, '');
}

/** @param {number} js @param {number} python @param {number} cpp @param {number} java @param {number} csharp */
export function makeCodeLines(js, python, cpp, java, csharp) {
  return { js, python, cpp, java, csharp };
}

/** @param {number} line */
export function sameLine(line) {
  return { js: line, python: line, cpp: line, java: line, csharp: line };
}

/** @param {number} min @param {number} max @param {() => number} [rng] */
function randInt(min, max, rng = Math.random) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

/**
 * Builds a random workload that every scheduler can consume.
 * @param {string} [algoId]
 * @param {number} [count]
 * @param {{ rng?: () => number, quantum?: number, preemptive?: boolean, mlfqQuanta?: [number, number] }} [options]
 */
export function generateRandomWorkload(algoId = 'fcfs', count = 4, options: Record<string, unknown> = {}) {
  const rng = (typeof options.rng === 'function' ? options.rng : Math.random) as () => number;
  const safeCount = Math.min(MAX_PROCESSES, Math.max(2, Math.floor(Number(count) || 4)));
  const isMlfq = algoId === 'mlfq';
  const isMlq = algoId === 'mlq';

  let arrival = 0;
  const processes = [];
  for (let i = 0; i < safeCount; i += 1) {
    if (i > 0) {
      arrival += randInt(0, 3, rng);
    }
    const burst = isMlfq
      ? (i === 0 ? randInt(16, 28, rng) : randInt(3, 18, rng))
      : randInt(2, 12, rng);
    const priority = randInt(1, Math.max(4, safeCount), rng);
    let queue = 0;
    if (isMlq) {
      if (i === 0) queue = 0;
      else if (i === 1) queue = 1;
      else queue = randInt(0, 1, rng);
    }
    processes.push(makeProc(`P${i + 1}`, arrival, burst, priority, queue));
  }

  return {
    processes,
    quantum: options.quantum ?? 4,
    preemptive: Boolean(options.preemptive),
    mlfqQuanta: options.mlfqQuanta ?? [8, 16],
  };
}

/**
 * Creates one immutable step.
 * @param {{
 *   msg?: string,
 *   msgKey: string,
 *   msgParams?: Record<string, unknown>,
 *   codeLines: Record<string, number>,
 *   time: number,
 *   phase: string,
 *   runningPid?: string|null,
 *   activeQueueLevel?: number|null,
 *   readyQueues?: Array<{level: number, label: string, policy: string, pids: string[]}>,
 *   gantt?: GanttSlice[],
 *   simProcs: SimProcess[],
 *   busyTime: number,
 *   contextSwitches: number,
 *   highlightPid?: string|null,
 *   formulaHint?: string,
 * }} spec
 */
export interface SchedStepSpec { msg?: string; msgKey?: string; msgParams?: Record<string, unknown>; codeLines?: Record<string, number>; time?: number; phase?: string; runningPid?: string | null; activeQueueLevel?: number | null; readyQueues?: unknown[]; gantt?: unknown[]; simProcs?: unknown; busyTime?: number; contextSwitches?: number; highlightPid?: string | null; formulaHint?: string; [key: string]: unknown }
export function createSchedStep({
  msg = '',
  msgKey,
  msgParams = {},
  codeLines,
  time,
  phase,
  runningPid = null,
  activeQueueLevel = null,
  readyQueues = [],
  gantt = [],
  simProcs,
  busyTime,
  contextSwitches,
  highlightPid = null,
  formulaHint = '',
}: SchedStepSpec) {
  const metrics = computeMetrics(simProcs, time, busyTime, contextSwitches);
  return new Step({
    msg,
    msgKey,
    msgParams,
    codeLine: codeLines.js,
    codeLines: { ...codeLines },
    sched: {
      time,
      phase,
      runningPid,
      activeQueueLevel,
      readyQueues: snapshotReadyQueues(readyQueues),
      gantt: snapshotGantt(gantt),
      processes: snapshotProcesses(simProcs),
      metrics,
      highlightPid,
      formulaHint,
    },
  });
}

/**
 * @typedef {Object} SimulationContext
 * @property {ReturnType<typeof normalizeSchedulingInput>} input
 * @property {SimProcess[]} simProcs
 * @property {SimProcess[]} ordered
 * @property {import('../../../domain/algorithms/Step').Step[]} steps
 * @property {GanttSlice[]} gantt
 * @property {number} time
 * @property {number} busyTime
 * @property {number} contextSwitches
 * @property {string|null} lastRunningPid
 * @property {number} nextIdx
 * @property {number} completed
 * @property {SimProcess|null} running
 * @property {number} runningLevel
 * @property {Array<SimProcess[]>} queues
 * @property {(spec: any) => void} push
 * @property {() => void} completeRunning
 */

/**
 * Runs a scheduler strategy over a workload and returns its trace.
 *
 * A strategy owns only its selection rule plus its code-line table; the loop,
 * idle handling, context counting, snapshots and metrics are shared.
 *
 * @param {any} rawInput
 * @param {any} strategy
 */
export function runSimulation(rawInput, strategy) {
  const input = normalizeSchedulingInput(rawInput ?? strategy.defaultInput);
  const simProcs = createSimProcesses(input.processes);
  const ordered = [...simProcs].sort(compareArrivalOrder);

  /** @type {SimulationContext} */
  const ctx = {
    input,
    simProcs,
    ordered,
    steps: [],
    gantt: [],
    time: 0,
    busyTime: 0,
    contextSwitches: 0,
    lastRunningPid: null,
    nextIdx: 0,
    completed: 0,
    running: null,
    runningLevel: 0,
    queues: strategy.createQueues(),
    push: (() => {}) as (spec: { msg?: string; msgKey?: string; msgParams?: Record<string, unknown>; codeLines?: Record<string, number>; phase?: string; [key: string]: unknown }) => void,
    completeRunning: (() => {}) as (p: { pid: string; arrival: number; burst: number; remaining: number; start: number | null; finishTime: number; completion: number | null; turnaround: number; waiting: number; response: number; state: string; [key: string]: unknown }) => void,
  };

  const readyQueues = () => strategy.readyQueues(ctx);
  ctx.push = (spec) => {
    ctx.steps.push(createSchedStep({
      ...spec,
      readyQueues: readyQueues(),
      gantt: ctx.gantt,
      simProcs,
      busyTime: ctx.busyTime,
      contextSwitches: ctx.contextSwitches,
      time: ctx.time,
    }));
  };

  /** @param {{ runningPid?: string|null, activeQueueLevel?: number|null }} [extra] */
  const enqueueArrivals = (extra = {}) => {
    while (ctx.nextIdx < ordered.length && ordered[ctx.nextIdx].arrival <= ctx.time) {
      const p = ordered[ctx.nextIdx++];
      p.state = 'ready';
      strategy.admit(ctx, p);
      ctx.push({
        ...strategy.arriveStep(ctx, p),
        phase: 'arrive',
        ...('runningPid' in extra ? { runningPid: extra.runningPid } : {}),
        ...('activeQueueLevel' in extra ? { activeQueueLevel: extra.activeQueueLevel } : {}),
        highlightPid: p.pid,
      });
    }
  };

  ctx.completeRunning = (p) => {
    p.finishTime = ctx.time;
    p.turnaround = p.finishTime - p.arrival;
    p.waiting = p.turnaround - p.burst;
    p.state = 'done';
    ctx.completed += 1;
    ctx.running = null;
    ctx.push({
      ...strategy.completeStep(ctx, p, ctx.runningLevel),
      phase: 'complete',
      highlightPid: p.pid,
    });
  };

  ctx.push({ ...strategy.initStep(ctx), phase: 'init' });

  while (ctx.completed < simProcs.length) {
    enqueueArrivals();

    const preemption = strategy.preempt?.(ctx);
    if (preemption) ctx.push({ ...preemption, phase: 'preempt' });

    if (!ctx.running) {
      const level = strategy.selectLevel(ctx);
      if (level === -1) {
        const nextTime = ordered[ctx.nextIdx].arrival;
        const idleStart = ctx.time;
        recordGanttSlice(ctx.gantt, 'IDLE', idleStart, nextTime, null, true);
        ctx.time = nextTime;
        ctx.push({
          ...strategy.idleStep(ctx, idleStart, nextTime),
          phase: 'idle',
        });
        continue;
      }

      const p = strategy.take(ctx, level);
      ctx.running = p;
      ctx.runningLevel = level;
      if (ctx.lastRunningPid !== null && ctx.lastRunningPid !== p.pid) {
        ctx.contextSwitches += 1;
      }
      ctx.lastRunningPid = p.pid;
      p.state = 'running';
      if (p.startTime === null) {
        p.startTime = ctx.time;
        p.response = ctx.time - p.arrival;
      }

      ctx.push({
        ...strategy.dispatchStep(ctx, p, level),
        phase: 'dispatch',
        runningPid: p.pid,
        highlightPid: p.pid,
      });
    }

    const p = ctx.running;
    const level = ctx.runningLevel;
    const slice = strategy.sliceLength(ctx, p, level);
    const start = ctx.time;
    const end = start + slice;

    strategy.recordRun(ctx, p, level, start, end);
    ctx.busyTime += slice;
    ctx.time = end;
    p.remaining -= slice;
    strategy.consumeAllowance?.(ctx, p, level, slice);

    ctx.push({
      ...strategy.runStep(ctx, p, level, start, end),
      phase: 'run',
      runningPid: p.pid,
      highlightPid: p.pid,
    });

    if (strategy.arrivalsAfterRun) {
      enqueueArrivals(strategy.afterRunArrivalArgs(ctx, p, level));
    }

    strategy.afterRun(ctx, p, level);
  }

  const doneStep = createSchedStep({
    msgKey: 'scheduling:steps.done',
    msgParams: {},
    codeLines: strategy.LINES.done,
    time: ctx.time,
    phase: 'done',
    readyQueues: readyQueues(),
    gantt: ctx.gantt,
    simProcs,
    busyTime: ctx.busyTime,
    contextSwitches: ctx.contextSwitches,
  });
  const doneSched = doneStep.sched as { metrics: Record<string, number>; formulaHint?: string };
  const m = doneSched.metrics;
  doneStep.msg = `${strategy.summaryLabel} complete: Avg Wait=${formatMetric(m.avgWaiting)}, Avg TAT=${formatMetric(m.avgTurnaround)}, Avg Response=${formatMetric(m.avgResponse)}, CPU Util=${formatMetric(m.cpuUtilization)}%.`;
  doneStep.msgParams = {
    avgWaiting: formatMetric(m.avgWaiting),
    avgTurnaround: formatMetric(m.avgTurnaround),
    avgResponse: formatMetric(m.avgResponse),
    cpuUtilization: formatMetric(m.cpuUtilization),
  };
  doneSched.formulaHint = buildSummaryFormula(m);
  ctx.steps.push(doneStep);

  return ctx.steps;
}
