// @ts-check

// Runs DPCM / linear prediction over signals longer than one engine call by
// processing LOSSY_LIMITS.maxSignalLength (128) samples at a time. The engines
// are never modified; every chunk is seeded with the tail of the previous
// reconstruction so the predictor keeps its history.

import { compressDPCM, compressLinearPrediction, calculateDistortion, LOSSY_LIMITS } from './lossy';
import { WAVEFORM_LIMITS } from './limits';

/**
 * @param {number[]} samples
 * @returns {number[]}
 */
function validateSamples(samples: number[]) {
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
export function compressSignalSeries(kind: 'dpcm'|'linear', samples: number[], options: { stepSize?: number; coefficients?: number[] } = {}) {
  const input = validateSamples(samples);
  const stepSize = options.stepSize ?? 1;
  const coefficients = kind === 'linear' ? (options.coefficients ?? [0.75, -0.25]) : undefined;

  const runChunk = (chunk: number[]) => (kind === 'linear'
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
  const reconstructed: number[] = [];
  /** @type {number[]} */
  const residuals: number[] = [];
  /** @type {number[]} */
  const quantizedResiduals: number[] = [];
  /** @type {object[]} */
  const steps: Array<Record<string, unknown>> = [];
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
      const stepObj = step as Record<string, unknown>; if (stepObj.type === 'complete' || typeof stepObj.index !== 'number' || stepObj.index < prefix.length) continue;
      const globalIndex = start + (stepObj.index as number) - prefix.length;
      steps.push({
        ...step,
        index: globalIndex,
        sampleNumber: globalIndex + 1,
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
    msgParams: { count: input.length },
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
