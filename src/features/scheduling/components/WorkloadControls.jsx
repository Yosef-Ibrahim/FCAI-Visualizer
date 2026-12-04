// @ts-check

import { Shuffle, SlidersHorizontal, X } from 'lucide-react';
import PlaybackDock from '@/components/shared/PlaybackDock';
import { useT } from '../../../hooks/useT';

/**
 * Playback dock plus the workload controls. Playback sits above the stage, in
 * the same position as the Sorting page controls.
 *
 * @param {{
 *   stepIdx: number,
 *   totalSteps: number,
 *   isPlaying: boolean,
 *   speed: number,
 *   onToggle: () => void,
 *   onPrev: () => void,
 *   onNext: () => void,
 *   onSeek: (index: number) => void,
 *   onReset: () => void,
 *   onSpeedChange: (speed: number) => void,
 *   algoId: string,
 *   draft: import('../utils/input.js').Draft,
 *   processCount: number,
 *   processCounts: readonly number[],
 *   preemptive: boolean,
 *   onRandom: () => void,
 *   onProcessCountChange: (count: number) => void,
 *   onQuantumChange: (raw: string) => void,
 *   onMlfqChange: (field: 'mlfqQ0' | 'mlfqQ1', raw: string) => void,
 *   onPreemptiveChange: (preemptive: boolean) => void,
 *   editorOpen: boolean,
 *   onToggleEditor: () => void,
 * }} props
 */
export default function WorkloadControls({
  stepIdx,
  totalSteps,
  isPlaying,
  speed,
  onToggle,
  onPrev,
  onNext,
  onSeek,
  onReset,
  onSpeedChange,
  algoId,
  draft,
  processCount,
  processCounts,
  preemptive,
  onRandom,
  onProcessCountChange,
  onQuantumChange,
  onMlfqChange,
  onPreemptiveChange,
  editorOpen,
  onToggleEditor,
}) {
  const t = useT('scheduling');

  return (
    <div className="sched-toolbar-controls">
      <div className="sched-playback-row">
        <PlaybackDock
          namespace="scheduling:visualizer"
          stepIndex={stepIdx}
          totalSteps={totalSteps}
          isPlaying={isPlaying}
          speed={speed}
          onToggle={onToggle}
          onPrev={onPrev}
          onNext={onNext}
          onSeek={onSeek}
          onReset={onReset}
          onSpeedChange={onSpeedChange}
        />
      </div>

      <div className="sched-ctrl-divider" aria-hidden="true" />

      <div className="sched-ctrl-cluster">
        <button type="button" className="sched-btn sched-btn--accent" onClick={onRandom}>
          <Shuffle size={15} />
          <span>{t('controls.generateRandom')}</span>
        </button>

        <label className="sched-inline-field">
          <span>{t('controls.processCount')}</span>
          <select
            className="sched-select"
            value={processCount}
            onChange={(event) => onProcessCountChange(Number(event.target.value))}
          >
            {processCounts.map((count) => (
              <option key={count} value={count}>{count}</option>
            ))}
          </select>
        </label>

        {(algoId === 'round-robin' || algoId === 'mlq') && (
          <label className="sched-inline-field">
            <span>{t('controls.quantum')}</span>
            <input
              type="number"
              min={1}
              max={30}
              step={1}
              className="sched-num-input ltr-keep"
              value={draft.quantum}
              onChange={(event) => onQuantumChange(event.target.value)}
            />
          </label>
        )}

        {algoId === 'mlfq' && (
          <>
            <label className="sched-inline-field">
              <span>{t('controls.mlfqQ0')}</span>
              <input
                type="number"
                min={1}
                max={30}
                step={1}
                className="sched-num-input ltr-keep"
                value={draft.mlfqQ0}
                onChange={(event) => onMlfqChange('mlfqQ0', event.target.value)}
              />
            </label>
            <label className="sched-inline-field">
              <span>{t('controls.mlfqQ1')}</span>
              <input
                type="number"
                min={1}
                max={30}
                step={1}
                className="sched-num-input ltr-keep"
                value={draft.mlfqQ1}
                onChange={(event) => onMlfqChange('mlfqQ1', event.target.value)}
              />
            </label>
          </>
        )}

        {algoId === 'priority' && (
          <div className="sched-seg-inline" role="group" aria-label={t('controls.priorityMode')}>
            <button
              type="button"
              className={`sched-seg-btn${!preemptive ? ' is-active' : ''}`}
              aria-pressed={!preemptive}
              onClick={() => onPreemptiveChange(false)}
            >
              {t('controls.nonPreemptive')}
            </button>
            <button
              type="button"
              className={`sched-seg-btn${preemptive ? ' is-active' : ''}`}
              aria-pressed={preemptive}
              onClick={() => onPreemptiveChange(true)}
            >
              {t('controls.preemptive')}
            </button>
          </div>
        )}

        <button
          type="button"
          className={`sched-btn${editorOpen ? ' is-active' : ''}`}
          aria-expanded={editorOpen}
          onClick={onToggleEditor}
        >
          {editorOpen ? <X size={15} /> : <SlidersHorizontal size={15} />}
          <span>{editorOpen ? t('controls.closeEditor') : t('controls.editWorkload')}</span>
        </button>
      </div>
    </div>
  );
}
