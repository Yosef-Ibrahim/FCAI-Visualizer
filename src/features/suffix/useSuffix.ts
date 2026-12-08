// @ts-check

// ── Suffix playback + URL hydration ────────────────────────────────────────
// The store owns all data and playback state; this hook only hydrates from
// `?text=`, mirrors successful builds back to the URL, drives the playback
// timer and resets the store on unmount.
import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { STEP_DELAYS } from './utils/constants';
import { useSuffixStore } from './suffixStore';

/**
 * @param {'suffix-trie'|'suffix-tree'|'suffix-array'} structure
 */
export function useSuffix(structure: 'suffix-trie'|'suffix-tree'|'suffix-array') {
  const [searchParams, setSearchParams] = useSearchParams();
  /** @type {import('react').MutableRefObject<string|null>} */
  const syncedTextRef = useRef<string | null>(null);
  /** @type {import('react').MutableRefObject<number|null>} */
  const timerRef = useRef<number | null>(null);

  const playing = useSuffixStore((state) => state.playing);
  const stepIdx = useSuffixStore((state) => state.stepIdx);
  const steps = useSuffixStore((state) => state.steps);
  const speed = useSuffixStore((state) => state.speed);
  const text = useSuffixStore((state) => state.text);
  const isHydrated = useSuffixStore(
    (state) => state.isHydrated && state.structure === structure,
  );

  useEffect(() => {
    const initialParam = searchParams.get('text');
    useSuffixStore.getState().load(structure, initialParam ?? undefined);
    syncedTextRef.current = useSuffixStore.getState().text;
    // Hydrate once per structure; later URL changes are written by this hook.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [structure]);

  useEffect(() => {
    if (!text || syncedTextRef.current === text) return;
    syncedTextRef.current = text;
    setSearchParams({ text }, { replace: true });
  }, [text, setSearchParams]);

  useEffect(() => {
    if (!playing) return undefined;
    if (stepIdx >= steps.length - 1) {
      useSuffixStore.setState({ playing: false });
      return undefined;
    }

    const reducedMotion = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const delay = reducedMotion ? 0 : ((STEP_DELAYS as Record<number, number>)[speed] ?? STEP_DELAYS[1]);

    timerRef.current = window.setTimeout(() => {
      const state = useSuffixStore.getState();
      const nextIndex = state.stepIdx + 1;
      useSuffixStore.setState({
        stepIdx: nextIndex,
        playing: nextIndex < state.steps.length - 1,
      });
    }, delay);

    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [playing, stepIdx, steps, speed]);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    useSuffixStore.setState(useSuffixStore.getInitialState(), true);
  }, []);

  return isHydrated;
}

export default useSuffix;
