// @ts-check

// Deterministic grayscale test images. Everything is produced from code with a
// fixed seed so screenshots, tests and the DCT demo agree on the pixels.

import { createRng } from './rng';
import { IMAGE_LIMITS } from '../limits';

export const IMAGE_PRESETS = Object.freeze(['gradient', 'checkerboard', 'circle', 'glyph']);

/**
 * @param {number} size
 */
function assertSize(size: number) {
  if (!Number.isInteger(size) || size < IMAGE_LIMITS.blockSize || size > IMAGE_LIMITS.maxSize
    || size % IMAGE_LIMITS.blockSize !== 0) {
    throw new RangeError(
      `Image size must be a multiple of ${IMAGE_LIMITS.blockSize} between ${IMAGE_LIMITS.blockSize} and ${IMAGE_LIMITS.maxSize}.`,
    );
  }
}

/**
 * @param {string} preset
 */
function assertPreset(preset: string) {
  if (!IMAGE_PRESETS.includes(preset)) {
    throw new RangeError(`Unknown image preset "${preset}".`);
  }
}

/**
 * @param {number} value
 * @returns {number}
 */
const clampByte = (value: number) => Math.max(0, Math.min(255, Math.round(value)));

/**
 * @param {Uint8Array} data
 * @param {number} width
 * @param {number} x0
 * @param {number} y0
 * @param {number} x1
 * @param {number} y1
 * @param {number} value
 */
function fillRect(data: Uint8Array | Uint8ClampedArray | number[], width: number, x0: number, y0: number, x1: number, y1: number, value: number) {
  for (let y = Math.max(0, y0); y < y1; y += 1) {
    for (let x = Math.max(0, x0); x < x1; x += 1) {
      data[y * width + x] = value;
    }
  }
}

/**
 * Generate one grayscale test image.
 *
 * @param {'gradient'|'checkerboard'|'circle'|'glyph'} [preset]
 * @param {{ size?: number, seed?: number }} [options]
 * @returns {{ width: number, height: number, data: Uint8Array, preset: string, seed: number }}
 */
export function makeTestImage(preset: 'gradient'|'checkerboard'|'circle'|'glyph' = 'gradient', { size = IMAGE_LIMITS.maxSize, seed = 1337 }: { size?: number; seed?: number } = {}) {
  assertPreset(preset);
  assertSize(size);
  const rng = createRng(seed);
  const data = new Uint8Array(size * size);
  const center = (size - 1) / 2;
  const radius = size * 0.31;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const nx = x / (size - 1);
      const ny = y / (size - 1);
      const noise = (rng() - 0.5) * 8;
      let value;
      if (preset === 'gradient') {
        value = 30 + 205 * (0.62 * nx + 0.38 * ny);
      } else if (preset === 'checkerboard') {
        const cell = Math.floor(x / IMAGE_LIMITS.blockSize) + Math.floor(y / IMAGE_LIMITS.blockSize);
        value = cell % 2 === 0 ? 205 : 45;
      } else if (preset === 'circle') {
        const distance = Math.hypot(x - center, y - center);
        const background = 35 + 120 * ny;
        value = distance <= radius ? 235 - 90 * (distance / Math.max(1, radius)) : background;
        if (Math.abs(distance - radius) < 0.75) value = 250;
      } else {
        value = 28 + 60 * nx + 40 * ny;
      }
      data[y * size + x] = clampByte(value + noise);
    }
  }

  if (preset === 'glyph') {
    // A text-like capital "F" painted with block-aligned strokes.
    const unit = size / 8;
    const ink = 232;
    fillRect(data, size, Math.round(unit * 2), Math.round(unit * 1), Math.round(unit * 3), Math.round(unit * 7), ink);
    fillRect(data, size, Math.round(unit * 2), Math.round(unit * 1), Math.round(unit * 6), Math.round(unit * 1.5), ink);
    fillRect(data, size, Math.round(unit * 2), Math.round(unit * 3.5), Math.round(unit * 5), Math.round(unit * 4), ink);
  }

  return { width: size, height: size, data, preset, seed };
}
