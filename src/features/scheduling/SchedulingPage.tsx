// @ts-check

// ── CPU scheduling page ─────────────────────────────────────────────────────
// Composition only: the store owns state, `useScheduling` owns the timer and
// the URL, and every visual/editor piece is a props-only component.

import { useMemo } from 'react';
import { getAlgorithm } from '@/application/AlgorithmRegistry';
import ProcessTraceTable from '../../components/scheduling/ProcessTraceTable';
import { stepText } from '../../i18n/stepText';
import { useT } from '../../hooks/useT';
import AlgorithmTabs from './components/AlgorithmTabs';
import InfoPanel from './components/InfoPanel';
import MetricsPanel from './components/MetricsPanel';
import ProcessEditor from './components/ProcessEditor';
import SceneStage from './components/SceneStage';
import SchedulingHeader from './components/SchedulingHeader';
import WorkloadControls from './components/WorkloadControls';
import { SCHEDULER_IDS } from './engine/index';
import type { SchedulingMetrics } from './engine/index';
import {
  selectActiveDraft,
  selectActiveInput,
  selectStep,
  selectSteps,
  useSchedulingStore,
} from './schedulingStore';
import { useScheduling } from './useScheduling';
import { SCHED_COLUMN_CLASS, SCHED_PAGE_CLASS, SCHED_TOOLBAR_CLASS, SCHED_WORKSPACE_CLASS } from './schedStyles';

const EMPTY_METRICS: Readonly<SchedulingMetrics> = Object.freeze({
  avgWaiting: 0,
  avgTurnaround: 0,
  avgResponse: 0,
  cpuUtilization: 0,
  throughput: 0,
  contextSwitches: 0,
  totalTime: 0,
  busyTime: 0,
});

