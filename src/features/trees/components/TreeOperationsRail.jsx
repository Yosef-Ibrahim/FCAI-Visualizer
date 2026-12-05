import { ArrowLeft, ArrowRight, Play, RotateCcw, Search, Sparkles, Trash2 } from 'lucide-react';
import { useT } from '../../../hooks/useT';
import {
  BINARY_TYPES,
  MAX_BATCH,
  MAX_WORD_LENGTH,
  TRAVERSALS,
} from '../treesStore.js';

const OPERATION_ICONS = {
  insert: Play,
  search: Search,
  delete: Trash2,
};

export default function TreeOperationsRail({
  type,
  operation,
  draft,
  notice,
  bTreeOrder,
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
}) {
  const t = useT('trees');
  const isTrie = type === 'trie';

  return (
    <aside className="tx-rail" aria-label={t('visualizer.controls')}>
      <form
        className="tx-form"
        onSubmit={(event) => {
          event.preventDefault();
          onRun();
        }}
      >
        <span className="tx-rail-label" id="tx-operation-label">{t('visualizer.operation')}</span>
        <div className="tx-segmented" role="group" aria-labelledby="tx-operation-label">
          {(['insert', 'search', 'delete']).map((id) => {
            const Icon = OPERATION_ICONS[id];
            return (
              <button
                type="button"
                key={id}
                aria-pressed={operation === id}
                className={operation === id ? 'is-active' : ''}
                onClick={() => onOperationChange(id)}
              >
                <Icon size={14} aria-hidden="true" />
                {t(`visualizer.${id}`)}
              </button>
            );
          })}
        </div>

        <label className="tx-rail-label" htmlFor="tx-values">
          {isTrie
            ? t(operation === 'insert' ? 'visualizer.words' : 'visualizer.value')
            : t(operation === 'insert' ? 'visualizer.values' : 'visualizer.value')}
        </label>
        {isTrie ? (
          <textarea
            id="tx-values"
            className={`tx-input${notice ? ' has-error' : ''}`}
            rows={4}
            value={draft}
            placeholder={t('visualizer.wordsPlaceholder')}
            aria-invalid={Boolean(notice)}
            aria-describedby={notice ? 'tx-input-error' : 'tx-input-help'}
            onChange={(event) => onDraftChange(event.target.value)}
          />
        ) : (
          <input
            id="tx-values"
            className={`tx-input${notice ? ' has-error' : ''}`}
            type="text"
            inputMode="decimal"
            value={draft}
            placeholder={t('visualizer.valuesPlaceholder')}
            aria-invalid={Boolean(notice)}
            aria-describedby={notice ? 'tx-input-error' : 'tx-input-help'}
            onChange={(event) => onDraftChange(event.target.value)}
          />
        )}

        {notice ? (
          <span className="tx-notice" id="tx-input-error" role="alert">
            {t(notice.key, notice.params ?? {})}
          </span>
        ) : (
          <span className="tx-help" id="tx-input-help">
            {isTrie
              ? t('visualizer.wordHelp', { length: MAX_WORD_LENGTH })
              : t('visualizer.valuesHelp', { count: MAX_BATCH })}
          </span>
        )}

        <div className="tx-form-actions">
          <button type="submit" className="tx-btn tx-btn--primary">
            <Play size={15} aria-hidden="true" />
            {t('visualizer.run')}
          </button>
          <button type="button" className="tx-btn" onClick={onSample}>
            <Sparkles size={15} aria-hidden="true" />
            {t('visualizer.sample')}
          </button>
          <button type="button" className="tx-btn tx-btn--ghost" onClick={onClear} disabled={!hasTree}>
            <RotateCcw size={15} aria-hidden="true" />
            {t('visualizer.clear')}
          </button>
        </div>
      </form>

      {BINARY_TYPES.includes(type) && (
        <div className="tx-field">
          <span className="tx-rail-label" id="tx-ordered-label">{t('visualizer.orderedSearch')}</span>
          <div className="tx-form-actions" role="group" aria-labelledby="tx-ordered-label">
            <button
              type="button"
              className="tx-btn"
              aria-disabled={!hasTree}
              onClick={() => hasTree && onOrderedSearch('predecessor')}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              {t('visualizer.predecessor')}
            </button>
            <button
              type="button"
              className="tx-btn"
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
        <div className="tx-field">
          <label className="tx-rail-label" htmlFor="tx-order">{t('visualizer.order')}</label>
          <select
            id="tx-order"
            className="tx-input"
            value={bTreeOrder}
            onChange={(event) => onOrderChange(Number(event.target.value))}
          >
            {Array.from({ length: 8 }, (_, index) => index + 3).map((order) => (
              <option key={order} value={order}>{order}</option>
            ))}
          </select>
          <span className="tx-help">
            {t('visualizer.orderHint', { keys: bTreeOrder - 1 })}
          </span>
        </div>
      )}

      {BINARY_TYPES.includes(type) && (
        <div className="tx-field">
          <span className="tx-rail-label" id="tx-traversal-label">{t('visualizer.traversal')}</span>
          <div className="tx-segmented" role="group" aria-labelledby="tx-traversal-label">
            {TRAVERSALS.map((id) => (
              <button
                type="button"
                key={id}
                aria-pressed={traversal === id}
                className={traversal === id ? 'is-active' : ''}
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
