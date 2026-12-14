import { createStore } from 'zustand/vanilla';
import { deadlockCycle, plannedSteps, start, step, type Scenario, type Snapshot } from './engine/simulation';

interface PlaybackState {
  frames: Snapshot[];
  index: number;
  playing: boolean;
  speed: number;
  choose: (actor: number) => void;
  seek: (index: number) => void;
  tick: () => void;
  toggle: () => void;
  reset: () => void;
  setSpeed: (speed: number) => void;
}

export function createOsPlayback(scenario: Scenario) {
  const initial = start(scenario);
  const initialFrames = [initial, ...plannedSteps(scenario, initial)];

  return createStore<PlaybackState>()((set, get) => ({
    frames: initialFrames,
    index: 0,
    playing: false,
    speed: 1,
    choose(actor) {
      const { frames, index } = get();
      const current = frames[index];
      if (deadlockCycle(scenario, current).length) return;
      const next = step(scenario, current, actor);
      if (!next) return;
      set({ frames: [...frames.slice(0, index + 1), next, ...plannedSteps(scenario, next)], index: index + 1, playing: false });
    },
    seek(index) {
      set({ index: Math.max(0, Math.min(index, get().frames.length - 1)), playing: false });
    },
    tick() {
      const index = Math.min(get().index + 1, get().frames.length - 1);
      set({ index, playing: index < get().frames.length - 1 });
    },
    toggle() {
      const { frames, index, playing } = get();
      if (frames.length < 2) return;
      set({ index: index === frames.length - 1 ? 0 : index, playing: !playing });
    },
    reset() {
      set({ frames: initialFrames, index: 0, playing: false });
    },
    setSpeed(speed) {
      set({ speed });
    },
  }));
}
