import { ArrowLeft, ArrowRight, Play, RotateCcw, Search, Sparkles, Trash2 } from 'lucide-react';
import { useT } from '../../../hooks/useT';
import type { OrderedDirection } from '../engine/common';
import type { IntervalQueryMode, IntervalStrategy } from '../engine/intervalTree';
import {
  BINARY_TYPES,
  INTERVAL_QUERY_MODES,
  ORDERED_TYPES,
  MAX_BATCH,
  MAX_WORD_LENGTH,
  TRAVERSALS,
} from '../treesStore';
import type {
  TreeNotice,
  TreeOperation,
  TreeTraversal,
  TreeVisualizerType,
} from '../treesStore';
import { INTERVAL_STRATEGIES } from '../engine/intervalTree';
import {
  TX_FIELD_CLASS,
  TX_FORM_ACTIONS_CLASS,
  TX_FORM_CLASS,
  TX_HELP_CLASS,
  TX_NOTICE_CLASS,
  TX_RAIL_CLASS,
  TX_RAIL_LABEL_CLASS,
  TX_SEGMENTED_CLASS,
  txBtnClass,
  txInputClass,
  txSegBtnClass,
} from '../txStyles';

const OPERATION_ICONS = {
  insert: Play,
  search: Search,
  delete: Trash2,
};

export interface TreeOperationsRailProps {
  type: TreeVisualizerType;
  operation: TreeOperation;
  draft: string;
  notice: TreeNotice;
  bTreeOrder: number;
  intervalStrategy: IntervalStrategy;
  intervalQueryMode: IntervalQueryMode;
  traversal: TreeTraversal;
  hasTree: boolean;
  onOperationChange: (operation: TreeOperation) => void;
  onDraftChange: (draft: string) => void;
  onRun: () => void;
  onSample: () => void;
  onOrderedSearch: (direction: OrderedDirection) => void;
  onClear: () => void;
  onOrderChange: (order: number) => void;
  onTraversalChange: (traversal: TreeTraversal) => void;
  onIntervalStrategyChange: (strategy: string) => void;
  onIntervalQueryModeChange: (mode: string) => void;
}

