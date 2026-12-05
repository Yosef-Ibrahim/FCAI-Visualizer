// @ts-check

// Runs DPCM / linear prediction over signals longer than one engine call by
// processing LOSSY_LIMITS.maxSignalLength (128) samples at a time. The engines
// are never modified; every chunk is seeded with the tail of the previous
// reconstruction so the predictor keeps its history.

import { compressDPCM, compressLinearPrediction, calculateDistortion, LOSSY_LIMITS } from './lossy.js';
import { WAVEFORM_LIMITS } from './limits.js';

/**
 * @param {number[]} samples
 * @returns {number[]}
 */
function validateSamples(samples) {
  if (!Array.isArray(samples) || samples.length < 1 || samples.length > WAVEFORM_LIMITS.maxSamples) {
    throw new RangeError(`Enter between 1 and ${WAVEFORM_LIMITS.maxSamples} numeric samples.`);
  }
  if (!samples.every((value) => Number.isFinite(value) && Math.abs(value) <= LOSSY_LIMITS.maxSampleMagnitude)) {
    throw new TypeError(
      `Samples must be finite numbers between -${LOSSY_LIMITS.maxSampleMagnitude} and ${LOSSY_LIMITS.maxSampleMagnitude}.`,
    );
  }
  return samples.slice();
}

/**
 * @param {'dpcm'|'linear'} kind
 * @param {number[]} samples
 * @param {{ stepSize?: number, coefficients?: number[] }} [options]
 * @returns {{
 *   kind: 'dpcm'|'linear',
 *   samples: number[],
 *   reconstructed: number[],
 *   residuals: number[],
 *   quantizedResiduals: number[],
 *   metrics: { mse: number, psnr: number },
 *   coefficients?: number[],
 *   stepSize: number,
 *   steps: object[],
 *   chunked: boolean,
 *   chunks: number,
 * }}
 */
export function compressSignalSeries(kind, samples, options = {}) {
  const input = validateSamples(samples);
  const stepSize = options.stepSize ?? 1;
  const coefficients = kind === 'linear' ? (options.coefficients ?? [0.75, -0.25]) : undefined;

  const runChunk = (chunk) => (kind === 'linear'
    ? compressLinearPrediction(chunk, { stepSize, coefficients })
    : compressDPCM(chunk, stepSize));

  if (input.length <= LOSSY_LIMITS.maxSignalLength) {
    const result = runChunk(input);
    return {
      ...result,
      kind,
      coefficients,
      stepSize,
      chunked: false,
      chunks: 1,
    };
  }

  /** @type {number[]} */
  const reconstructed = [];
  /** @type {number[]} */
  const residuals = [];
  /** @type {number[]} */
  const quantizedResiduals = [];
  /** @type {object[]} */
  const steps = [];
  const prefixCap = kind === 'linear'
    ? Math.min(coefficients ? coefficients.length : 2, LOSSY_LIMITS.maxSignalLength - 1)
    : 1;
  const chunkSize = LOSSY_LIMITS.maxSignalLength - prefixCap;
  let start = 0;
  let chunks = 0;

  while (start < input.length) {
    const chunk = input.slice(start, start + chunkSize);
    const prefixLength = kind === 'linear'
      ? Math.min(coefficients ? coefficients.length : 2, start)
      : (start > 0 ? 1 : 0);
    const prefix = prefixLength ? reconstructed.slice(-prefixLength) : [];
    const result = runChunk([...prefix, ...chunk]);

    reconstructed.push(...result.reconstructed.slice(prefix.length));
    residuals.push(...result.residuals.slice(prefix.length));
    quantizedResiduals.push(...result.quantizedResiduals.slice(prefix.length));

    for (const step of result.steps) {
      if (step.type === 'complete' || typeof step.index !== 'number' || step.index < prefix.length) continue;
      const globalIndex = start + step.index - prefix.length;
      steps.push({
        ...step,
        index: globalIndex,
        sampleNumber: globalIndex + 1,
        original: input.slice(0, globalIndex + 1),
        residuals: residuals.slice(0, globalIndex + 1),
        quantizedResiduals: quantizedResiduals.slice(0, globalIndex + 1),
        reconstruction: reconstructed.slice(0, globalIndex + 1),
      });
    }

    chunks += 1;
    start += chunk.length;
  }

  const metrics = calculateDistortion(input, reconstructed);
  const last = steps[steps.length - 1];
  steps.push({
    type: 'complete',
    msgKey: 'catalog:compression.lossy.steps.complete',
    count: input.length,
    mse: metrics.mse,
    psnr: metrics.psnr,
    original: input.slice(),
    reconstruction: reconstructed.slice(),
    sampleNumber: last ? last.sampleNumber : input.length,
  });

  return {
    kind,
    samples: input,
    reconstructed,
    residuals,
    quantizedResiduals,
    metrics,
    coefficients,
    stepSize,
    steps,
    chunked: true,
    chunks,
  };
}
