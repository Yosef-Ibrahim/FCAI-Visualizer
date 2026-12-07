// Shared spring tuning for the tree scenes. Playback speed scales the spring
// so slow playback moves gently and fast playback snaps without losing the
// motion cue; OS reduced-motion turns movement into an instant change.
const SPEED_SCALE: Readonly<Record<number, number>> = Object.freeze({ 0.5: 0.65, 1: 1, 2: 1.7 });

export function springFor(speed = 1) {
  const scale = SPEED_SCALE[speed] ?? 1;
  return {
    type: 'spring' as const,
    stiffness: 340 * scale,
    damping: 30 * Math.sqrt(scale),
    mass: 0.75,
  };
}

export function motionFor(speed: number, reduceMotion: boolean) {
  return reduceMotion ? { duration: 0 } : springFor(speed);
}

export const ENTER = Object.freeze({ opacity: 0, scale: 0.55 });
export const SETTLE = Object.freeze({ opacity: 1, scale: 1 });
export const LEAVE = Object.freeze({ opacity: 0, scale: 0.45 });
