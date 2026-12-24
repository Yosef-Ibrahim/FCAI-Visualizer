import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useLocation } from 'react-router';
import { useT } from '../../hooks/useT';
import PlaybackDock from '@/components/shared/PlaybackDock';
import AdvancedCodeWorkbench from '@/components/shared/AdvancedCodeWorkbench';
import { useSegmentTree } from './hooks/useSegmentTree';
import { useSegmentTreeStore } from './store/segmentTreeStore';
import {
  parseSegmentTreeUrlState,
  speedToSegmentLink,
  writeSegmentTreeUrlState,
} from './segmentTreeUrl';
import type { SegmentTreeUrlState } from './segmentTreeUrl';
import SegmentHeader from './components/SegmentHeader';
import SegmentRail from './components/SegmentRail';
import SegmentStage from './components/SegmentStage';
import IntervalSegmentMode from './components/IntervalSegmentMode';
import {
  STX_BODY_CLASS,
  STX_CODE_ORDER_CLASS,
  STX_MAIN_ORDER_CLASS,
  STX_PAGE_CLASS,
  STX_RAIL_ORDER_CLASS,
} from './stxStyles';

export default function SegmentTreePage() {
  useSegmentTree();
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const t = useT();
  const [pageMode, setPageMode] = useState<'interval' | 'array'>(() => {
    const params = new URLSearchParams(location.search);
    const explicit = params.get('pageMode');
    if (explicit === 'array') return 'array';
    if (explicit === 'interval') return 'interval';
    if (params.has('tree') || params.has('operation') || params.has('mode')) {
      return params.get('mode') === 'interval' ? 'interval' : 'array';
    }
    return 'interval';
  });

  const arrayDraft = useSegmentTreeStore((state) => state.arrayDraft);
  const argsDraft = useSegmentTreeStore((state) => state.argsDraft);
  const deltaDraft = useSegmentTreeStore((state) => state.deltaDraft);
  const values = useSegmentTreeStore((state) => state.values);
  const tree = useSegmentTreeStore((state) => state.tree);
  const steps = useSegmentTreeStore((state) => state.steps);
  const stepIdx = useSegmentTreeStore((state) => state.stepIdx);
  const playing = useSegmentTreeStore((state) => state.playing);
  const speed = useSegmentTreeStore((state) => state.speed);
  const operation = useSegmentTreeStore((state) => state.operation);
  const updateType = useSegmentTreeStore((state) => state.updateType);
  const mode = useSegmentTreeStore((state) => state.mode);
  const lazyOn = useSegmentTreeStore((state) => state.lazyOn);
  const compare = useSegmentTreeStore((state) => state.compare);
  const runContext = useSegmentTreeStore((state) => state.runContext);
  const urlStateActive = useSegmentTreeStore((state) => state.urlStateActive);
  const notice = useSegmentTreeStore((state) => state.notice);

  const urlStateInitialized = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('pageMode') === 'interval' || (params.get('pageMode') !== 'array' && params.has('intervals') && params.get('mode') === 'interval')) {
      return;
    }
    const store = useSegmentTreeStore.getState();
    const parsed = parseSegmentTreeUrlState(location.search);
    if (parsed.kind === 'state') {
      store.restoreUrlState(parsed.state);
    } else if (params.get('pageMode') === 'array' || params.has('tree') || parsed.kind === 'invalid') {
      useSegmentTreeStore.setState(useSegmentTreeStore.getInitialState(), true);
    }
    urlStateInitialized.current = true;
  }, [location.search]);

  useEffect(() => {
    const params = new URL(window.location.href).searchParams;
    if (pageMode === 'interval' || params.get('pageMode') === 'interval') return;
    if (!urlStateInitialized.current || !urlStateActive) return;
    const state = useSegmentTreeStore.getState();
    const url = new URL(window.location.href);
    const ctx = state.runContext;
    const link: SegmentTreeUrlState | null = state.tree && ctx
      ? {
        baseValues: ctx.baseValues,
        baseTags: ctx.baseTags,
        runOperation: ctx.operation,
        runUpdateType: ctx.updateType,
        operation: state.operation,
        updateType: state.updateType,
        mode: state.mode,
        lazy: state.lazyOn,
        query: ctx.query,
        point: ctx.point,
        range: ctx.range,
        speed: speedToSegmentLink(state.speed),
        argsDraft: state.argsDraft,
        deltaDraft: state.deltaDraft,
        stepIndex: state.stepIdx,
      }
      : null;
    writeSegmentTreeUrlState(url.searchParams, link);
    url.searchParams.set('pageMode', 'array');
    window.history.replaceState(
      window.history.state,
      '',
      `${url.pathname}${url.search}${url.hash}`,
    );
  }, [
    urlStateActive,
    tree,
    runContext,
    stepIdx,
    steps,
    speed,
    argsDraft,
    deltaDraft,
    operation,
    updateType,
    mode,
    lazyOn,
    pageMode,
  ]);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('pageMode', pageMode);
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  }, [pageMode]);

  const step = stepIdx >= 0 && steps[stepIdx] ? steps[stepIdx] : null;
  const snapshot = step ? step.snapshot : tree;
  const workbenchStep = step
    ? { codeTrace: step.codeTrace, msg: t(step.msgKey, step.msgParams ?? {}) }
    : null;

  return (
    <div className={STX_PAGE_CLASS}>
      <SegmentHeader />
      <div className="flex flex-wrap gap-2 rounded-md border border-border bg-surface p-2" role="group" aria-label={t('segmentTree:visualizer.pageMode')}>
        <button type="button" aria-pressed={pageMode === 'interval'} onClick={() => setPageMode('interval')} className={pageMode === 'interval' ? 'rounded-sm bg-accent px-3 py-2 text-[12px] font-bold text-accent-ink' : 'rounded-sm px-3 py-2 text-[12px] font-bold text-text-muted'}>
          {t('segmentTree:visualizer.pageModes.interval')}
        </button>
        <button type="button" aria-pressed={pageMode === 'array'} onClick={() => setPageMode('array')} className={pageMode === 'array' ? 'rounded-sm bg-accent px-3 py-2 text-[12px] font-bold text-accent-ink' : 'rounded-sm px-3 py-2 text-[12px] font-bold text-text-muted'}>
          {t('segmentTree:visualizer.pageModes.array')}
        </button>
      </div>

      <IntervalSegmentMode hidden={pageMode !== 'interval'} onPageModeChange={setPageMode} />

      <div hidden={pageMode !== 'array'} className="flex flex-col gap-4">
        <PlaybackDock
        namespace="segmentTree:visualizer"
        stepIndex={stepIdx}
        totalSteps={steps.length}
        isPlaying={playing}
        speed={speed}
        onToggle={() => useSegmentTreeStore.getState().togglePlay()}
        onPrev={() => useSegmentTreeStore.getState().prev()}
        onNext={() => useSegmentTreeStore.getState().next()}
        onSeek={(index) => useSegmentTreeStore.getState().seek(index)}
        onReset={() => useSegmentTreeStore.getState().resetPlayback()}
        onSpeedChange={(next) => useSegmentTreeStore.getState().setSpeed(next)}
        />

        <div className={STX_BODY_CLASS}>
          <div className={STX_RAIL_ORDER_CLASS}>
            <SegmentRail
            arrayDraft={arrayDraft}
            argsDraft={argsDraft}
            deltaDraft={deltaDraft}
            notice={notice}
            operation={operation}
            updateType={updateType}
            mode={mode}
            lazyOn={lazyOn}
            values={values}
            onArrayDraftChange={(text) => useSegmentTreeStore.getState().setArrayDraft(text)}
            onArgsDraftChange={(text) => useSegmentTreeStore.getState().setArgsDraft(text)}
            onDeltaDraftChange={(text) => useSegmentTreeStore.getState().setDeltaDraft(text)}
            onModeChange={(next) => useSegmentTreeStore.getState().setMode(next)}
            onOperationChange={(next) => useSegmentTreeStore.getState().setOperation(next)}
            onUpdateTypeChange={(next) => useSegmentTreeStore.getState().setUpdateType(next)}
            onLazyChange={(next) => useSegmentTreeStore.getState().setLazy(next)}
            onRun={() => useSegmentTreeStore.getState().run()}
            onSample={() => useSegmentTreeStore.getState().runSample()}
            onClear={() => useSegmentTreeStore.getState().clearAll()}
            />
          </div>

          <div className={STX_MAIN_ORDER_CLASS}>
            <SegmentStage
            snapshot={snapshot}
            step={step}
            mode={mode}
            compare={compare}
            lazyOn={lazyOn}
            speed={speed}
            reduceMotion={Boolean(reduceMotion)}
            />
          </div>

          <div className={STX_CODE_ORDER_CLASS}>
            <AdvancedCodeWorkbench
            structure="segmentTree"
            activeStep={workbenchStep}
            executionSteps={steps}
            stepIndex={stepIdx}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
