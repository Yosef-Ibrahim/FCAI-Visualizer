import { describe, it, expect } from 'vitest';
import { compressDCTImage, validateImage } from './dctImage.js';
import { makeTestImage } from './media/image.js';

describe('image DCT pipeline', () => {
  it('compresses every 8 × 8 block of a 16 × 16 image', () => {
    const image = makeTestImage('checkerboard', { size: 16 });
    const result = compressDCTImage(image, 8);

    expect(result.blocks).toHaveLength(4);
    expect(result.steps.filter((step) => step.type === 'dct-block')).toHaveLength(4);
    expect(result.steps.at(-1).type).toBe('complete');
    expect(result.reconstructed).toHaveLength(16 * 16);
    expect(result.error).toHaveLength(16 * 16);
    expect(result.originalBits).toBe(16 * 16 * 8);
    expect(result.compressedBitsEstimate).toBeGreaterThan(0);
  });

  it('is deterministic and improves with a smaller quantization step', () => {
    const image = makeTestImage('circle', { size: 16 });
    const coarse = compressDCTImage(image, 32);
    const fine = compressDCTImage(image, 1);

    expect(compressDCTImage(image, 32).reconstructed).toEqual(coarse.reconstructed);
    expect(fine.metrics.mse).toBeLessThanOrEqual(coarse.metrics.mse);
    expect(fine.retainedCoefficients).toBeGreaterThanOrEqual(coarse.retainedCoefficients);
  });

  it('caps the source at 64 × 64 and keeps blocks block-aligned', () => {
    const image = makeTestImage('gradient', { size: 64 });
    const result = compressDCTImage(image, 8);
    expect(result.blocks).toHaveLength(64);
    result.blocks.forEach((block) => {
      expect(block.original).toHaveLength(8);
      expect(block.original[0]).toHaveLength(8);
    });
  });

  it('rejects images that are too large or not block-aligned', () => {
    expect(() => validateImage({ width: 72, height: 64, data: new Uint8Array(72 * 64) })).toThrow();
    expect(() => validateImage({ width: 16, height: 16, data: new Uint8Array(10) })).toThrow();
  });
});
