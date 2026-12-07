// @ts-check

// Image-block DCT: runs the existing 8 x 8 `compressDCT` once per block of a
// generated grayscale image and stitches the result back together. This is a
// plain block-DCT model, not a JPEG encoder.

import { compressDCT, calculateDistortion } from './lossy';
import { IMAGE_LIMITS } from './limits';

/** Clearly-labelled size estimate: block header + 6-bit position + 8-bit magnitude. */
export const DCT_ESTIMATE_BITS = Object.freeze({ blockHeader: 8, position: 6, magnitude: 8 });

/**
 * @param {{ width: number, height: number, data: ArrayLike<number> }} image
 * @returns {{ width: number, height: number, data: Uint8Array }}
 */
export function validateImage(image: { width: number; height: number; data: ArrayLike<number> }) {
  if (!image || typeof image !== 'object') throw new TypeError('Provide an image object with width, height and data.');
  const { width, height, data } = /** @type {{ width: number, height: number, data: ArrayLike<number> }} */ (image);
  if (!Number.isInteger(width) || !Number.isInteger(height)
    || width < IMAGE_LIMITS.blockSize || height < IMAGE_LIMITS.blockSize
    || width > IMAGE_LIMITS.maxSize || height > IMAGE_LIMITS.maxSize
    || width % IMAGE_LIMITS.blockSize !== 0 || height % IMAGE_LIMITS.blockSize !== 0) {
    throw new RangeError(
      `Image dimensions must be multiples of ${IMAGE_LIMITS.blockSize} up to ${IMAGE_LIMITS.maxSize}.`,
    );
  }
  if (!data || data.length !== width * height) {
    throw new TypeError('Image data length must equal width × height.');
  }
  const pixels = new Uint8Array(width * height);
  for (let index = 0; index < data.length; index += 1) {
    const value = data[index];
    if (!Number.isFinite(value) || value < 0 || value > 255) {
      throw new RangeError('Image pixels must be finite values between 0 and 255.');
    }
    pixels[index] = Math.round(value);
  }
  return { width, height, data: pixels };
}

/**
 * @param {Uint8Array} data
 * @param {number} width
 * @param {number} blockX
 * @param {number} blockY
 * @returns {number[][]}
 */
function readBlock(data: ArrayLike<number>, width: number, blockX: number, blockY: number) {
  const size = IMAGE_LIMITS.blockSize;
  return Array.from({ length: size }, (_, row) => Array.from(
    { length: size },
    (_, col) => data[(blockY * size + row) * width + blockX * size + col],
  ));
}

/**
 * Compress every 8 x 8 block with the existing DCT engine.
 *
 * @param {{ width: number, height: number, data: ArrayLike<number> }} image
 * @param {number} [stepSize]
 * @returns {{
 *   kind: 'image',
 *   width: number,
 *   height: number,
 *   original: Uint8Array,
 *   reconstructed: Uint8Array,
 *   error: Uint8Array,
 *   maxError: number,
 *   blocks: object[],
 *   metrics: { mse: number, psnr: number },
 *   retainedCoefficients: number,
 *   originalBits: number,
 *   compressedBitsEstimate: number,
 *   stepSize: number,
 *   steps: object[],
 * }}
 */
export function compressDCTImage(image: { width: number; height: number; data: ArrayLike<number> }, stepSize: number = 8) {
  const source = validateImage(image);
  const { width, height } = source;
  const size = IMAGE_LIMITS.blockSize;
  const reconstructed = new Uint8Array(width * height);
  const error = new Uint8Array(width * height);
  /** @type {object[]} */
  const blocks = [];
  /** @type {object[]} */
  const steps = [];
  let retainedCoefficients = 0;
  let maxError = 0;

  for (let blockY = 0; blockY < height / size; blockY += 1) {
    for (let blockX = 0; blockX < width / size; blockX += 1) {
      const block = readBlock(source.data, width, blockX, blockY);
      const compressed = compressDCT(block, stepSize);
      retainedCoefficients += compressed.retainedCoefficients;

      for (let row = 0; row < size; row += 1) {
        for (let col = 0; col < size; col += 1) {
          const pixelIndex = (blockY * size + row) * width + blockX * size + col;
          const rebuilt = compressed.reconstructed[row][col];
          reconstructed[pixelIndex] = rebuilt;
          const difference = Math.abs(source.data[pixelIndex] - rebuilt);
          error[pixelIndex] = difference;
          if (difference > maxError) maxError = difference;
        }
      }

      blocks.push({
        index: blocks.length,
        row: blockY,
        col: blockX,
        original: block,
        coefficients: compressed.coefficients,
        quantizedCoefficients: compressed.quantizedCoefficients,
        reconstruction: compressed.reconstructed,
        retainedCoefficients: compressed.retainedCoefficients,
        mse: compressed.metrics.mse,
        psnr: compressed.metrics.psnr,
      });

      steps.push({
        type: 'dct-block',
        msgKey: 'catalog:compression.lossy.steps.dctBlock',
        msgParams: {
          row: blockY + 1,
          column: blockX + 1,
          retained: compressed.retainedCoefficients,
          mse: Number(compressed.metrics.mse.toFixed(3)),
        },
        blockIndex: blocks.length - 1,
        row: blockY,
        col: blockX,
        coefficients: compressed.coefficients,
        quantizedCoefficients: compressed.quantizedCoefficients,
        reconstruction: compressed.reconstructed,
        retainedCoefficients: compressed.retainedCoefficients,
        mse: compressed.metrics.mse,
        psnr: compressed.metrics.psnr,
      });
    }
  }

  const metrics = calculateDistortion(Array.from(source.data), Array.from(reconstructed), 255);
  const originalBits = width * height * 8;
  const compressedBitsEstimate = retainedCoefficients * (DCT_ESTIMATE_BITS.position + DCT_ESTIMATE_BITS.magnitude)
    + blocks.length * DCT_ESTIMATE_BITS.blockHeader;

  steps.push({
    type: 'complete',
    msgKey: 'catalog:compression.lossy.steps.complete',
    msgParams: { count: width * height },
    count: width * height,
    mse: metrics.mse,
    psnr: metrics.psnr,
    retainedCoefficients,
    originalBits,
    compressedBitsEstimate,
    original: source.data,
    reconstruction: reconstructed,
    blockIndex: blocks.length - 1,
  });

  return {
    kind: 'image',
    width,
    height,
    original: source.data,
    reconstructed,
    error,
    maxError,
    blocks,
    metrics,
    retainedCoefficients,
    originalBits,
    compressedBitsEstimate,
    blockCount: blocks.length,
    stepSize,
    steps,
  };
}
