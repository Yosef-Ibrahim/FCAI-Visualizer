// @ts-check

// Named size caps for the compression feature. The text limits are the ones
// the original engines already enforced; the media caps bound the new demos so
// the largest run stays interactive.

import { LZ77_LIMITS } from './lz77.js';
import { LOSSY_LIMITS } from './lossy.js';

export { LZ77_LIMITS, LOSSY_LIMITS };

export const TEXT_LIMITS = Object.freeze({
  maxTextLength: 256,
  maxEncodedLength: 100000,
  maxTokens: 256,
});

export const IMAGE_LIMITS = Object.freeze({
  /** Largest generated square image, in pixels. */
  maxSize: 64,
  blockSize: 8,
  /** 64 x 64 / (8 x 8). */
  maxBlocks: 64,
});

export const WAVEFORM_LIMITS = Object.freeze({
  maxSamples: 2048,
  /** LOSSY_LIMITS.maxSignalLength — engines never see more than this at once. */
  chunkSize: LOSSY_LIMITS.maxSignalLength,
});

export const FRAME_LIMITS = Object.freeze({
  maxFrames: 12,
  frameSize: 32,
});

/** Quality slider domain and the labelled presets offered by the rail. */
export const QUALITY_LIMITS = Object.freeze({
  minStep: 0.01,
  maxStep: 1024,
  presets: Object.freeze([1, 4, 8, 24]),
});
