// Page-level side effects for the playground: the play timer, the keyboard
// shortcuts and the URL mirror. Everything else lives in the store, so this
// hook is only about talking to the browser.

import { useEffect, useState } from 'react';
import { PROTOCOLS } from '../engine/protocols';
import type { ProtocolId } from '../engine/types';
import { useConcurrencyStore } from '../store/concurrencyStore';
import type { ConcurrencyState } from '../store/concurrencyStore';

const PLAY_INTERVAL_MS = 900;

const PARAM_SCHEDULE = 'schedule';
const PARAM_PROTOCOL = 'protocol';
const PARAM_STEP = 'step';

/** Wide enough for the three regions to sit side by side (`lg` in Tailwind). */
const WIDE_QUERY = '(min-width: 1024px)';

export function useIsWide(query: string = WIDE_QUERY): boolean {
  const [wide, setWide] = useState<boolean>(() => (
    typeof window !== 'undefined' && window.matchMedia(query).matches
  ));

  useEffect(() => {
    const list = window.matchMedia(query);
    const sync = (): void => setWide(list.matches);
    sync();
    list.addEventListener('change', sync);
    return () => list.removeEventListener('change', sync);
  }, [query]);

  return wide;
}

/** Text fields keep their own keys: stepping while typing would be hostile. */
function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

/** Applies `?schedule=&protocol=&step=` once, so a deep link opens where it was. */
function useUrlSnapshot(): void {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const { setSchedule, setProtocol, seek } = useConcurrencyStore.getState();

    const schedule = params.get(PARAM_SCHEDULE);
    if (schedule) setSchedule(schedule);

    const protocol = params.get(PARAM_PROTOCOL);
    if (protocol && protocol in PROTOCOLS) setProtocol(protocol as ProtocolId);

    const step = Number(params.get(PARAM_STEP));
    if (Number.isFinite(step) && step > 0) seek(Math.floor(step));
  }, []);
}

export function useConcurrency(): ConcurrencyState {
  const state = useConcurrencyStore();
  const { playing, schedule, protocol, stepIndex, advance, next, prev, togglePlay } = state;

  useUrlSnapshot();

  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setInterval(() => advance(), PLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [playing, advance]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        next();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        prev();
      } else if (event.key === ' ') {
        event.preventDefault();
        togglePlay();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [next, prev, togglePlay]);

  // Mirror the interesting state back into the URL, but not on every playback
  // tick — that would flood the session history.
  useEffect(() => {
    if (playing) return;
    const params = new URLSearchParams(window.location.search);
    params.set(PARAM_SCHEDULE, schedule);
    params.set(PARAM_PROTOCOL, protocol);
    params.set(PARAM_STEP, String(stepIndex));
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
  }, [playing, schedule, protocol, stepIndex]);

  return state;
}

export default useConcurrency;