export default function SchedulingPage() {
  const t = useT('scheduling');
  const { goToAlgo } = useScheduling();

  const algoId = useSchedulingStore((state) => state.algoId);
  const steps = useSchedulingStore(selectSteps);
  const activeStep = useSchedulingStore(selectStep);
  const activeInput = useSchedulingStore(selectActiveInput);
  const activeDraft = useSchedulingStore(selectActiveDraft);
  const stepIdx = useSchedulingStore((state) => state.stepIdx);
  const playing = useSchedulingStore((state) => state.playing);
  const speed = useSchedulingStore((state) => state.speed);
  const processCount = useSchedulingStore((state) => state.processCount);
  const processCounts = useSchedulingStore((state) => state.processCounts);
  const maxProcesses = useSchedulingStore((state) => state.maxProcesses);
  const editorOpen = useSchedulingStore((state) => state.editorOpen);
  const inputError = useSchedulingStore((state) => state.inputError);
  const selectedPid = useSchedulingStore((state) => state.selectedPid);
  const lang = useSchedulingStore((state) => state.lang);
  const infoTab = useSchedulingStore((state) => state.infoTab);
  const viewMode = useSchedulingStore((state) => state.viewMode);
  const threeDNotice = useSchedulingStore((state) => state.threeDNotice);

  const setProcessCount = useSchedulingStore((state) => state.setProcessCount);
  const randomize = useSchedulingStore((state) => state.randomize);
  const toggleEditor = useSchedulingStore((state) => state.toggleEditor);
  const setRowField = useSchedulingStore((state) => state.setRowField);
  const addProcess = useSchedulingStore((state) => state.addProcess);
  const removeProcess = useSchedulingStore((state) => state.removeProcess);
  const setDraftOption = useSchedulingStore((state) => state.setDraftOption);
  const setPreemptive = useSchedulingStore((state) => state.setPreemptive);
  const applyDraft = useSchedulingStore((state) => state.applyDraft);
  const togglePlay = useSchedulingStore((state) => state.togglePlay);
  const next = useSchedulingStore((state) => state.next);
  const prev = useSchedulingStore((state) => state.prev);
  const seek = useSchedulingStore((state) => state.seek);
  const resetPlayback = useSchedulingStore((state) => state.resetPlayback);
  const setSpeed = useSchedulingStore((state) => state.setSpeed);
  const selectPid = useSchedulingStore((state) => state.selectPid);
  const setLang = useSchedulingStore((state) => state.setLang);
  const setInfoTab = useSchedulingStore((state) => state.setInfoTab);
  const setViewMode = useSchedulingStore((state) => state.setViewMode);
  const setThreeDNotice = useSchedulingStore((state) => state.setThreeDNotice);

  const totalSteps = steps.length;
  const finalStep = steps[steps.length - 1] ?? activeStep;
  const sched = activeStep?.sched ?? null;
  const fullGantt = finalStep?.sched?.gantt ?? [];
  const metrics = sched?.metrics ?? EMPTY_METRICS;
  const phase = sched?.phase ?? 'init';

  const metadata = getAlgorithm(algoId);
  const explanation = metadata?.explanation;
  const complexity = metadata?.complexity;

  const codeByLang = useMemo(() => {
    if (!metadata?.codeSnippets) return null;
    return Object.fromEntries(
      Object.entries(metadata.codeSnippets).map(([key, lines]) => [key, (Array.isArray(lines) ? lines.join('\n') : String(lines ?? ""))]),
    );
  }, [metadata]);

  const activeLine = activeStep?.codeLines?.[lang] ?? activeStep?.codeLine ?? -1;
  const narration = activeStep ? stepText(activeStep) : '';
  const errorText = inputError ? t(inputError.key, inputError.params) : '';

  const tracePanel = (
    <ProcessTraceTable
      processes={sched?.processes ?? []}
      highlightPid={sched?.highlightPid ?? null}
      runningPid={sched?.runningPid ?? null}
      metrics={metrics}
      algoId={algoId}
      selectedPid={selectedPid}
      onSelectPid={selectPid}
    />
  );

  return (
    <div className={SCHED_PAGE_CLASS}>
      <SchedulingHeader
        title={t(`algos.${algoId}.fullName`)}
        description={t(`algos.${algoId}.shortDesc`)}
        phase={phase}
        narration={narration}
        formulaHint={sched?.formulaHint ?? ''}
      />

      <section className={SCHED_TOOLBAR_CLASS} aria-label={t('controls.algorithm')}>
        <AlgorithmTabs ids={SCHEDULER_IDS} activeId={algoId} onSelect={goToAlgo} />

        <WorkloadControls
          stepIdx={stepIdx}
          totalSteps={totalSteps}
          isPlaying={playing}
          speed={speed}
          onToggle={togglePlay}
          onPrev={prev}
          onNext={next}
          onSeek={seek}
          onReset={resetPlayback}
          onSpeedChange={setSpeed}
          algoId={algoId}
          draft={activeDraft}
          processCount={processCount}
          processCounts={processCounts}
          preemptive={Boolean(activeInput.preemptive)}
          onRandom={() => randomize()}
          onProcessCountChange={setProcessCount}
          onQuantumChange={(raw) => setDraftOption('quantum', raw)}
          onMlfqChange={(field, raw) => setDraftOption(field, raw)}
          onPreemptiveChange={setPreemptive}
          editorOpen={editorOpen}
          onToggleEditor={toggleEditor}
        />

        {editorOpen && (
          <ProcessEditor
            draft={activeDraft}
            algoId={algoId}
            errorText={errorText}
            maxProcesses={maxProcesses}
            onField={setRowField}
            onAdd={addProcess}
            onRemove={removeProcess}
            onApply={(event) => {
              event.preventDefault();
              applyDraft();
            }}
          />
        )}
      </section>

      <div className={SCHED_WORKSPACE_CLASS}>
        <main className={SCHED_COLUMN_CLASS}>
          <MetricsPanel sched={sched} metrics={metrics} phase={phase} />

          <SceneStage
            sceneStep={activeStep}
            schedulerId={algoId}
            viewMode={viewMode}
            onViewMode={setViewMode}
            notice={threeDNotice}
            onNotice={setThreeDNotice}
            gantt={sched?.gantt ?? []}
            fullGantt={fullGantt}
            runningPid={sched?.runningPid ?? null}
            currentTime={sched?.time ?? 0}
            stepIdx={stepIdx}
            totalSteps={totalSteps}
            readyQueues={sched?.readyQueues ?? []}
            activeQueueLevel={sched?.activeQueueLevel ?? null}
            processes={sched?.processes ?? []}
            phase={phase}
            selectedPid={selectedPid}
            onSelectPid={selectPid}
            onScrub={seek}
            onContextLost={() => {
              setViewMode('2d');
              setThreeDNotice({ key: 'visualizer.notice.contextLost', retry: true });
            }}
            onRetry={() => setViewMode('3d')}
            tracePanel={tracePanel}
          />
        </main>

        <InfoPanel
          codeByLang={codeByLang}
          activeLine={activeLine}
          lang={lang}
          onLangChange={setLang}
          explanation={explanation}
          complexity={complexity}
          algoId={algoId}
          infoTab={infoTab}
          onInfoTab={setInfoTab}
          processes={activeInput.processes}
          quantum={activeInput.quantum ?? 4}
          preemptive={Boolean(activeInput.preemptive)}
          onSelectAlgo={goToAlgo}
        />
      </div>
    </div>
  );
}
