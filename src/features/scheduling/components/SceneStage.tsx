// @ts-check

import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import GanttChartView from '../../../components/scheduling/GanttChartView';
import ReadyQueueView from '../../../components/scheduling/ReadyQueueView';
import { useT } from '../../../hooks/useT';
import type { GanttSlice, ProcessSnapshot, ReadyQueueSnapshot } from '../engine/index';
import type { ThreeDNotice } from '../schedulingStore';
import { getProcColorHex } from '../utils/procColor';
import { toSceneModel } from '../utils/toSceneModel';
import type { SceneStepInput } from '../utils/toSceneModel';
import { prefersReducedMotion, supportsWebGL } from '../utils/capabilities';
import type { ViewMode } from '../utils/capabilities';
import type { ThemeMode } from './scene3d/sceneTheme';

const SchedulerScene = lazy(() => import('./scene3d/SchedulerScene'));

function useThemeMode(): ThemeMode {
  const [mode, setMode] = useState<ThemeMode>(() => (
    typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light'
      ? 'light'
      : 'dark'
  ));

  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return undefined;
    const root = document.documentElement;
    const observer = new MutationObserver(() => {
      setMode(root.dataset.theme === 'light' ? 'light' : 'dark');
    });
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  return mode;
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(query.matches);
    query.addEventListener?.('change', onChange);
    return () => query.removeEventListener?.('change', onChange);
  }, []);

  return reduced;
}

export interface SceneStageProps {
  sceneStep: SceneStepInput;
  schedulerId: string;
  viewMode: ViewMode;
  onViewMode: (mode: ViewMode) => void;
  notice: ThreeDNotice | null;
  onNotice: (notice: ThreeDNotice | null) => void;
  gantt: GanttSlice[];
  fullGantt: GanttSlice[];
  runningPid: string | null;
  currentTime: number;
  stepIdx: number;
  totalSteps: number;
  readyQueues: ReadyQueueSnapshot[];
  activeQueueLevel: number | null;
  processes: ProcessSnapshot[];
  phase: string;
  selectedPid: string | null;
  onSelectPid: (pid: string | null) => void;
  onScrub: (index: number) => void;
  onContextLost: () => void;
  onRetry: () => void;
  tracePanel: ReactNode;
}

/**
 * Stage wrapper: the 2D/3D switch, the lazy 3D scene and the always-mounted 2D
 * fallback panels. The 2D Gantt, ready queue and trace stay in the DOM even
 * while the 3D canvas is showing.
 */
