import { describe, it, expect } from 'vitest';
import {
  LZ77_LIMITS,
  LOSSY_LIMITS,
  TEXT_LIMITS,
  IMAGE_LIMITS,
  WAVEFORM_LIMITS,
  QUALITY_LIMITS,
} from './limits.js';

describe('compression limits', () => {
  it('re-exports the engine limits unchanged', () => {
    expect(LZ77_LIMITS.maxInputLength).toBeGreaterThan(0);
    expect(LZ77_LIMITS.maxWindowSize).toBeGreaterThan(0);
    expect(LOSSY_LIMITS.maxSignalLength).toBe(128);
    expect(LOSSY_LIMITS.maxSampleMagnitude).toBe(1024);
    expect(LOSSY_LIMITS.dctSize).toBe(8);
  });

  it('caps text inputs', () => {
    expect(TEXT_LIMITS.maxTextLength).toBeGreaterThanOrEqual(256);
    expect(TEXT_LIMITS.maxEncodedLength).toBeGreaterThan(0);
    expect(TEXT_LIMITS.maxTokens).toBeGreaterThan(0);
  });

  it('caps an image at 64 × 64 = 64 blocks of 8 × 8', () => {
    expect(IMAGE_LIMITS.maxSize).toBe(64);
    expect(IMAGE_LIMITS.blockSize).toBe(8);
    expect(IMAGE_LIMITS.maxBlocks).toBe((IMAGE_LIMITS.maxSize / IMAGE_LIMITS.blockSize) ** 2);
  });

  it('caps a waveform at 2048 samples and 128-sample chunks', () => {
    expect(WAVEFORM_LIMITS.maxSamples).toBe(2048);
    expect(WAVEFORM_LIMITS.chunkSize).toBe(LOSSY_LIMITS.maxSignalLength);
    expect(WAVEFORM_LIMITS.maxSamples / WAVEFORM_LIMITS.chunkSize).toBe(16);
  });

  it('offers bounded quality presets', () => {
    expect(QUALITY_LIMITS.presets.length).toBeGreaterThan(1);
    QUALITY_LIMITS.presets.forEach((step) => {
      expect(step).toBeGreaterThanOrEqual(QUALITY_LIMITS.minStep);
      expect(step).toBeLessThanOrEqual(QUALITY_LIMITS.maxStep);
    });
  });

  it('freezes every exported table', () => {
    [TEXT_LIMITS, IMAGE_LIMITS, WAVEFORM_LIMITS, QUALITY_LIMITS].forEach((table) => {
      expect(Object.isFrozen(table)).toBe(true);
    });
  });
});
