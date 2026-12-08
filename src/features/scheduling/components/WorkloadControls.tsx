// @ts-check

import { Shuffle, SlidersHorizontal, X } from 'lucide-react';
import PlaybackDock from '@/components/shared/PlaybackDock';
import { useT } from '../../../hooks/useT';
import type { Draft } from '../utils/input';
import {
  SCHED_CTRL_CLUSTER_CLASS,
  SCHED_CTRL_DIVIDER_CLASS,
  SCHED_INLINE_FIELD_CLASS,
  SCHED_NUM_INPUT_CLASS,
  SCHED_PLAYBACK_ROW_CLASS,
  SCHED_SEG_INLINE_CLASS,
  SCHED_SELECT_CLASS,
  SCHED_TOOLBAR_CONTROLS_CLASS,
  schedBtnClass,
  schedSegBtnClass,
} from '../schedStyles';

export interface WorkloadControlsProps {
  stepIdx: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  onToggle: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (index: number) => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  algoId: string;
  draft: Draft;
  processCount: number;
  processCounts: readonly number[];
  preemptive: boolean;
  onRandom: () => void;
  onProcessCountChange: (count: number) => void;
  onQuantumChange: (raw: string) => void;
  onMlfqChange: (field: 'mlfqQ0' | 'mlfqQ1', raw: string) => void;
  onPreemptiveChange: (preemptive: boolean) => void;
  editorOpen: boolean;
  onToggleEditor: () => void;
}

/**
 * Playback dock plus the workload controls. Playback sits above the stage, in
 * the same position as the Sorting page controls.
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
}: WorkloadControlsProps) {
  const t = useT('scheduling');

  return (
    <div className={SCHED_TOOLBAR_CONTROLS_CLASS}>
      <div className={SCHED_PLAYBACK_ROW_CLASS}>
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

      <div className={SCHED_CTRL_DIVIDER_CLASS} aria-hidden="true" />

      <div className={SCHED_CTRL_CLUSTER_CLASS}>
        <button type="button" className={schedBtnClass('accent')} onClick={onRandom}>
          <Shuffle size={15} />
          <span>{t('controls.generateRandom')}</span>
        </button>

        <label className={SCHED_INLINE_FIELD_CLASS}>
          <span>{t('controls.processCount')}</span>
          <select
            className={SCHED_SELECT_CLASS}
            value={processCount}
            onChange={(event) => onProcessCountChange(Number(event.target.value))}
          >
            {processCounts.map((count) => (
              <option key={count} value={count}>{count}</option>
            ))}
          </select>
        </label>

        {(algoId === 'round-robin' || algoId === 'mlq') && (
          <label className={SCHED_INLINE_FIELD_CLASS}>
            <span>{t('controls.quantum')}</span>
            <input
              type="number"
              min={1}
              max={30}
              step={1}
              className={`${SCHED_NUM_INPUT_CLASS} ltr-keep`}
              value={draft.quantum}
              onChange={(event) => onQuantumChange(event.target.value)}
            />
          </label>
        )}

        {algoId === 'mlfq' && (
          <>
            <label className={SCHED_INLINE_FIELD_CLASS}>
              <span>{t('controls.mlfqQ0')}</span>
              <input
                type="number"
                min={1}
                max={30}
                step={1}
                className={`${SCHED_NUM_INPUT_CLASS} ltr-keep`}
                value={draft.mlfqQ0}
                onChange={(event) => onMlfqChange('mlfqQ0', event.target.value)}
              />
            </label>
            <label className={SCHED_INLINE_FIELD_CLASS}>
              <span>{t('controls.mlfqQ1')}</span>
              <input
                type="number"
                min={1}
                max={30}
                step={1}
                className={`${SCHED_NUM_INPUT_CLASS} ltr-keep`}
                value={draft.mlfqQ1}
                onChange={(event) => onMlfqChange('mlfqQ1', event.target.value)}
              />
            </label>
          </>
        )}

        {algoId === 'priority' && (
          <div className={SCHED_SEG_INLINE_CLASS} role="group" aria-label={t('controls.priorityMode')}>
            <button
              type="button"
              className={schedSegBtnClass(!preemptive)}
              aria-pressed={!preemptive}
              onClick={() => onPreemptiveChange(false)}
            >
              {t('controls.nonPreemptive')}
            </button>
            <button
              type="button"
              className={schedSegBtnClass(preemptive)}
              aria-pressed={preemptive}
              onClick={() => onPreemptiveChange(true)}
            >
              {t('controls.preemptive')}
            </button>
          </div>
        )}

        <button
          type="button"
          className={schedBtnClass(editorOpen ? 'active' : undefined)}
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
