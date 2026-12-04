// @ts-check

// Pure projection from a scheduling Step into plain scene data. The 3D
// components only map this model to meshes; nothing here imports three.js, so
// the mapping is testable in Node and the 2D and 3D views read the same step.

import { getProcColorHex, getProcColorIndex } from './procColor.js';

/** World units per time unit along the timeline (X). */
export const TIME_SCALE = 1;

/** World height of one remaining-burst unit. */
export const HEIGHT_UNIT = 0.16;

/** Smallest visible block height. */
export const MIN_BLOCK_HEIGHT = 0.35;

/** Distance between queue lanes along Z. */
export const LANE_PITCH = 2.4;

/** Distance of the ready-queue lane in front of the nearest timeline lane. */
export const QUEUE_GAP = 2.6;

/** How far past the last slice the finished shelf sits. */
export const SHELF_GAP = 2.5;

/** Depth of every timeline block along Z. */
export const SLICE_DEPTH = 1.15;

/** Edge of a waiting cube in the ready lane. */
export const CUBE_SIZE = 0.7;

/** Neutral colour for idle slices. */
const IDLE_COLOR = '#5b6673';

/**
 * @typedef {Object} SceneLane
 * @property {number} level
 * @property {string} label
 * @property {string} policy
 * @property {number} z
 */

/**
 * @typedef {Object} SceneSlice
 * @property {string} id
 * @property {string} pid
 * @property {number} start
 * @property {number} end
 * @property {number} duration
 * @property {number} queueLevel
 * @property {number} lane
 * @property {number} x
 * @property {number} width
 * @property {number} z
 * @property {number} height
 * @property {string} color
 * @property {number} colorIndex
 * @property {boolean} idle
 */

/**
 * @typedef {Object} SceneModel
 * @property {number} time
 * @property {number} totalEnd
 * @property {number} laneCount
 * @property {SceneLane[]} lanes
 * @property {SceneSlice[]} slices
 * @property {Array<{pid: string, level: number, index: number, x: number, z: number, color: string, colorIndex: number, remaining: number}>} queue
 * @property {{pid: string, level: number, x: number, z: number, height: number, color: string, colorIndex: number, remaining: number}|null} running
 * @property {Array<{pid: string, index: number, x: number, y: number, z: number, color: string, colorIndex: number, turnaround: number|null, waiting: number|null}>} finished
 */

/** @param {number} index @param {number} count */
function laneZ(index, count) {
  return ((count - 1) / 2 - index) * LANE_PITCH;
}

/** @param {string} pid */
function isIdle(pid) {
  return !pid || String(pid).toUpperCase() === 'IDLE';
}

/**
 * Merges adjacent slices that belong to the same process and queue, so a tiny
 * Round Robin quantum does not produce hundreds of identical blocks.
 *
 * @param {Array<{pid: string, start: number, end: number, queueLevel?: number|null}>} gantt
 */
function mergeSlices(gantt) {
  /** @type {Array<{pid: string, start: number, end: number, queueLevel: number|null}>} */
  const merged = [];
  for (const seg of gantt) {
    if (!seg || typeof seg.start !== 'number' || typeof seg.end !== 'number') continue;
    if (seg.end <= seg.start) continue;
    const queueLevel = typeof seg.queueLevel === 'number' ? seg.queueLevel : null;
    const last = merged[merged.length - 1];
    if (last && last.pid === seg.pid && last.queueLevel === queueLevel && last.end === seg.start) {
      last.end = seg.end;
      continue;
    }
    merged.push({ pid: seg.pid, start: seg.start, end: seg.end, queueLevel });
  }
  return merged;
}

/**
 * Projects a scheduling step into the plain model the 3D scene renders.
 *
 * @param {any} step A Step (or a bare `sched` payload).
 * @param {string} [schedulerId] Secondary source for lane labels.
 * @returns {SceneModel}
 */
