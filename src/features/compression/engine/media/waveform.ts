// @ts-check

// Deterministic waveform presets for the predictive-coding scenes. Samples stay
// inside the signed 8-bit range (-128..127) so the summary's "original bits"
// estimate (8 bits per sample) is truthful.

import { createRng } from './rng';
import { WAVEFORM_LIMITS } from '../limits';

export const WAVEFORM_PRESETS = Object.freeze(['sine', 'square', 'chirp', 'noisy']);

/**
 * @param {string} preset
 */
function assertPreset(preset: string) {
  if (!WAVEFORM_PRESETS.includes(preset)) {
    throw new RangeError(`Unknown waveform preset "${preset}".`);
  }
}

/**
 * @param {number} count
 */
function assertCount(count: number) {
  if (!Number.isInteger(count) || count < 1 || count > WAVEFORM_LIMITS.maxSamples) {
    throw new RangeError(`Waveform length must be between 1 and ${WAVEFORM_LIMITS.maxSamples} samples.`);
  }
}

/**
 * Generate a preset signal.
 *
 * @param {'sine'|'square'|'chirp'|'noisy'} [preset]
 * @param {number} [count]
 * @param {number} [seed]
 * @returns {number[]}
 */
export function makeTestWaveform(preset: 'sine'|'square'|'chirp'|'noisy' = 'sine', count: number = 64, seed: number = 2024) {
  assertPreset(preset);
  assertCount(count);
  const rng = createRng(seed);
  const peak = 127;
  const samples = [];
  for (let index = 0; index < count; index += 1) {
    const t = count === 1 ? 0 : index / (count - 1);
    let value;
    if (preset === 'sine') {
      value = peak * Math.sin(2 * Math.PI * 3 * t);
    } else if (preset === 'square') {
      value = Math.sin(2 * Math.PI * 2 * t) >= 0 ? peak * 0.72 : -peak * 0.72;
    } else if (preset === 'chirp') {
      value = peak * Math.sin(2 * Math.PI * (1 + 7 * t) * t);
    } else {
      value = peak * 0.7 * Math.sin(2 * Math.PI * 2.5 * t) + (rng() - 0.5) * peak * 0.5;
    }
    samples.push(Math.round(value * 100) / 100);
  }
  return samples;
}
