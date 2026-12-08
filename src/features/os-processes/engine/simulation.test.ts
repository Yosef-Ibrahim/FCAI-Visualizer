import { describe, expect, it } from 'vitest';
import { createOsPlayback } from '../playbackStore';
import { canStep, deadlockCycle, plannedSteps, start, step, waitEdges } from './simulation';
import { scenariosByTopic } from './scenarios';

const scenarios = Object.values(scenariosByTopic).flat();

function scenario(id: string) {
  const match = scenarios.find((item) => item.id === id);
  if (!match) throw new Error(`Unknown test scenario ${id}`);
  return match;
}

function run(id: string) {
  const preset = scenario(id);
  const initial = start(preset);
  const frames = plannedSteps(preset, initial);
  return { preset, frames, last: frames.at(-1) ?? initial };
}

describe('process lifecycle', () => {
  it('saves live registers when a process gives up the CPU and restores them on dispatch', () => {
    const { frames, last } = run('lifecycle');
    const waiting = frames.find((frame) => frame.event?.op === 'io');
    const resumed = frames.find((frame) => frame.event?.op === 'dispatch' && frame.actors[0].savedPc === 1 && frame.cpu?.actor === 0);
    expect(waiting?.actors[0]).toMatchObject({ savedPc: 1, savedRegister: 1, state: 'waiting' });
    expect(waiting?.cpu).toBeNull();
    expect(resumed?.cpu).toEqual({ actor: 0, pc: 1, register: 1 });
    expect(frames.every((frame) => frame.actors.filter((actor) => actor.state === 'running').length === (frame.cpu ? 1 : 0))).toBe(true);
    expect(last.actors.map(({ state }) => state)).toEqual(['terminated', 'terminated']);
  });

  it('creates a child, lets it replace its program and releases the waiting parent on exit', () => {
    const { frames } = run('processTree');
    expect(frames[0].actors[1]).toMatchObject({ parent: 0, image: 'Shell' });
    expect(frames.some((frame) => frame.event?.op === 'join' && frame.event.result === 'blocked')).toBe(true);
    expect(frames.find((frame) => frame.event?.op === 'exec')?.actors[1].image).toBe('Editor');
    expect(frames.at(-1)?.actors[0].state).toBe('terminated');
  });
});

describe('IPC and synchronization', () => {
  it('blocks a receiver on an empty mailbox and a sender on a full one', () => {
    const { frames, last } = run('mailbox');
    expect(frames.filter((frame) => frame.event?.result === 'blocked').map((frame) => frame.event?.op)).toEqual(['receive', 'send']);
    expect(frames.filter((frame) => frame.event?.op === 'receive' && frame.event.result === 'applied').map((frame) => frame.event?.value)).toEqual(['A', 'B']);
    expect(last.buffer).toEqual([]);
  });

  it('allows a non-blocking receiver to continue when a mailbox is empty', () => {
    const { frames } = run('polling');
    expect(frames[0].event?.result).toBe('empty');
    expect(frames[0].actors[1].state).toBe('ready');
  });

  it('loses an update during a race and counts both with a mutex', () => {
    expect(run('race').last.counter).toBe(1);
    const { frames, last } = run('mutex');
    expect(last.counter).toBe(2);
    expect(frames.every((frame) => frame.resources.M.owners.length <= 1)).toBe(true);
    expect(frames.some((frame) => frame.event?.result === 'blocked')).toBe(true);
    expect(last.resources.M.owners).toEqual([]);
  });

  it('respects a two-permit semaphore and returns all permits at the end', () => {
    const { frames, last } = run('permits');
    expect(frames.every((frame) => frame.resources.S.permits >= 0 && frame.resources.S.permits <= 2)).toBe(true);
    expect(frames.find((frame) => frame.event?.actor === 2 && frame.event.result === 'blocked')?.resources.S.permits).toBe(0);
    expect(last.resources.S.permits).toBe(2);
  });
});

describe('waiting and circular waits', () => {
  it('finds the holds-and-waits cycle, and ordered acquisition reaches completion', () => {
    const { preset, last } = run('cycle');
    expect(waitEdges(preset, last)).toEqual([{ from: 0, to: 1, resource: 'B' }, { from: 1, to: 0, resource: 'A' }]);
    expect(deadlockCycle(preset, last)).toEqual([0, 1, 0]);
    expect(last.actors.every((_, index) => !canStep(preset, last, index))).toBe(true);
    const ordered = run('ordered');
    expect(ordered.frames.every((frame) => !deadlockCycle(ordered.preset, frame).length)).toBe(true);
    expect(ordered.last.actors.every((actor) => actor.state === 'terminated')).toBe(true);
  });

  it('distinguishes overtaking from a deadlock', () => {
    const { preset, frames } = run('starvation');
    const overtakes = frames.filter((frame) => frame.event?.actor === 0 && frame.event.op === 'lock' && frame.actors[1].waitingSince !== null);
    expect(overtakes).toHaveLength(2);
    expect(frames.every((frame) => !deadlockCycle(preset, frame).length)).toBe(true);
  });
});

describe('classical synchronization problems', () => {
  it('keeps the bounded buffer within capacity and consumes every item in order', () => {
    const { frames, last } = run('buffer');
    expect(frames.every((frame) => frame.buffer.length <= 2)).toBe(true);
    expect(frames.filter((frame) => frame.event?.op === 'take' && frame.event.result === 'applied').map((frame) => frame.event?.value)).toEqual(['A', 'B', 'C']);
    expect(last.resources.empty.permits).toBe(2);
    expect(last.resources.full.permits).toBe(0);
  });

  it('allows two readers to share access and a writer to access it alone', () => {
    const { frames } = run('readers');
    expect(frames.some((frame) => frame.resources.R.owners.length === 2)).toBe(true);
    expect(frames.every((frame) => !frame.resources.R.owners.includes(2) || frame.resources.R.owners.length === 1)).toBe(true);
  });

  it('finds the five-way fork cycle and completes when forks are acquired in order', () => {
    const ring = run('dining');
    expect(deadlockCycle(ring.preset, ring.last)).toEqual([0, 1, 2, 3, 4, 0]);
    const ordered = run('orderedDining');
    expect(deadlockCycle(ordered.preset, ordered.last)).toEqual([]);
    expect(ordered.last.actors.every(({ state }) => state === 'terminated')).toBe(true);
  });
});

describe('manual playback', () => {
  it('replays an alternate decision after rewind without mutating the previous snapshot', () => {
    const preset = scenario('race');
    const store = createOsPlayback(preset);
    const previous = store.getState().frames;
    store.getState().choose(0);
    store.getState().seek(1);
    store.getState().choose(0);
    expect(store.getState().frames[2].event?.op).toBe('change');
    expect(previous[2].event?.op).toBe('readCounter');
    expect(store.getState().frames[0]).toBe(previous[0]);
    store.getState().reset();
    expect(store.getState().frames).toBe(previous);
    expect(step(preset, start(preset), 99)).toBeNull();
  });
});
