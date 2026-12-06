import { beforeEach, describe, expect, it } from 'vitest';
import { useSuffixStore } from './suffixStore.js';
import { DEFAULT_TEXT } from './utils/constants.js';

function store() {
  return useSuffixStore.getState();
}

beforeEach(() => {
  useSuffixStore.setState(useSuffixStore.getInitialState(), true);
});

describe('suffixStore load', () => {
  it('hydrates a valid ?text= param and jumps to the final build step', () => {
    expect(store().isHydrated).toBe(false);
    store().load('suffix-tree', 'ababa');
    const state = store();
    expect(state.structure).toBe('suffix-tree');
    expect(state.isHydrated).toBe(true);
    expect(state.text).toBe('ababa');
    expect(state.draft).toBe('ababa');
    expect(state.build.ok).toBe(true);
    expect(state.steps.length).toBeGreaterThan(0);
    expect(state.stepIdx).toBe(state.steps.length - 1);
    expect(state.playing).toBe(false);
    expect(state.error).toBeNull();
  });

  it('keeps the default build and reports the error for an invalid param', () => {
    store().load('suffix-trie', 'too many spaces');
    const state = store();
    expect(state.isHydrated).toBe(true);
    expect(state.text).toBe(DEFAULT_TEXT);
    expect(state.build.ok).toBe(true);
    expect(state.draft).toBe('too many spaces');
    expect(state.error?.key).toBe('suffix:errors.whitespace');
  });

  it('reports over-limit text with the limit attached', () => {
    store().load('suffix-trie', 'abcdefghijk');
    const state = store();
    expect(state.error?.key).toBe('suffix:errors.tooLong');
    expect(state.error?.maxLen).toBe(10);
  });
});

describe('suffixStore build actions', () => {
  it('clears the error while typing', () => {
    store().load('suffix-trie', 'bad input');
    store().setDraft('banana');
    expect(store().error).toBeNull();
  });

  it('rebuilds on valid input and restarts playback at step 0', () => {
    store().runBuild('ababa');
    const state = store();
    expect(state.text).toBe('ababa');
    expect(state.mode).toBe('build');
    expect(state.stepIdx).toBe(0);
    expect(state.playing).toBe(state.steps.length > 1);
    expect(state.error).toBeNull();
  });

  it('keeps the previous build when new input is invalid', () => {
    store().runBuild('banana');
    const before = store().build;
    const stepsBefore = store().steps;
    const ok = store().runBuild('bad input');
    expect(ok).toBe(false);
    expect(store().build).toBe(before);
    expect(store().steps).toBe(stepsBefore);
    expect(store().error?.key).toBe('suffix:errors.whitespace');
  });

  it('selects presets and rejects presets outside the trie length limit', () => {
    store().selectPreset('gattaca');
    expect(store().text).toBe('gattaca');
    expect(store().build.ok).toBe(true);

    store().selectPreset('banana');
    const rejected = store().selectPreset('mississippi');
    expect(rejected).toBe(false);
    expect(store().text).toBe('banana');
  });
});

describe('suffixStore search actions', () => {
  it('records a successful search and switches to search mode', () => {
    store().runBuild('banana');
    store().setPattern('ana');
    const ok = store().runSearch();
    const state = store();
    expect(ok).toBe(true);
    expect(state.mode).toBe('search');
    expect(state.search?.found).toBe(true);
    expect(state.search?.positions).toEqual([1, 3]);
    expect(state.stepIdx).toBe(0);
    expect(state.patternError).toBeNull();
  });

  it('keeps search mode with a not-found result', () => {
    store().runBuild('banana');
    store().setPattern('xyz');
    expect(store().runSearch()).toBe(true);
    expect(store().mode).toBe('search');
    expect(store().search?.found).toBe(false);
  });

  it('rejects an empty pattern without leaving build mode', () => {
    store().runBuild('banana');
    store().setPattern('   ');
    expect(store().runSearch()).toBe(false);
    expect(store().mode).toBe('build');
    expect(store().patternError).toBe('suffix:errors.emptyPattern');
  });

  it('rejects a sentinel in the pattern', () => {
    store().setPattern('an$a');
    expect(store().runSearch()).toBe(false);
    expect(store().patternError).toBe('suffix:errors.sentinelForbidden');
  });

  it('returns to the completed build trace', () => {
    store().runBuild('banana');
    store().setPattern('ana');
    store().runSearch();
    store().backToBuild();
    const state = store();
    expect(state.mode).toBe('build');
    expect(state.search).toBeNull();
    expect(state.steps).toBe(state.build.steps);
    expect(state.stepIdx).toBe(state.build.steps.length - 1);
    expect(state.playing).toBe(false);
  });
});

describe('suffixStore playback and preferences', () => {
  it('accepts only supported speeds', () => {
    store().setSpeed(2);
    expect(store().speed).toBe(2);
    store().setSpeed(3);
    expect(store().speed).toBe(2);
  });

  it('clamps seek, steps and playback toggles', () => {
    store().runBuild('banana');
    const total = store().steps.length;
    store().seek(10_000);
    expect(store().stepIdx).toBe(total - 1);
    store().seek(-5);
    expect(store().stepIdx).toBe(0);

    store().togglePlay();
    expect(store().playing).toBe(true);
    store().next();
    expect(store().playing).toBe(false);

    store().resetPlayback();
    expect(store().stepIdx).toBe(0);
    expect(store().playing).toBe(false);
  });

  it('tracks code drawer and compact-label toggles', () => {
    expect(store().codeOpen).toBe(true);
    store().setCodeOpen(false);
    expect(store().codeOpen).toBe(false);

    expect(store().compactLabels).toBe(false);
    store().toggleCompactLabels();
    expect(store().compactLabels).toBe(true);
  });
});