export default function SceneStage({
  sceneStep,
  schedulerId,
  viewMode,
  onViewMode,
  notice,
  onNotice,
  gantt,
  fullGantt,
  runningPid,
  currentTime,
  stepIdx,
  totalSteps,
  readyQueues,
  activeQueueLevel,
  processes,
  phase,
  selectedPid,
  onSelectPid,
  onScrub,
  onContextLost,
  onRetry,
  tracePanel,
}: SceneStageProps) {
  const t = useT('scheduling');
  const theme = useThemeMode();
  const reducedMotion = useReducedMotion();
  const [webgl] = useState(() => supportsWebGL());
  const [followTime, setFollowTime] = useState(true);
  const [resetToken, setResetToken] = useState(0);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(() => (
    typeof document === 'undefined' || document.visibilityState !== 'hidden'
  ));
  const containerRef = useRef<HTMLElement | null>(null);

  const use3D = viewMode === '3d' && webgl;
  const model = useMemo(() => toSceneModel(sceneStep, schedulerId), [sceneStep, schedulerId]);
  const totalSpan = useMemo(
    () => (fullGantt ?? []).reduce((max, slice) => Math.max(max, Number(slice?.end) || 0), 0),
    [fullGantt],
  );

  useEffect(() => {
    if (!webgl && viewMode === '3d') {
      onViewMode('2d');
      onNotice({ key: 'visualizer.notice.webgl' });
    }
  }, [webgl, viewMode, onViewMode, onNotice]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || !containerRef.current) return undefined;
    const observer = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.05 },
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onVisibility = () => setTabVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const active = tabVisible && inView;

  const twoDPanels = (
    <>
      <GanttChartView
        gantt={gantt}
        fullGantt={fullGantt}
        runningPid={runningPid}
        currentTime={currentTime}
        algoId={schedulerId}
        stepIdx={stepIdx}
        totalSteps={totalSteps}
        selectedPid={selectedPid}
        onSelectPid={onSelectPid}
        onScrub={onScrub}
      />
      <ReadyQueueView
        runningPid={runningPid}
        activeQueueLevel={activeQueueLevel}
        readyQueues={readyQueues}
        processes={processes}
        phase={phase}
        algoId={schedulerId}
        selectedPid={selectedPid}
        onSelectPid={onSelectPid}
      />
    </>
  );

  const ariaLabel = t('visualizer.sceneAria', {
    time: model.time,
    running: model.running?.pid ?? t('telemetry.idle'),
  });

  return (
    <>
      <section className="sched-card sched-stage-card" aria-label={t('visualizer.stageAria')} ref={containerRef}>
        <div className="sched-card-head sched-stage-head">
          <div>
            <h3 className="sched-card-title">{t('visualizer.stageTitle')}</h3>
            <p className="sched-card-sub">
              {use3D ? t('visualizer.threeDSubtitle') : t('visualizer.twoDSubtitle')}
            </p>
          </div>

          <div className="sched-stage-tools">
            <div className="sched-seg-inline" role="group" aria-label={t('visualizer.viewMode')}>
              <button
                type="button"
                className={`sched-seg-btn${viewMode === '2d' ? ' is-active' : ''}`}
                aria-pressed={viewMode === '2d'}
                onClick={() => onViewMode('2d')}
              >
                {t('visualizer.view2d')}
              </button>
              <button
                type="button"
                className={`sched-seg-btn${use3D ? ' is-active' : ''}`}
                aria-pressed={use3D}
                aria-disabled={!webgl}
                onClick={() => {
                  if (webgl) onViewMode('3d');
                }}
              >
                {t('visualizer.view3d')}
              </button>
            </div>

            {use3D && (
              <>
                <button
                  type="button"
                  className="sched-btn"
                  onClick={() => setResetToken((value) => value + 1)}
                >
                  {t('visualizer.resetView')}
                </button>
                <button
                  type="button"
                  className={`sched-btn${followTime ? ' is-active' : ''}`}
                  aria-pressed={followTime}
                  onClick={() => setFollowTime((value) => !value)}
                >
                  {t('visualizer.followTime')}
                </button>
              </>
            )}
          </div>
        </div>

        {notice && (
          <div className="sched-3d-notice" role="status">
            <span>{t(notice.key)}</span>
            {notice.retry && (
              <button type="button" className="sched-btn" onClick={onRetry}>
                {t('visualizer.retry')}
              </button>
            )}
            <button
              type="button"
              className="sched-icon-btn"
              aria-label={t('visualizer.dismiss')}
              onClick={() => onNotice(null)}
            >
              <X size={14} />
            </button>
          </div>
        )}

        {use3D ? (
          <>
            <div className="sched-scene3d" data-active={active ? 'true' : 'false'}>
              <Suspense fallback={<div className="sched-scene3d-loading">{twoDPanels}</div>}>
                <SchedulerScene
                  model={model}
                  totalSpan={totalSpan}
                  selectedPid={selectedPid}
                  onSelectPid={onSelectPid}
                  followTime={followTime}
                  resetToken={resetToken}
                  frameKey={schedulerId}
                  reducedMotion={reducedMotion}
                  active={active}
                  theme={theme}
                  ariaLabel={ariaLabel}
                  onContextLost={onContextLost}
                />
              </Suspense>
            </div>

            <ul className="sched-scene-legend" aria-label={t('visualizer.legendAria')}>
              {processes.map((proc) => (
                <li key={proc.pid}>
                  <button
                    type="button"
                    className={`sched-scene-legend-item${selectedPid === proc.pid ? ' is-selected' : ''}`}
                    aria-pressed={selectedPid === proc.pid}
                    onClick={() => onSelectPid(proc.pid)}
                  >
                    <span
                      className="sched-scene-swatch"
                      style={{ backgroundColor: getProcColorHex(proc.pid) }}
                      aria-hidden="true"
                    />
                    {proc.pid}
                  </button>
                </li>
              ))}
            </ul>

            <div className="sched-3d-details">
              <ReadyQueueView
                runningPid={runningPid}
                activeQueueLevel={activeQueueLevel}
                readyQueues={readyQueues}
                processes={processes}
                phase={phase}
                algoId={schedulerId}
                selectedPid={selectedPid}
                onSelectPid={onSelectPid}
              />
              {tracePanel}
            </div>
          </>
        ) : (
          twoDPanels
        )}
      </section>

      {!use3D && tracePanel}
    </>
  );
}
