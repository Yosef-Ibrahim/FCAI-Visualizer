// @ts-check

// The single owner of compression state. Engines stay pure; this store
// normalizes inputs, memoizes the last run and exposes playback actions. The
// hook only drives the timer and reduced-motion behaviour.

import { create } from 'zustand';
import {
  ALGORITHM_GROUPS,
  DEFAULT_ALGO_BY_PART,
  algorithmFor,
  defaultInputFor,
  defaultParamsFor,
  makeTestImage,
  makeTestWaveform,
} from './engine/index';
import { TEXT_LIMITS, LZ77_LIMITS, WAVEFORM_LIMITS, IMAGE_LIMITS } from './engine/limits';
import {
  describeError,
  parseBlockText,
  parseCoefficientsText,
  parseEncodedJson,
  parseFrequencyJson,
  parseSignalText,
  CompressionInputError,
} from './utils/parsers';
import { encodedPayloadText } from './utils/payload';
import { summarizeDCT, summarizeLossless, summarizeSignal } from './utils/metrics';

const LANG_STORAGE_KEY = 'fcai_visualizer_lang';
const VALID_LANGS = Object.freeze(['js', 'python', 'cpp', 'java', 'csharp']);

/** Playback multipliers offered by the shared dock. */
export const SPEED_OPTIONS = Object.freeze([0.5, 1, 2]);
export const SPEED_DELAYS = Object.freeze({ 0.5: 1050, 1: 680, 2: 360 });
export const DEFAULT_SPEED = 1;

/**
 * @typedef {{ key: string, detail: string }} CompressionError
 * @typedef {{ text: string, steps: object[] } | null} CompressionDecoded
 */

/** @returns {string} */
function readStoredCodeLang() {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored && VALID_LANGS.includes(stored)) return stored;
  } catch {
    /* localStorage can be blocked */
  }
  return 'js';
}

/** @param {string} lang */
function persistCodeLang(lang) {
  if (!VALID_LANGS.includes(lang)) return;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* ignore blocked storage */
  }
}

/** @returns {boolean} */
function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * @param {string} algoId
 * @param {string} part
 * @returns {object}
 */
function initialSlice(algoId, part) {
  const algorithm = algorithmFor(algoId);
  const input = defaultInputFor(algoId);
  return {
    part,
    algoId,
    input,
    params: defaultParamsFor(algoId),
    result: /** @type {object|null} */ (null),
    steps: /** @type {object[]} */ ([]),
    stepIdx: 0,
    playing: false,
    speed: DEFAULT_SPEED,
    lang: readStoredCodeLang(),
    error: /** @type {CompressionError|null} */ (null),
    mediaPreset: algorithm.inputKind === 'dct'
      ? (input.imagePreset ?? 'gradient')
      : (input.preset ?? 'sine'),
    reducedMotion: prefersReducedMotion(),
    encodedText: '',
    summary: /** @type {object|null} */ (null),
    decoded: /** @type {CompressionDecoded} */ (null),
    codeOpen: false,
    signature: '',
  };
}

/**
 * @param {object} algorithm
 * @param {object} state
 * @returns {object}
 */
function normalizeInput(algorithm, state) {
  const input = { ...state.input };
  switch (algorithm.inputKind) {
    case 'text': {
      const text = String(input.text ?? '');
      if (Array.from(text).length > TEXT_LIMITS.maxTextLength) {
        throw new CompressionInputError('textTooLong');
      }
      if (algorithm.id === 'arithmetic') {
        input.frequencies = parseFrequencyJson(String(input.frequenciesText ?? ''));
      }
      if (algorithm.id === 'modifiedHuffman') {
        const threshold = Number(input.threshold);
        if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) {
          throw new CompressionInputError('thresholdRange');
        }
        input.threshold = threshold;
      }
      return { ...input, text, encodedText: undefined };
    }
    case 'lz77': {
      const text = String(input.text ?? '');
      if (Array.from(text).length > LZ77_LIMITS.maxInputLength) {
        throw new CompressionInputError('textTooLong');
      }
      const search = Number(input.search);
      const lookahead = Number(input.lookahead);
      if (!Number.isInteger(search) || search < 1 || search > LZ77_LIMITS.maxWindowSize
        || !Number.isInteger(lookahead) || lookahead < 1 || lookahead > LZ77_LIMITS.maxWindowSize) {
        throw new CompressionInputError('windowRange');
      }
      return { ...input, text, search, lookahead, encodedText: undefined };
    }
    case 'signal': {
      let samples;
      if ((input.source ?? 'preset') === 'custom') {
        samples = parseSignalText(String(input.signalText ?? ''));
      } else {
        const count = Number(input.count);
        if (!Number.isInteger(count) || count < 1 || count > WAVEFORM_LIMITS.maxSamples) {
          throw new CompressionInputError('signalTooLong');
        }
        samples = makeTestWaveform(input.preset ?? 'sine', count, input.seed ?? 2024);
      }
      if (algorithm.id === 'linear') {
        const coefficients = parseCoefficientsText(String(state.params.coefficientsText ?? ''));
        return { ...input, samples, coefficients, coefficientText: undefined, encodedText: undefined };
      }
      return { ...input, samples, encodedText: undefined };
    }
    case 'dct': {
      if ((input.source ?? 'image') === 'block') {
        return { ...input, block: parseBlockText(String(input.blockText ?? '')), encodedText: undefined };
      }
      const size = Number(input.imageSize);
      if (!Number.isInteger(size) || size < IMAGE_LIMITS.blockSize || size > IMAGE_LIMITS.maxSize
        || size % IMAGE_LIMITS.blockSize !== 0) {
        throw new CompressionInputError('imageSize');
      }
      return {
        ...input,
        image: makeTestImage(input.imagePreset ?? 'gradient', { size }),
        encodedText: undefined,
      };
    }
    default:
      return input;
  }
}