export default function TreeOperationsRail({
  type,
  operation,
  draft,
  notice,
  bTreeOrder,
  intervalStrategy,
  intervalQueryMode,
  traversal,
  hasTree,
  onOperationChange,
  onDraftChange,
  onRun,
  onSample,
  onOrderedSearch,
  onClear,
  onOrderChange,
  onTraversalChange,
  onIntervalStrategyChange,
  onIntervalQueryModeChange,
}: TreeOperationsRailProps) {
  const t = useT('trees');
  const isTrie = type === 'trie';
  const isInterval = type === 'interval';

  return (
    <aside className={TX_RAIL_CLASS} aria-label={t('visualizer.controls')}>
      {isInterval && (
        <div className={TX_FIELD_CLASS}>
          <label className={TX_RAIL_LABEL_CLASS} htmlFor="tx-interval-strategy">
            {t('visualizer.intervalStrategy')}
          </label>
          <select
            id="tx-interval-strategy"
            className={txInputClass(false)}
            value={intervalStrategy}
            onChange={(event) => onIntervalStrategyChange(event.target.value)}
          >
            {INTERVAL_STRATEGIES.map((strategy) => (
              <option key={strategy} value={strategy}>
                {t(`visualizer.intervalStrategies.${strategy}`)}
              </option>
            ))}
          </select>
        </div>
      )}
      <form
        className={TX_FORM_CLASS}
        onSubmit={(event) => {
          event.preventDefault();
          onRun();
        }}
      >
        <span className={TX_RAIL_LABEL_CLASS} id="tx-operation-label">{t('visualizer.operation')}</span>
        <div className={TX_SEGMENTED_CLASS} role="group" aria-labelledby="tx-operation-label">
          {(['insert', 'search', 'delete'] as const).map((id) => {
            const Icon = OPERATION_ICONS[id];
            return (
              <button
                type="button"
                key={id}
                aria-pressed={operation === id}
                className={txSegBtnClass(operation === id)}
                onClick={() => onOperationChange(id)}
              >
                <Icon size={14} aria-hidden="true" />
                {t(isInterval && id === 'search' ? 'visualizer.overlapSearch' : `visualizer.${id}`)}
              </button>
            );
          })}
        </div>

        <label className={TX_RAIL_LABEL_CLASS} htmlFor="tx-values">
          {isTrie
            ? t(operation === 'insert' ? 'visualizer.words' : 'visualizer.value')
            : isInterval
              ? t(operation === 'insert' ? 'visualizer.intervals' : 'visualizer.interval')
              : t(operation === 'insert' ? 'visualizer.values' : 'visualizer.value')}
        </label>
        {isTrie || (isInterval && operation === 'insert') ? (
          <textarea
            id="tx-values"
            className={txInputClass(Boolean(notice))}
            rows={4}
            value={draft}
            placeholder={t(isTrie ? 'visualizer.wordsPlaceholder' : 'visualizer.intervalsPlaceholder')}
            aria-invalid={Boolean(notice)}
            aria-describedby={notice ? 'tx-input-error' : 'tx-input-help'}
            onChange={(event) => onDraftChange(event.target.value)}
          />
        ) : (
          <input
            id="tx-values"
            className={txInputClass(Boolean(notice))}
            type="text"
            inputMode="decimal"
            value={draft}
            placeholder={t(
              isInterval
                ? 'visualizer.intervalPlaceholder'
                : 'visualizer.valuesPlaceholder',
            )}
            aria-invalid={Boolean(notice)}
            aria-describedby={notice ? 'tx-input-error' : 'tx-input-help'}
            onChange={(event) => onDraftChange(event.target.value)}
          />
        )}

        {notice ? (
          <span className={TX_NOTICE_CLASS} id="tx-input-error" role="alert">
            {t(notice.key, notice.params ?? {})}
          </span>
        ) : (
          <span className={TX_HELP_CLASS} id="tx-input-help">
            {isTrie
              ? t('visualizer.wordHelp', { length: MAX_WORD_LENGTH })
              : isInterval
                ? operation === 'insert'
                  ? t('visualizer.intervalsHelp', { count: MAX_BATCH })
                  : t('visualizer.intervalHelp')
                : t('visualizer.valuesHelp', { count: MAX_BATCH })}
          </span>
        )}

        <div className={TX_FORM_ACTIONS_CLASS}>
          <button type="submit" className={txBtnClass({ primary: true })}>
            <Play size={15} aria-hidden="true" />
            {t('visualizer.run')}
          </button>
          <button type="button" className={txBtnClass()} onClick={onSample}>
            <Sparkles size={15} aria-hidden="true" />
            {t('visualizer.sample')}
          </button>
          <button type="button" className={txBtnClass({ ghost: true })} onClick={onClear} disabled={!hasTree}>
            <RotateCcw size={15} aria-hidden="true" />
            {t('visualizer.clear')}
          </button>
        </div>
      </form>

      {isInterval && operation === 'search' && (
        <div className={TX_FIELD_CLASS}>
          <label className={TX_RAIL_LABEL_CLASS} htmlFor="tx-interval-query-mode">
            {t('visualizer.overlapResults')}
          </label>
          <select
            id="tx-interval-query-mode"
            className={txInputClass(false)}
            value={intervalQueryMode}
            onChange={(event) => onIntervalQueryModeChange(event.target.value)}
          >
            {INTERVAL_QUERY_MODES.map((mode) => (
              <option key={mode} value={mode}>{t(`visualizer.intervalQueryModes.${mode}`)}</option>
            ))}
          </select>
        </div>
      )}

      {(ORDERED_TYPES as readonly string[]).includes(type) && (
        <div className={TX_FIELD_CLASS}>
          <span className={TX_RAIL_LABEL_CLASS} id="tx-ordered-label">{t('visualizer.orderedSearch')}</span>
          <div className={TX_FORM_ACTIONS_CLASS} role="group" aria-labelledby="tx-ordered-label">
            <button
              type="button"
              className={txBtnClass()}
              aria-disabled={!hasTree}
              onClick={() => hasTree && onOrderedSearch('predecessor')}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              {t('visualizer.predecessor')}
            </button>
            <button
              type="button"
              className={txBtnClass()}
              aria-disabled={!hasTree}
              onClick={() => hasTree && onOrderedSearch('successor')}
            >
              <ArrowRight size={15} aria-hidden="true" />
              {t('visualizer.successor')}
            </button>
          </div>
        </div>
      )}

      {type === 'btree' && (
        <div className={TX_FIELD_CLASS}>
          <label className={TX_RAIL_LABEL_CLASS} htmlFor="tx-order">{t('visualizer.order')}</label>
          <select
            id="tx-order"
            className={txInputClass(false)}
            value={bTreeOrder}
            onChange={(event) => onOrderChange(Number(event.target.value))}
          >
            {Array.from({ length: 8 }, (_, index) => index + 3).map((order) => (
              <option key={order} value={order}>{order}</option>
            ))}
          </select>
          <span className={TX_HELP_CLASS}>
            {t('visualizer.orderHint', { keys: bTreeOrder - 1 })}
          </span>
        </div>
      )}

      {(BINARY_TYPES as readonly string[]).includes(type) && (
        <div className={TX_FIELD_CLASS}>
          <span className={TX_RAIL_LABEL_CLASS} id="tx-traversal-label">{t('visualizer.traversal')}</span>
          <div className={TX_SEGMENTED_CLASS} role="group" aria-labelledby="tx-traversal-label">
            {TRAVERSALS.map((id) => (
              <button
                type="button"
                key={id}
                aria-pressed={traversal === id}
                className={txSegBtnClass(traversal === id)}
                onClick={() => onTraversalChange(id)}
              >
                {t(`visualizer.traversals.${id}`)}
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
