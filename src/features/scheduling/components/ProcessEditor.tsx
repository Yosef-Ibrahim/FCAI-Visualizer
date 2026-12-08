// @ts-check

import type { FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useT } from '../../../hooks/useT';
import type { Draft, DraftRow } from '../utils/input';
import {
  SCHED_CELL_INPUT_CLASS,
  SCHED_EDITOR_CARD_CLASS,
  SCHED_EDITOR_CARD_TOP_CLASS,
  SCHED_EDITOR_CHIPS_CLASS,
  SCHED_EDITOR_COUNT_CLASS,
  SCHED_EDITOR_DRAWER_CLASS,
  SCHED_EDITOR_FIELD_LABEL_CLASS,
  SCHED_EDITOR_FIELDS_CLASS,
  SCHED_EDITOR_FOOTER_CLASS,
  SCHED_EDITOR_HEAD_CLASS,
  SCHED_EDITOR_NOTE_CLASS,
  SCHED_EDITOR_PID_CLASS,
  SCHED_ERROR_MSG_CLASS,
  SCHED_ROW_REMOVE_CLASS,
  schedBtnClass,
} from '../schedStyles';

export interface ProcessEditorProps {
  draft: Draft;
  algoId: string;
  errorText: string;
  maxProcesses: number;
  onField: (rowIdx: number, field: keyof DraftRow, value: string | number) => void;
  onAdd: () => void;
  onRemove: (rowIdx: number) => void;
  onApply: (event: FormEvent<HTMLFormElement>) => void;
}

/**
 * Collapsible workload editor. Drafts are strings so partial typing stays
 * possible; validation happens when the form is submitted.
 */
export default function ProcessEditor({
  draft,
  algoId,
  errorText,
  maxProcesses,
  onField,
  onAdd,
  onRemove,
  onApply,
}: ProcessEditorProps) {
  const t = useT('scheduling');
  const showPriorityCol = algoId === 'priority';
  const showQueueCol = algoId === 'mlq';

  return (
    <form className={SCHED_EDITOR_DRAWER_CLASS} onSubmit={onApply} noValidate>
      <div className={SCHED_EDITOR_HEAD_CLASS}>
        <strong>{t('controls.workload')}</strong>
        <span className={`${SCHED_EDITOR_COUNT_CLASS} ltr-keep`}>
          {t('controls.workloadCount', { count: draft.rows.length })}
        </span>
        {showPriorityCol && <span className={SCHED_EDITOR_NOTE_CLASS}>{t('controls.priorityHint')}</span>}
        {algoId === 'mlfq' && <span className={SCHED_EDITOR_NOTE_CLASS}>{t('controls.mlfqQ2Note')}</span>}
      </div>

      <div className={`${SCHED_EDITOR_CHIPS_CLASS} ltr-keep`}>
        {draft.rows.map((row, idx) => (
          <div key={`${row.pid}-${idx}`} className={SCHED_EDITOR_CARD_CLASS}>
            <div className={SCHED_EDITOR_CARD_TOP_CLASS}>
              <span className={SCHED_EDITOR_PID_CLASS}>{row.pid}</span>
              <button
                type="button"
                className={SCHED_ROW_REMOVE_CLASS}
                onClick={() => onRemove(idx)}
                aria-label={t('controls.removeProcess', { pid: row.pid })}
                aria-disabled={draft.rows.length <= 1}
              >
                <Trash2 size={13} />
              </button>
            </div>

            <div className={SCHED_EDITOR_FIELDS_CLASS}>
              <label className={SCHED_EDITOR_FIELD_LABEL_CLASS}>
                <span>{t('controls.colArrival')}</span>
                <input
                  type="number"
                  min={0}
                  max={200}
                  step={1}
                  className={SCHED_CELL_INPUT_CLASS}
                  value={row.arrival}
                  onChange={(event) => onField(idx, 'arrival', event.target.value)}
                />
              </label>
              <label className={SCHED_EDITOR_FIELD_LABEL_CLASS}>
                <span>{t('controls.colBurst')}</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  className={SCHED_CELL_INPUT_CLASS}
                  value={row.burst}
                  onChange={(event) => onField(idx, 'burst', event.target.value)}
                />
              </label>
              {showPriorityCol && (
                <label className={SCHED_EDITOR_FIELD_LABEL_CLASS}>
                  <span>{t('controls.colPriority')}</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    step={1}
                    className={SCHED_CELL_INPUT_CLASS}
                    value={row.priority}
                    onChange={(event) => onField(idx, 'priority', event.target.value)}
                  />
                </label>
              )}
              {showQueueCol && (
                <label className={SCHED_EDITOR_FIELD_LABEL_CLASS}>
                  <span>{t('controls.colQueue')}</span>
                  <select
                    className={SCHED_CELL_INPUT_CLASS}
                    value={row.queue}
                    onChange={(event) => onField(idx, 'queue', Number(event.target.value))}
                  >
                    <option value={0}>{t('controls.queueFg')}</option>
                    <option value={1}>{t('controls.queueBg')}</option>
                  </select>
                </label>
              )}
            </div>
          </div>
        ))}
      </div>

      {errorText && <p className={SCHED_ERROR_MSG_CLASS} role="alert">{errorText}</p>}

      <div className={SCHED_EDITOR_FOOTER_CLASS}>
        <button
          type="button"
          className={schedBtnClass()}
          onClick={onAdd}
          aria-disabled={draft.rows.length >= maxProcesses}
        >
          <Plus size={14} />
          <span>{t('controls.addProcess')}</span>
        </button>
        <button type="submit" className={schedBtnClass('primary')}>
          {t('controls.applyWorkload')}
        </button>
      </div>
    </form>
  );
}
