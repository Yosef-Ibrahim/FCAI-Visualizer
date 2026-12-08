// @ts-check

import { describe, expect, it } from 'vitest';
import { drawError, drawGrayscale } from './canvas';

function fakeContext() {
  const painted: Array<{ image: { width: number; height: number; data: Uint8ClampedArray }; x: number; y: number }> = [];
  return {
    painted,
    /** @param {number} width @param {number} height */
    createImageData(width: number, height: number) {
      return { width, height, data: new Uint8ClampedArray(width * height * 4) };
    },
    /** @param {ImageData} image @param {number} x @param {number} y */
    putImageData(image: { width: number; height: number; data: Uint8ClampedArray }, x: number, y: number) {
      painted.push({ image, x, y });
    },
  };
}

describe('drawGrayscale', () => {
  it('writes clamped opaque grayscale pixels', () => {
    const ctx = fakeContext();
    drawGrayscale(ctx, { width: 3, height: 1, data: [-20, 128, 999] });
    expect(ctx.painted).toHaveLength(1);
    const { image, x, y } = ctx.painted[0];
    expect(x).toBe(0);
    expect(y).toBe(0);
    expect([...image.data.slice(0, 4)]).toEqual([0, 0, 0, 255]);
    expect([...image.data.slice(4, 8)]).toEqual([128, 128, 128, 255]);
    expect([...image.data.slice(8, 12)]).toEqual([255, 255, 255, 255]);
  });
});

describe('drawError', () => {
  it('maps zero error to white and the peak to black', () => {
    const ctx = fakeContext();
    drawError(ctx, { width: 3, height: 1, error: [0, 5, 10], maxError: 10 });
    const { image } = ctx.painted[0];
    expect(image.data[0]).toBe(255);
    expect(image.data[4]).toBe(128);
    expect(image.data[8]).toBe(0);
    expect(image.data[3]).toBe(255);
  });

  it('treats a zero peak as an all-white image', () => {
    const ctx = fakeContext();
    drawError(ctx, { width: 2, height: 1, error: [0, 0], maxError: 0 });
    const { image } = ctx.painted[0];
    expect(image.data[0]).toBe(255);
    expect(image.data[4]).toBe(255);
  });
});