/**
 * A stable, small signature for memoizing a run (never hashes pixel arrays).
 *
 * @param {object} algorithm
 * @param {object} input
 * @param {object} params
 */
function signatureFor(algorithm, input, params) {
  const parts = [algorithm.id, params.stepSize ?? '', params.mode ?? ''];
  switch (algorithm.inputKind) {
    case 'signal':
      parts.push(input.source ?? 'preset', input.preset ?? '', input.count ?? '', input.seed ?? '');
      if ((input.source ?? 'preset') === 'custom') parts.push((input.samples ?? []).join(','));
      if (algorithm.id === 'linear') parts.push((input.coefficients ?? []).join(','));
      break;
    case 'dct':
      parts.push(input.source ?? 'image', input.imagePreset ?? '', input.imageSize ?? '');
      if ((input.source ?? 'image') === 'block') parts.push(JSON.stringify(input.block ?? []));
      break;
    default:
      parts.push(
        input.text ?? '',
        input.search ?? '',
        input.lookahead ?? '',
        JSON.stringify(input.frequencies ?? ''),
        input.threshold ?? '',
      );
      break;
  }
  return parts.join('|');
}

/** @param {object} algorithm */
function isLossy(algorithm) {
  return algorithm.family === 'lossy';
}

/**
 * @param {object} algorithm
 * @param {object} input
 * @param {object} result
 */
function summarize(algorithm, input, result) {
  if (!isLossy(algorithm)) return summarizeLossless(algorithm.id, input, result);
  if (algorithm.id === 'dct') return summarizeDCT(result);
  return summarizeSignal(result);
}

export interface CompressionStoreState {
  part: string;
  algoId: string;
  input: Record<string, unknown>;
  params: Record<string, unknown>;
  summary?: { originalBits?: number; compressedBits?: number; entropy?: number; sampleCount?: number; blockCount?: number; [key: string]: unknown } | null;
  result: { codebook?: Record<string, string>; payload?: { frequencies?: Record<string, number>; [key: string]: unknown }; retainedCoefficients?: number; originalBits?: number; compressedBits?: number; frequencies?: Record<string, number>; entropy?: number; sampleCount?: number; blockCount?: number; metrics?: Record<string, number>; summary?: Record<string, unknown>; table?: Record<string, string>; codes?: Record<string, string>; [key: string]: unknown } | null;
  decoded: { text?: string; steps?: Array<Record<string, unknown>>; tokens?: unknown[]; samples?: number[]; length?: number; [key: string]: unknown } | null;
  steps: Array<Record<string, unknown>>;
  stepIdx: number;
  playing: boolean;
  speed: number;
  lang: string;
  reducedMotion: boolean;
  codeOpen: boolean;
  error: { key?: string; params?: Record<string, unknown>; msg?: string; detail?: string; [key: string]: unknown } | null;
  setPart: (part: string) => void;
  selectAlgorithm: (algoId: string) => void;
  selectGroup: (groupId: string) => void;
  setField: (field: string, value: unknown) => void;
  setParam: (field: string, value: unknown) => void;
  setMediaPreset: (preset: string) => void;
  setInputSource: (source: unknown) => void;
  setSampleCount: (count: number) => void;
  setImageSize: (size: number) => void;
  run: (options?: Record<string, unknown>) => unknown;
  decode: () => unknown;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seek: (index: number) => void;
  resetPlayback: () => void;
  setSpeed: (speed: number) => void;
  setLang: (lang: string) => void;
  setReducedMotion: (reducedMotion: boolean) => void;
  setCodeOpen: (open: boolean) => void;
  reset: () => void;
  [key: string]: unknown;
}