export function toSceneModel(step, schedulerId = 'fcfs') {
  const sched = step?.sched ?? step ?? {};
  const time = Number(sched.time) || 0;
  const readyQueues = Array.isArray(sched.readyQueues) ? sched.readyQueues : [];
  const processes = Array.isArray(sched.processes) ? sched.processes : [];

  /** @type {SceneLane[]} */
  const lanes = readyQueues.length > 0
    ? readyQueues.map((/** @type {any} */ q, /** @type {number} */ index) => ({
      level: typeof q.level === 'number' ? q.level : index,
      label: q.label || `Q${index}`,
      policy: q.policy || '',
      z: laneZ(index, readyQueues.length),
    }))
    : [{ level: 0, label: 'Ready Queue', policy: schedulerId === 'round-robin' ? 'RR' : '', z: 0 }];

  const laneZForLevel = (/** @type {number} */ level) => {
    const match = lanes.find((lane) => lane.level === level);
    return match ? match.z : laneZ(level, lanes.length);
  };

  const merged = mergeSlices(Array.isArray(sched.gantt) ? sched.gantt : []);

  /** @type {Record<string, number>} */
  const remainingNow = {};
  /** @type {Record<string, number>} */
  const burstByPid = {};
  /** @type {Record<string, Array<{start: number, end: number}>>} */
  const slicesByPid = {};
  for (const proc of processes) {
    remainingNow[proc.pid] = Number(proc.remaining) || 0;
    burstByPid[proc.pid] = Number(proc.burst) || 0;
  }
  for (const seg of merged) {
    if (isIdle(seg.pid)) continue;
    (slicesByPid[seg.pid] ??= []).push({ start: seg.start, end: seg.end });
  }

  /**
   * Remaining burst at the slice start: the original burst minus every slice
   * that already ran before it. This is what makes SJF/SRTF choices visible.
   * @param {string} pid
   * @param {number} start
   */
  const remainingAtStart = (pid, start) => {
    const before = (slicesByPid[pid] ?? [])
      .filter((other) => other.end <= start)
      .reduce((sum, other) => sum + (other.end - other.start), 0);
    return Math.max(0, (burstByPid[pid] ?? 0) - before);
  };

  /** @type {SceneSlice[]} */
  const slices = merged.map((seg, index) => {
    const idle = isIdle(seg.pid);
    const queueLevel = seg.queueLevel ?? 0;
    const duration = seg.end - seg.start;
    const remaining = idle ? 0 : remainingAtStart(seg.pid, seg.start);
    const height = idle
      ? MIN_BLOCK_HEIGHT
      : Math.max(MIN_BLOCK_HEIGHT, remaining * HEIGHT_UNIT);

    return {
      id: `${seg.pid}-${queueLevel}-${seg.start}-${seg.end}-${index}`,
      pid: seg.pid,
      start: seg.start,
      end: seg.end,
      duration,
      queueLevel,
      lane: queueLevel,
      x: seg.start * TIME_SCALE,
      width: Math.max(duration * TIME_SCALE, 0.08),
      z: idle ? laneZForLevel(0) : laneZForLevel(queueLevel),
      height,
      color: idle ? IDLE_COLOR : getProcColorHex(seg.pid),
      colorIndex: idle ? 0 : getProcColorIndex(seg.pid),
      idle,
    };
  });

  const procByPid = Object.fromEntries(processes.map((/** @type {any} */ proc) => [proc.pid, proc]));
  const frontZ = laneZForLevel(lanes[0]?.level ?? 0) + QUEUE_GAP;

  /** @type {SceneModel['queue']} */
  const queue = [];
  readyQueues.forEach((/** @type {any} */ q, /** @type {number} */ laneIndex) => {
    const level = typeof q.level === 'number' ? q.level : laneIndex;
    const pids = Array.isArray(q.pids) ? q.pids : [];
    pids.forEach((/** @type {string} */ pid) => {
      const position = queue.length;
      queue.push({
        pid,
        level,
        index: position,
        x: (time + 0.9 + position * 1.15) * TIME_SCALE,
        z: level === (lanes[0]?.level ?? 0) ? frontZ : laneZForLevel(level) + 1.1,
        color: getProcColorHex(pid),
        colorIndex: getProcColorIndex(pid),
        remaining: Number(procByPid[pid]?.remaining) || 0,
      });
    });
  });

  const runningPid = sched.runningPid ?? null;
  const running = runningPid
    ? {
      pid: runningPid,
      level: typeof sched.activeQueueLevel === 'number' ? sched.activeQueueLevel : 0,
      x: time * TIME_SCALE,
      z: laneZForLevel(typeof sched.activeQueueLevel === 'number' ? sched.activeQueueLevel : 0),
      height: Math.max(MIN_BLOCK_HEIGHT, (Number(procByPid[runningPid]?.remaining) || 0) * HEIGHT_UNIT),
      color: getProcColorHex(runningPid),
      colorIndex: getProcColorIndex(runningPid),
      remaining: Number(procByPid[runningPid]?.remaining) || 0,
    }
    : null;

  const totalEnd = slices.reduce((max, slice) => Math.max(max, slice.end), time);

  const finished = processes
    .filter((/** @type {any} */ proc) => proc.state === 'done')
    .map((/** @type {any} */ proc, /** @type {number} */ index) => ({
      pid: proc.pid,
      index,
      x: (totalEnd + SHELF_GAP) * TIME_SCALE,
      y: 0.45 + index * 0.85,
      z: 0,
      color: getProcColorHex(proc.pid),
      colorIndex: getProcColorIndex(proc.pid),
      turnaround: proc.turnaround ?? null,
      waiting: proc.waiting ?? null,
    }));

  return {
    time,
    totalEnd,
    laneCount: lanes.length,
    lanes,
    slices,
    queue,
    running,
    finished,
  };
}
