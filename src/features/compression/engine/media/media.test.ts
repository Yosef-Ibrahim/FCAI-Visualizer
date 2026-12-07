import { describe, it, expect } from 'vitest';
import { makeTestImage, IMAGE_PRESETS } from './image';
import { makeTestWaveform, WAVEFORM_PRESETS } from './waveform';
import { IMAGE_LIMITS, WAVEFORM_LIMITS, LOSSY_LIMITS } from '../limits';

describe('seeded test media', () => {
  it('renders every image preset deterministically', () => {
    IMAGE_PRESETS.forEach((preset) => {
      const first = makeTestImage(preset as "circle" | "gradient" | "checkerboard" | "glyph", { size: 16, seed: 7 });
      const second = makeTestImage(preset as "circle" | "gradient" | "checkerboard" | "glyph", { size: 16, seed: 7 });
      expect(first.width).toBe(16);
      expect(first.height).toBe(16);
      expect(Array.from(first.data)).toEqual(Array.from(second.data));
    });
  });

  it('changes the image when the seed changes', () => {
    const first = makeTestImage('gradient', { size: 16, seed: 1 });
    const second = makeTestImage('gradient', { size: 16, seed: 2 });
    expect(Array.from(first.data)).not.toEqual(Array.from(second.data));
  });

  it('rejects image sizes outside the block-aligned cap', () => {
    expect(() => makeTestImage('gradient', { size: 7 })).toThrow();
    expect(() => makeTestImage('gradient', { size: IMAGE_LIMITS.maxSize + 8 })).toThrow();
  });

  it('keeps every generated pixel a byte', () => {
    const image = makeTestImage('glyph', { size: IMAGE_LIMITS.maxSize });
    expect(image.data.length).toBe(IMAGE_LIMITS.maxSize ** 2);
    image.data.forEach((pixel) => {
      expect(pixel).toBeGreaterThanOrEqual(0);
      expect(pixel).toBeLessThanOrEqual(255);
      expect(Number.isInteger(pixel)).toBe(true);
    });
  });

  it('builds deterministic waveforms within the sample cap', () => {
    WAVEFORM_PRESETS.forEach((preset) => {
      const samples = makeTestWaveform(preset as "square" | "sine" | "chirp" | "noisy", 200, 3);
      expect(samples).toHaveLength(200);
      expect(makeTestWaveform(preset as "square" | "sine" | "chirp" | "noisy", 200, 3)).toEqual(samples);
      samples.forEach((sample) => {
        expect(Number.isFinite(sample)).toBe(true);
        // Signed 8-bit: the summary assumes 8 original bits per sample.
        expect(sample).toBeGreaterThanOrEqual(-128);
        expect(sample).toBeLessThanOrEqual(127);
        expect(Math.abs(sample)).toBeLessThanOrEqual(LOSSY_LIMITS.maxSampleMagnitude);
      });
    });
  });

  it('rejects a sample count above the cap or below one', () => {
    expect(() => makeTestWaveform('sine', 0)).toThrow();
    expect(() => makeTestWaveform('sine', WAVEFORM_LIMITS.maxSamples + 1)).toThrow();
  });
});
