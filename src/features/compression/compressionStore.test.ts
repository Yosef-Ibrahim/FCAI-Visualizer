import { describe, it, expect, beforeEach } from 'vitest';
import { useCompressionStore, SPEED_OPTIONS } from './compressionStore';

const store = useCompressionStore;

beforeEach(() => {
  store.setState(store.getInitialState(), true);
});

describe('compression store', () => {
  it('starts on LZ77 with the lecture example', () => {
    const state = store.getState();
    expect(state.part).toBe('lossless');
    expect(state.algoId).toBe('lz77');
    expect(state.input.text).toBe('ABAABABAABBBBBBBBBBBBA');
    expect(state.steps).toEqual([]);
    expect(state.reducedMotion).toBe(false);
  });

  it('selects parts, algorithms and groups', () => {
    store.getState().setPart('lossy');
    expect(store.getState().part).toBe('lossy');
    expect(store.getState().algoId).toBe('dpcm');

    store.getState().selectAlgorithm('dct');
    expect(store.getState().part).toBe('lossy');
    expect(store.getState().mediaPreset).toBe('gradient');

    store.getState().setPart('lossless');
    store.getState().selectGroup('huffman');
    expect(store.getState().algoId).toBe('huffman');
    store.getState().selectGroup('dictionary');
    expect(store.getState().algoId).toBe('lz77');
  });

  it('keeps playback preferences when switching algorithms', () => {
    store.getState().setSpeed(2);
    store.getState().setLang('cpp');
    store.getState().setCodeOpen(true);
    store.getState().selectAlgorithm('huffman');
    expect(store.getState().speed).toBe(2);
    expect(store.getState().lang).toBe('cpp');
    expect(store.getState().codeOpen).toBe(true);
  });

  it('updates input fields and params', () => {
    store.getState().setField('text', 'banana');
    store.getState().setParam('mode', 'decompress');
    expect(store.getState().input.text).toBe('banana');
    expect(store.getState().params.mode).toBe('decompress');
  });

  it('runs a lossless compression and stores steps, summary and payload', () => {
    store.getState().selectAlgorithm('huffman');
    store.getState().setField('text', 'banana');
    store.getState().run();

    const state = store.getState();
    expect(state.error).toBeNull();
    expect((state.result!.codebook as Record<string, string>).a).toBeTruthy();
    expect(state.steps.length).toBeGreaterThan(0);
    expect(state.stepIdx).toBe(0);
    expect(state.summary!.originalBits).toBe(48);
    expect(state.encodedText).toContain('"codebook"');
  });

  it('memoizes an unchanged run and recomputes when forced', () => {
    store.getState().selectAlgorithm('huffman');
    store.getState().run();
    const first = store.getState().result;
    store.getState().run();
    expect(store.getState().result).toBe(first);
    store.getState().run({ force: true });
    expect(store.getState().result).not.toBe(first);
  });

  it('keeps the previous result when the input is invalid', () => {
    store.getState().selectAlgorithm('huffman');
    store.getState().run();
    const previous = store.getState().result;
    store.getState().setField('text', 'a'.repeat(257));
    store.getState().run();
    expect(store.getState().error?.key).toBe('textTooLong');
    expect(store.getState().result).toBe(previous);
  });

  it('rejects out-of-range LZ77 windows', () => {
    store.getState().setField('lookahead', 0);
    store.getState().run();
    expect(store.getState().error?.key).toBe('windowRange');
  });

  it('parses arithmetic frequencies', () => {
    store.getState().selectAlgorithm('arithmetic');
    store.getState().setField('text', 'ABBA');
    store.getState().setField('frequenciesText', '{"A":1,"B":1}');
    store.getState().run();
    expect((store.getState().result?.payload as { frequencies: Record<string, number> }).frequencies).toEqual({ A: 1, B: 1 });
    expect(store.getState().summary?.entropy).toBeCloseTo(1);
  });

  it('supports custom and preset waveforms', () => {
    store.getState().selectAlgorithm('dpcm');
    store.getState().run();
    expect(store.getState().steps.length).toBeGreaterThan(0);
    expect(store.getState().summary?.sampleCount).toBe(64);

    store.getState().setInputSource('custom');
    store.getState().setField('signalText', '1, 2, 4, 8');
    store.getState().run();
    expect(store.getState().result?.samples).toEqual([1, 2, 4, 8]);
  });

  it('validates linear coefficients from params', () => {
    store.getState().selectAlgorithm('linear');
    store.getState().setParam('coefficientsText', '3');
    store.getState().run();
    expect(store.getState().error?.key).toBe('coefficientsInvalid');

    store.getState().setParam('coefficientsText', '0.5');
    store.getState().run();
    expect(store.getState().error).toBeNull();
    expect(store.getState().result?.coefficients).toEqual([0.5]);
  });

  it('runs the image DCT over 64 blocks and recalculates on quality change', () => {
    store.getState().selectAlgorithm('dct');
    store.getState().run();
    const coarse = store.getState();
    expect(coarse.steps.filter((step) => step.type === 'dct-block')).toHaveLength(64);
    expect(coarse.summary!.blockCount).toBe(64);

    store.getState().setParam('stepSize', 1);
    store.getState().run();
    expect(store.getState().result?.retainedCoefficients)
      .toBeGreaterThanOrEqual((coarse.result!.retainedCoefficients as number));
  });

  it('supports the 8×8 block source and reports invalid blocks', () => {
    store.getState().selectAlgorithm('dct');
    store.getState().setInputSource('block');
    store.getState().setField('blockText', '1 2\n3 4');
    store.getState().run();
    expect(store.getState().error?.key).toBe('blockShape');
  });

  it('switches seeded media presets and sizes', () => {
    store.getState().selectAlgorithm('dpcm');
    store.getState().setMediaPreset('chirp');
    expect(store.getState().input.preset).toBe('chirp');
    store.getState().setSampleCount(32);
    store.getState().run();
    expect(store.getState().result?.samples).toHaveLength(32);

    store.getState().selectAlgorithm('dct');
    store.getState().setMediaPreset('circle');
    store.getState().setImageSize(16);
    store.getState().run();
    expect(store.getState().result?.width).toBe(16);
  });

  it('decodes the edited payload', () => {
    store.getState().selectAlgorithm('huffman');
    store.getState().setField('text', 'aba');
    store.getState().run();
    store.getState().decode();
    expect(store.getState().decoded?.text).toBe('aba');

    store.getState().setField('encodedText', '{');
    store.getState().decode();
    expect(store.getState().error?.key).toBe('encodedInvalid');
  });

  it('decodes edited LZ77 tags', () => {
    store.getState().setField('encodedText', '<0, 0, A>\n<0, 0, B>');
    store.getState().decode();
    expect(store.getState().decoded?.text).toBe('AB');
    expect(store.getState().decoded?.steps?.length).toBeGreaterThan(0);
  });

  it('reports unsupported decoders', () => {
    store.getState().selectAlgorithm('dct');
    store.getState().decode();
    expect(store.getState().error?.key).toBe('decodeUnsupported');
  });

  it('controls playback with clamping', () => {
    store.getState().selectAlgorithm('huffman');
    store.getState().run();
    const count = store.getState().steps.length;
    expect(count).toBeGreaterThan(2);

    store.getState().togglePlay();
    expect(store.getState().playing).toBe(true);
    store.getState().next();
    expect(store.getState().playing).toBe(false);
    expect(store.getState().stepIdx).toBe(1);

    store.getState().prev();
    store.getState().prev();
    expect(store.getState().stepIdx).toBe(0);

    store.getState().seek(count + 10);
    expect(store.getState().stepIdx).toBe(count - 1);
    store.getState().togglePlay();
    expect(store.getState().stepIdx).toBe(0);
    expect(store.getState().playing).toBe(true);

    store.getState().resetPlayback();
    expect(store.getState().stepIdx).toBe(0);
    expect(store.getState().playing).toBe(false);
  });

  it('ignores auto-play under reduced motion and jumps to the final state', () => {
    store.getState().selectAlgorithm('huffman');
    store.getState().setReducedMotion(true);
    store.getState().run();
    expect(store.getState().stepIdx).toBe(store.getState().steps.length - 1);
    store.getState().togglePlay();
    expect(store.getState().playing).toBe(false);
  });

  it('validates speed and language options', () => {
    store.getState().setSpeed(2);
    expect(store.getState().speed).toBe(2);
    store.getState().setSpeed(3);
    expect(store.getState().speed).toBe(2);
    expect(SPEED_OPTIONS).toContain(2);

    store.getState().setLang('python');
    expect(store.getState().lang).toBe('python');
    store.getState().setLang('ruby');
    expect(store.getState().lang).toBe('python');
  });

  it('resets to defaults for the current algorithm', () => {
    store.getState().selectAlgorithm('huffman');
    store.getState().setField('text', 'zzz');
    store.getState().run();
    store.getState().reset();
    expect(store.getState().input.text).toBe('abaacaadaa');
    expect(store.getState().result).toBeNull();
    expect(store.getState().steps).toEqual([]);
  });
});
