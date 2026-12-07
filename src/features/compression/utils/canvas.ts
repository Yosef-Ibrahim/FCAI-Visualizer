// @ts-check

// Pure canvas painters used by the DCT scene. They only touch the 2D context
// they receive, so they can be exercised with a fake context in Node.

/**
 * @typedef {{ createImageData: (width: number, height: number) => ImageData, putImageData: (image: ImageData, x: number, y: number) => void }} PaintContext
 */

/**
 * @param {number} value
 */
function clampByte(value: number) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

/**
 * Paint a grayscale buffer at 1 device pixel per sample.
 *
 * @param {PaintContext} ctx
 * @param {{ width: number, height: number, data: ArrayLike<number> }} image
 */
export interface PaintImageData {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

export interface PaintContext {
  createImageData(w: number, h: number): PaintImageData;
  putImageData(img: ImageData, dx: number, dy: number): void;
}

export function drawGrayscale(ctx: PaintContext, { width, height, data }: { width: number; height: number; data: ArrayLike<number> }) {
  const pixels = ctx.createImageData(width, height);
  for (let index = 0; index < width * height; index += 1) {
    const value = clampByte(data[index] ?? 0);
    pixels.data[index * 4] = value;
    pixels.data[index * 4 + 1] = value;
    pixels.data[index * 4 + 2] = value;
    pixels.data[index * 4 + 3] = 255;
  }
  ctx.putImageData(pixels as ImageData, 0, 0);
}

/**
 * Paint an absolute-error buffer: white means no error, black means the
 * largest error in this image.
 *
 * @param {PaintContext} ctx
 * @param {{ width: number, height: number, error: ArrayLike<number>, maxError: number }} image
 */
export function drawError(ctx: PaintContext, { width, height, error, maxError }: { width: number; height: number; error: ArrayLike<number>; maxError: number }) {
  const peak = maxError > 0 ? maxError : 1;
  const pixels = ctx.createImageData(width, height);
  for (let index = 0; index < width * height; index += 1) {
    const value = clampByte(255 - (Math.abs(error[index] ?? 0) / peak) * 255);
    pixels.data[index * 4] = value;
    pixels.data[index * 4 + 1] = value;
    pixels.data[index * 4 + 2] = value;
    pixels.data[index * 4 + 3] = 255;
  }
  ctx.putImageData(pixels as ImageData, 0, 0);
}
