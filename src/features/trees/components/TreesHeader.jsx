import { useT } from '../../../hooks/useT';
import { TREE_TYPES } from '../treesStore.js';

export default function TreesHeader({ type, fixed, onTypeChange }) {
  const t = useT('trees');

  return (
    <header className="tx-header">
      <div className="tx-heading">
        <span className="tx-eyebrow">{t('visualizer.eyebrow')}</span>
        <h1>{t(`visualizer.type.${type}.title`)}</h1>
        <p>{t(`visualizer.type.${type}.description`)}</p>
      </div>
      {!fixed && (
        <div className="tx-type-tabs" role="group" aria-label={t('visualizer.typesAria')}>
          {TREE_TYPES.map((id) => (
            <button
              type="button"
              key={id}
              aria-pressed={type === id}
              className={type === id ? 'is-active' : ''}
              onClick={() => onTypeChange(id)}
            >
              {t(`visualizer.type.${id}.title`)}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
