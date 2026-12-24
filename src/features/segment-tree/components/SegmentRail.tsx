import { Play, RotateCcw, Sparkles } from 'lucide-react';
import { useT } from '../../../hooks/useT';
import {
  MAX_SEGMENT_ELEMENTS,
  SEGMENT_MODES,
  SEGMENT_OPERATIONS,
  SEGMENT_UPDATE_TYPES,
  nextPowerOfTwo,
} from '../engine/segmentTree';
import type { SegmentMode, SegmentOperation, SegmentUpdateType } from '../engine/segmentTree';
import type { SegmentParseError } from '../utils/parsing';
import {
  STX_FACTS_CLASS,
  STX_FACTS_GRID_CLASS,
  STX_FACT_VALUE_CLASS,
  STX_FORM_ACTIONS_CLASS,
  STX_FORM_CLASS,
  STX_HELP_CLASS,
  STX_NOTICE_CLASS,
  STX_RAIL_CLASS,
  STX_RAIL_LABEL_CLASS,
  STX_SEGMENTED_CLASS,
  stxBtnClass,
  stxInputClass,
  stxSegBtnClass,
} from '../stxStyles';

export interface SegmentRailProps {
  arrayDraft: string;
  argsDraft: string;
  deltaDraft: string;
  notice: SegmentParseError | null;
  operation: SegmentOperation;
  updateType: SegmentUpdateType;
  mode: SegmentMode;
  lazyOn: boolean;
  values: number[];
  onArrayDraftChange: (text: string) => void;
  onArgsDraftChange: (text: string) => void;
  onDeltaDraftChange: (text: string) => void;
  onModeChange: (mode: string) => void;
  onOperationChange: (operation: string) => void;
  onUpdateTypeChange: (type: string) => void;
  onLazyChange: (on: boolean) => void;
  onRun: () => void;
  onSample: () => void;
  onClear: () => void;
}