export const useCompressionStore = create<CompressionStoreState>((set, get) => ({
  ...initialSlice(DEFAULT_ALGO_BY_PART.lossless, 'lossless'),

  /** @param {string} part */
  setPart(part) {
    const next = DEFAULT_ALGO_BY_PART[part];
    if (!next) return;
    get().selectAlgorithm(next);
  },

  /** @param {string} algoId */
  selectAlgorithm(algoId) {
    const algorithm = algorithmFor(algoId);
    const { speed, lang, reducedMotion, codeOpen } = get();
    set({ ...initialSlice(algoId, algorithm.part), speed, lang, reducedMotion, codeOpen });
  },

  /** @param {string} groupId */
  selectGroup(groupId) {
    const { part } = get();
    const group = ALGORITHM_GROUPS[part]?.find((item) => item.id === groupId);
    if (!group) return;
    get().selectAlgorithm(group.algos[0]);
  },

  /**
   * @param {string} field
   * @param {unknown} value
   */
  setField(field, value) {
    if (field === 'encodedText') {
      set({ encodedText: String(value ?? ''), decoded: null, error: null });
      return;
    }
    set((state) => ({
      input: { ...state.input, [field]: value },
      error: null,
      decoded: null,
    }));
  },

  /**
   * @param {string} field
   * @param {unknown} value
   */
  setParam(field, value) {
    set((state) => ({
      params: { ...state.params, [field]: value },
      error: null,
      decoded: null,
    }));
  },

  /** @param {string} preset */
  setMediaPreset(preset) {
    const { algoId, input } = get();
    const algorithm = algorithmFor(algoId);
    if (algorithm.inputKind === 'dct') {
      set({ mediaPreset: preset, input: { ...input, imagePreset: preset, source: 'image' }, error: null });
      return;
    }
    set({
      mediaPreset: preset,
      input: { ...input, preset, source: preset === input.preset ? input.source : 'preset' },
      error: null,
    });
  },

  /** @param {string} source */
  setInputSource(source) {
    const { input } = get();
    set({ input: { ...input, source }, error: null });
  },

  /** @param {number} count */
  setSampleCount(count) {
    const { input } = get();
    set({
      input: { ...input, count, source: 'preset' },
      error: null,
    });
  },

  /** @param {number} size */
  setImageSize(size) {
    const { input } = get();
    set({
      input: { ...input, imageSize: size, source: 'image' },
      error: null,
    });
  },

  /**
   * Normalize, run and memoize the current algorithm. Exposed to the hook and
   * to the Run button.
   *
   * @param {{ force?: boolean }} [options]
   */
  run(options = {}) {
    const state = get();
    const algorithm = algorithmFor(state.algoId);
    try {
      const input = normalizeInput(algorithm, state);
      const signature = signatureFor(algorithm, input, state.params);
      if (!options.force && signature === state.signature && state.result) return;
      const output = algorithm.run(input, state.params);
      const steps = output.steps ?? [];
      const summary = summarize(algorithm, input, output.result);
      const encodedText = isLossy(algorithm) ? '' : encodedPayloadText(algorithm.id, output.result);
      const stepIdx = state.reducedMotion ? Math.max(0, steps.length - 1) : 0;
      set({
        input,
        result: output.result,
        steps,
        stepIdx,
        playing: false,
        error: null,
        summary,
        encodedText,
        decoded: null,
        signature,
      });
    } catch (error) {
      set({
        error: describeError(error),
        playing: false,
        signature: '',
      });
    }
  },

  /** Decode the edited payload (LZ77 tags or JSON). */
  decode() {
    const state = get();
    const algorithm = algorithmFor(state.algoId);
    if (!algorithm.decode) {
      set({ error: { key: 'decodeUnsupported', detail: algorithm.id } });
      return;
    }
    try {
      const payload = algorithm.decodeKind === 'tokens'
        ? state.encodedText
        : parseEncodedJson(state.encodedText);
      const output = algorithm.decode(payload);
      set({
        decoded: { text: output.text, steps: output.steps ?? [] },
        error: null,
      });
    } catch (error) {
      set({ decoded: null, error: describeError(error) });
    }
  },

  togglePlay() {
    const { playing, steps, stepIdx, reducedMotion } = get();
    if (reducedMotion || steps.length < 2) return;
    if (!playing && stepIdx >= steps.length - 1) {
      set({ stepIdx: 0, playing: true });
      return;
    }
    set({ playing: !playing });
  },

  next() {
    const { stepIdx, steps } = get();
    set({ stepIdx: Math.min(steps.length - 1, stepIdx + 1), playing: false });
  },

  prev() {
    const { stepIdx } = get();
    set({ stepIdx: Math.max(0, stepIdx - 1), playing: false });
  },

  /** @param {number} index */
  seek(index) {
    const { steps } = get();
    if (!steps.length) return;
    set({ stepIdx: Math.max(0, Math.min(steps.length - 1, index)), playing: false });
  },

  resetPlayback() {
    set({ stepIdx: 0, playing: false });
  },

  /** @param {number} speed */
  setSpeed(speed) {
    if (SPEED_OPTIONS.includes(speed)) set({ speed });
  },

  /** @param {string} lang */
  setLang(lang) {
    if (!VALID_LANGS.includes(lang)) return;
    persistCodeLang(lang);
    set({ lang });
  },

  /** @param {boolean} reducedMotion */
  setReducedMotion(reducedMotion) {
    const { steps } = get();
    set({
      reducedMotion,
      playing: false,
      stepIdx: reducedMotion && steps.length ? steps.length - 1 : get().stepIdx,
    });
  },

  /** @param {boolean} open */
  setCodeOpen(open) {
    set({ codeOpen: Boolean(open) });
  },

  reset() {
    const { part, algoId } = get();
    set(initialSlice(algoId, part));
  },
}));
