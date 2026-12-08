import { describe, it, expect } from 'vitest';
import { compressSignalSeries } from './signalPipeline';
import { compressDPCM } from './lossy';
import { WAVEFORM_LIMITS } from './limits';
import { makeTestWaveform } from './media/waveform';
import { summarizeSignal } from '../utils/metrics';

describe('signal pipeline', () => {
  it('matches the engine for a short signal', () => {
    const samples = [10, 12, 13, 11, 10, 9, 8];
    const pipeline = compressSignalSeries('dpcm', samples, { stepSize: 2 });
    const direct = compressDPCM(samples, 2);

    expect(pipeline.reconstructed).toEqual(direct.reconstructed);
    expect(pipeline.metrics).toEqual(direct.metrics);
    expect(pipeline.chunked).toBe(false);
    expect(pipeline.chunks).toBe(1);
  });

  it('processes a long signal in 128-sample chunks', () => {
    const samples = makeTestWaveform('sine', 300, 5);
    const result = compressSignalSeries('dpcm', samples, { stepSize: 2 });

    expect(result.chunked).toBe(true);
    expect(result.chunks).toBe(3);
    expect(result.reconstructed).toHaveLength(300);
    expect(result.residuals).toHaveLength(300);
    expect(result.quantizedResiduals).toHaveLength(300);
    expect(Number.isFinite(result.metrics.mse)).toBe(true);
  });

  it('indexes long-signal steps globally and ends once', () => {
    const result = compressSignalSeries('linear', makeTestWaveform('chirp', 200, 9), {
      stepSize: 4,
      coefficients: [0.75, -0.25],
    });
    const sampleSteps = result.steps.filter((step) => step.type === 'linearSample');

    expect(sampleSteps).toHaveLength(200);
    expect((sampleSteps[0] as { index?: number }).index).toBe(0);
    expect((sampleSteps[199] as { index?: number }).index).toBe(199);
    expect(new Set(sampleSteps.map((step) => (step as { index?: number }).index)).size).toBe(200);
    expect(result.steps.filter((step) => step.type === 'complete')).toHaveLength(1);
  });

  it('compresses the default sine preset against its 8-bit original size', () => {
    const result = compressSignalSeries('dpcm', makeTestWaveform('sine', 64), { stepSize: 2 });
    const summary = summarizeSignal(result);

    expect(summary.originalBits).toBe(64 * 8);
    expect(summary.compressedBits).toBeLessThan(summary.originalBits);
  });

  it('accepts the full 2048-sample cap', () => {
    const samples = makeTestWaveform('noisy', WAVEFORM_LIMITS.maxSamples, 11);
    const result = compressSignalSeries('dpcm', samples, { stepSize: 8 });
    expect(result.samples).toHaveLength(2048);
    expect(result.chunks).toBe(Math.ceil(2048 / 127));
  });

  it('rejects an empty or oversized signal and out-of-range samples', () => {
    expect(() => compressSignalSeries('dpcm', [], {})).toThrow();
    expect(() => compressSignalSeries('dpcm', Array(WAVEFORM_LIMITS.maxSamples + 1).fill(0), {})).toThrow();
    expect(() => compressSignalSeries('dpcm', [2048], {})).toThrow();
  });
});
