// @ts-check

import { useMemo } from 'react';
import PlaybackDock from '@/components/shared/PlaybackDock';
import { VIZ_BODY_CLASS, VIZ_PAGE_CLASS } from '@/shared/styles/vizShell.js';
import HashCodeDrawer from './components/HashCodeDrawer';
import HashOperationsRail from './components/HashOperationsRail';
import HashStage from './components/HashStage';
import HashingHeader from './components/HashingHeader';
import {
  formatHashFormula,
  getHashCodeByLang,
  getMetrics,
  snapshotBuckets,
} from './engine/index';
import { useHashingStore } from './hashingStore';
import { useHashing } from './useHashing';

/** Code listings the engine ships; anything else falls back to JavaScript. */
const CODE_LANGS = Object.freeze(['js', 'python', 'cpp']);

/**
 * Orchestrates the hashing visualizer. Every piece of data and playback state
 * lives in the store; this page only selects and forwards it.
 */
export default function HashingPage() {
  useHashing();

  const strategy = useHashingStore((state) => state.strategy);
  const table = useHashingStore((state) => state.table);
  const steps = useHashingStore((state) => state.steps);
  const stepIdx = useHashingStore((state) => state.stepIdx);
  const playing = useHashingStore((state) => state.playing);
  const speed = useHashingStore((state) => state.speed);
  const lang = useHashingStore((state) => state.lang);
  const inputDraft = useHashingStore((state) => state.inputDraft);
  const operation = useHashingStore((state) => state.operation);
  const lastOp = useHashingStore((state) => state.lastOp);
  const codeOpen = useHashingStore((state) => state.codeOpen);
  const notice = useHashingStore((state) => state.notice);
  const tableSize = useHashingStore((state) => state.tableSize);

  const step = stepIdx >= 0 && steps[stepIdx] ? steps[stepIdx] : null;
  const buckets = step ? step.buckets : snapshotBuckets(table);
  const metrics = (step ? step.metrics : getMetrics(table)) as { loadFactor?: number; effectiveLoad?: number; [key: string]: unknown };
  const formula = step ? step.formula : formatHashFormula(strategy, null, table.capacity, 0);

  const codeByLang = useMemo(
    () => getHashCodeByLang(strategy, String(step?.op ?? lastOp)),
    [strategy, step?.op, lastOp],
  );
  const effectiveLang = CODE_LANGS.includes(lang) ? lang : 'js';
  const activeLine = (step?.codeLines as Record<string, number> | undefined)?.[effectiveLang] ?? -1;
  const highLoad = (metrics.loadFactor ?? 0) >= 0.7 || (metrics.effectiveLoad ?? 0) >= 0.7;

  return (
    <div className={VIZ_PAGE_CLASS}>
      <HashingHeader
        strategy={strategy}
        onStrategyChange={(next) => useHashingStore.getState().setStrategy(next)}
        tableSize={tableSize}
        onTableSizeChange={(next) => useHashingStore.getState().setTableSize(next)}
        metrics={metrics}
      />

      <PlaybackDock
        namespace="hashing:visualizer"
        stepIndex={stepIdx}
        totalSteps={steps.length}
        isPlaying={playing}
        speed={speed}
        onToggle={() => useHashingStore.getState().togglePlay()}
        onPrev={() => useHashingStore.getState().prev()}
        onNext={() => useHashingStore.getState().next()}
        onSeek={(index) => useHashingStore.getState().seek(index)}
        onReset={() => useHashingStore.getState().resetPlayback()}
        onSpeedChange={(next) => useHashingStore.getState().setSpeed(next)}
      />

      <div className={VIZ_BODY_CLASS}>
        <HashOperationsRail
          operation={operation}
          onOperationChange={(next) => useHashingStore.getState().setOperation(next)}
          draft={inputDraft}
          onDraftChange={(next) => useHashingStore.getState().setDraft(next)}
          onRun={() => useHashingStore.getState().runKeyOperation()}
          onRehash={() => useHashingStore.getState().runRehash()}
          onSample={() => useHashingStore.getState().runSample()}
          onClear={() => useHashingStore.getState().clearTable()}
          notice={notice}
          highLoad={highLoad}
        />

        <HashStage
          strategy={strategy}
          buckets={buckets as import('./engine/table').Bucket[]}
          metrics={metrics}
          formula={String(formula ?? '')}
          step={step}
          onOpenCode={() => useHashingStore.getState().setCodeOpen(true)}
        />
      </div>

      <HashCodeDrawer
        open={codeOpen}
        onOpenChange={(open) => useHashingStore.getState().setCodeOpen(open)}
        codeByLang={codeByLang}
        activeLine={activeLine}
        lang={effectiveLang}
        onLangChange={(next) => useHashingStore.getState().setLang(next)}
      />
    </div>
  );
}