export default function SegmentRail({
  arrayDraft,
  argsDraft,
  deltaDraft,
  notice,
  operation,
  updateType,
  mode,
  lazyOn,
  values,
  onArrayDraftChange,
  onArgsDraftChange,
  onDeltaDraftChange,
  onModeChange,
  onOperationChange,
  onUpdateTypeChange,
  onLazyChange,
  onRun,
  onSample,
  onClear,
}: SegmentRailProps) {
  const tt = useT('segmentTree');
  const t = useT();
  const n = values.length;
  const m = n ? nextPowerOfTwo(n) : 0;
  const isPoint = operation === 'update' && updateType === 'point';
  const showRangeArgs = operation === 'query' || (operation === 'update' && updateType === 'range');
  const showDelta = operation === 'update' && updateType === 'range';

  return (
    <aside className={STX_RAIL_CLASS} aria-label={tt('visualizer.controls')}>
      <form
        className={STX_FORM_CLASS}
        onSubmit={(event) => {
          event.preventDefault();
          onRun();
        }}
      >
        <label className={STX_RAIL_LABEL_CLASS} htmlFor="st-array">{tt('visualizer.arrayLabel')}</label>
        <input
          id="st-array"
          className={stxInputClass(Boolean(notice))}
          type="text"
          inputMode="numeric"
          value={arrayDraft}
          placeholder={tt('visualizer.arrayPlaceholder')}
          aria-invalid={Boolean(notice)}
          aria-describedby={notice ? 'st-input-error' : 'st-array-help'}
          onChange={(event) => onArrayDraftChange(event.target.value)}
        />
        {!notice && (
          <span className={STX_HELP_CLASS} id="st-array-help">
            {tt('visualizer.arrayHelp', { max: MAX_SEGMENT_ELEMENTS })}
          </span>
        )}

        <span className={STX_RAIL_LABEL_CLASS} id="st-mode-label">{tt('visualizer.mode')}</span>
        <div className={STX_SEGMENTED_CLASS} role="group" aria-labelledby="st-mode-label">
          {SEGMENT_MODES.map((id) => (
            <button
              type="button"
              key={id}
              aria-pressed={mode === id}
              className={stxSegBtnClass(mode === id)}
              onClick={() => onModeChange(id)}
            >
              {tt(`visualizer.modes.${id}`)}
            </button>
          ))}
        </div>

        <span className={STX_RAIL_LABEL_CLASS} id="st-operation-label">{tt('visualizer.operation')}</span>
        <div className={STX_SEGMENTED_CLASS} role="group" aria-labelledby="st-operation-label">
          {SEGMENT_OPERATIONS.map((id) => (
            <button
              type="button"
              key={id}
              aria-pressed={operation === id}
              className={stxSegBtnClass(operation === id)}
              onClick={() => onOperationChange(id)}
            >
              {tt(`visualizer.operations.${id}`)}
            </button>
          ))}
        </div>

        {operation === 'update' && (
          <>
            <span className={STX_RAIL_LABEL_CLASS} id="st-update-label">{tt('visualizer.updateType')}</span>
            <div className={STX_SEGMENTED_CLASS} role="group" aria-labelledby="st-update-label">
              {SEGMENT_UPDATE_TYPES.map((id) => (
                <button
                  type="button"
                  key={id}
                  aria-pressed={updateType === id}
                  className={stxSegBtnClass(updateType === id)}
                  onClick={() => onUpdateTypeChange(id)}
                >
                  {tt(`visualizer.updateTypes.${id}`)}
                </button>
              ))}
            </div>
          </>
        )}

        <span className={STX_RAIL_LABEL_CLASS} id="st-lazy-label">{tt('visualizer.lazy')}</span>
        <div className={STX_SEGMENTED_CLASS} role="group" aria-labelledby="st-lazy-label">
          <button
            type="button"
            aria-pressed={!lazyOn}
            className={stxSegBtnClass(!lazyOn)}
            onClick={() => onLazyChange(false)}
          >
            {tt('visualizer.lazyStates.off')}
          </button>
          <button
            type="button"
            aria-pressed={lazyOn}
            className={stxSegBtnClass(lazyOn)}
            onClick={() => onLazyChange(true)}
          >
            {tt('visualizer.lazyStates.on')}
          </button>
        </div>

        {(showRangeArgs || isPoint) && (
          <>
            <label className={STX_RAIL_LABEL_CLASS} htmlFor="st-args">
              {isPoint ? tt('visualizer.argsPoint') : operation === 'query' ? tt('visualizer.argsQuery') : tt('visualizer.argsRange')}
            </label>
            <input
              id="st-args"
              className={stxInputClass(Boolean(notice))}
              type="text"
              inputMode="numeric"
              value={argsDraft}
              placeholder={isPoint ? tt('visualizer.argsPlaceholderPoint') : operation === 'query' ? tt('visualizer.argsPlaceholderQuery') : tt('visualizer.argsPlaceholderRange')}
              aria-invalid={Boolean(notice)}
              aria-describedby={notice ? 'st-input-error' : undefined}
              onChange={(event) => onArgsDraftChange(event.target.value)}
            />
          </>
        )}

        {showDelta && (
          <>
            <label className={STX_RAIL_LABEL_CLASS} htmlFor="st-delta">{tt('visualizer.deltaLabel')}</label>
            <input
              id="st-delta"
              className={stxInputClass(Boolean(notice))}
              type="text"
              inputMode="numeric"
              value={deltaDraft}
              placeholder={tt('visualizer.deltaPlaceholder')}
              aria-invalid={Boolean(notice)}
              aria-describedby={notice ? 'st-input-error' : undefined}
              onChange={(event) => onDeltaDraftChange(event.target.value)}
            />
          </>
        )}

        {notice && (
          <span className={STX_NOTICE_CLASS} id="st-input-error" role="alert">
            {t(notice.key, notice.params ?? {})}
          </span>
        )}

        <div className={STX_FORM_ACTIONS_CLASS}>
          <button type="submit" className={stxBtnClass({ primary: true })}>
            <Play size={15} aria-hidden="true" />
            {tt('visualizer.run')}
          </button>
          <button type="button" className={stxBtnClass()} onClick={onSample}>
            <Sparkles size={15} aria-hidden="true" />
            {tt('visualizer.sample')}
          </button>
          <button type="button" className={stxBtnClass({ ghost: true })} onClick={onClear}>
            <RotateCcw size={15} aria-hidden="true" />
            {tt('visualizer.clear')}
          </button>
        </div>
      </form>

      {n > 0 && (
        <div className={STX_FACTS_CLASS}>
          <span className={STX_RAIL_LABEL_CLASS}>{tt('visualizer.factsTitle')}</span>
          <div className={STX_FACTS_GRID_CLASS}>
            <span className={STX_FACT_VALUE_CLASS}>{tt('visualizer.factsCount', { count: n })}</span>
            <span className={STX_FACT_VALUE_CLASS}>{tt('visualizer.factsLeaves', { leaves: m })}</span>
            <span className={STX_FACT_VALUE_CLASS}>{tt('visualizer.factsSlots', { slots: 4 * n })}</span>
            <span className={STX_FACT_VALUE_CLASS}>{tt('visualizer.factsUsed', { used: 2 * m - 1 })}</span>
          </div>
          <span className={STX_HELP_CLASS}>{tt('visualizer.factsIndexing')}</span>
        </div>
      )}
    </aside>
  );
}
