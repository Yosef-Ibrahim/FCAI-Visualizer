// @ts-check

import type { FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useT } from '../../../hooks/useT';
import type { Draft, DraftRow } from '../utils/input';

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
    <form className="sched-editor-drawer" onSubmit={onApply} noValidate>
      <div className="sched-editor-head">
        <strong>{t('controls.workload')}</strong>
        <span className="sched-editor-count ltr-keep">
          {t('controls.workloadCount', { count: draft.rows.length })}
        </span>
        {showPriorityCol && <span className="sched-editor-note">{t('controls.priorityHint')}</span>}
        {algoId === 'mlfq' && <span className="sched-editor-note">{t('controls.mlfqQ2Note')}</span>}
      </div>

      <div className="sched-editor-chips ltr-keep">
        {draft.rows.map((row, idx) => (
          <div key={`${row.pid}-${idx}`} className="sched-editor-card">
            <div className="sched-editor-card-top">
              <span className="sched-editor-pid">{row.pid}</span>
              <button
                type="button"
                className="sched-row-remove"
                onClick={() => onRemove(idx)}
                aria-label={t('controls.removeProcess', { pid: row.pid })}
                aria-disabled={draft.rows.length <= 1}
              >
                <Trash2 size={13} />
              </button>
            </div>

            <div className="sched-editor-fields">
              <label>
                <span>{t('controls.colArrival')}</span>
                <input
                  type="number"
                  min={0}
                  max={200}
                  step={1}
                  className="sched-cell-input"
                  value={row.arrival}
                  onChange={(event) => onField(idx, 'arrival', event.target.value)}
                />
              </label>
              <label>
                <span>{t('controls.colBurst')}</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  className="sched-cell-input"
                  value={row.burst}
                  onChange={(event) => onField(idx, 'burst', event.target.value)}
                />
              </label>
              {showPriorityCol && (
                <label>
                  <span>{t('controls.colPriority')}</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    step={1}
                    className="sched-cell-input"
                    value={row.priority}
                    onChange={(event) => onField(idx, 'priority', event.target.value)}
                  />
                </label>
              )}
              {showQueueCol && (
                <label>
                  <span>{t('controls.colQueue')}</span>
                  <select
                    className="sched-cell-input"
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

      {errorText && <p className="sched-error-msg" role="alert">{errorText}</p>}

      <div className="sched-editor-footer">
        <button
          type="button"
          className="sched-btn"
          onClick={onAdd}
          aria-disabled={draft.rows.length >= maxProcesses}
        >
          <Plus size={14} />
          <span>{t('controls.addProcess')}</span>
        </button>
        <button type="submit" className="sched-btn sched-btn--primary">
          {t('controls.applyWorkload')}
        </button>
      </div>
    </form>
  );
}
