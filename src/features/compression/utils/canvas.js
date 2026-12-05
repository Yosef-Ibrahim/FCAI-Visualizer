// @ts-check

// Pure canvas painters used by the DCT scene. They only touch the 2D context
// they receive, so they can be exercised with a fake context in Node.

/**
 * @typedef {{ createImageData: (width: number, height: number) => ImageData, putImageData: (image: ImageData, x: number, y: number) => void }} PaintContext
 */

/**
 * @param {number} value
 */
function clampByte(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

/**
 * Paint a grayscale buffer at 1 device pixel per sample.
 *
 * @param {PaintContext} ctx
 * @param {{ width: number, height: number, data: ArrayLike<number> }} image
 */
export function drawGrayscale(ctx, { width, height, data }) {
  const pixels = ctx.createImageData(width, height);
  for (let index = 0; index < width * height; index += 1) {
    const value = clampByte(data[index] ?? 0);
    pixels.data[index * 4] = value;
    pixels.data[index * 4 + 1] = value;
    pixels.data[index * 4 + 2] = value;
    pixels.data[index * 4 + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
}

/**
 * Paint an absolute-error buffer: white means no error, black means the
 * largest error in this image.
 *
 * @param {PaintContext} ctx
 * @param {{ width: number, height: number, error: ArrayLike<number>, maxError: number }} image
 */
export function drawError(ctx, { width, height, error, maxError }) {
  const peak = maxError > 0 ? maxError : 1;
  const pixels = ctx.createImageData(width, height);
  for (let index = 0; index < width * height; index += 1) {
    const value = clampByte(255 - (Math.abs(error[index] ?? 0) / peak) * 255);
    pixels.data[index * 4] = value;
    pixels.data[index * 4 + 1] = value;
    pixels.data[index * 4 + 2] = value;
    pixels.data[index * 4 + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
}
