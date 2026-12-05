import { Search, Tag } from 'lucide-react';
import { useT } from '@/hooks/useT';

export default function SuffixRail({
  structure,
  section,
  maxLen,
  activeText,
  draft,
  error,
  presets,
  pattern,
  patternError,
  mode,
  search,
  compactLabels,
  narration,
  onDraftChange,
  onBuild,
  onPresetSelect,
  onPatternChange,
  onSearch,
  onBackToBuild,
  onToggleCompactLabels,
}) {
  const t = useT('suffix');
  const textId = `${structure}-text`;
  const patternId = `${structure}-pattern`;
  const errorId = `${structure}-err`;
  const helpId = `${structure}-help`;
  const patternErrorId = `${structure}-pattern-err`;

  const handleBuild = (event) => {
    event.preventDefault();
    onBuild(draft);
  };

  const handleSearch = (event) => {
    event.preventDefault();
    onSearch();
  };

  return (
    <aside className="suffix-panel" aria-label={t('common.controlsRegion')}>
      <div className="suffix-heading">
        <h1>{t(`${section}.title`)}</h1>
        <p>{t(`${section}.description`)}</p>
      </div>

      <form className="suffix-section" onSubmit={handleBuild}>
        <label className="suffix-label" htmlFor={textId}>
          {t('common.inputLabel')}
        </label>
        <div className="suffix-input-row">
          <input
            id={textId}
            type="text"
            className={`suffix-input${error ? ' has-error' : ''}`}
            value={draft}
            onChange={(event) => onDraftChange(event.target.value)}
            placeholder={t('common.inputPlaceholder')}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : helpId}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="suffix-btn suffix-btn-primary">
            {t('common.buildButton')}
          </button>
        </div>
        {error ? (
          <span className="suffix-error" id={errorId} role="alert">
            {t(error.key.replace(/^suffix:/, ''), { maxLen: error.maxLen ?? maxLen })}
          </span>
        ) : (
          <span className="suffix-help" id={helpId}>
            {t('common.inputHelp', { maxLen })}
          </span>
        )}

        <div className="suffix-presets" role="group" aria-label={t('common.presetsLabel')}>
          {presets.map((preset) => (
            <button
              type="button"
              key={preset}
              className={`suffix-chip${activeText === preset ? ' is-active' : ''}`}
              aria-pressed={activeText === preset}
              onClick={() => onPresetSelect(preset)}
            >
              {preset}
            </button>
          ))}
        </div>

        {section === 'tree' && (
          <button
            type="button"
            className="suffix-toggle-btn"
            aria-pressed={compactLabels}
            onClick={onToggleCompactLabels}
          >
            <span>{t('tree.compactLabels')}</span>
            <Tag size={14} aria-hidden="true" />
          </button>
        )}
      </form>

      <form className="suffix-section" onSubmit={handleSearch}>
        <label className="suffix-label" htmlFor={patternId}>
          {t('common.searchLabel')}
        </label>
        <div className="suffix-input-row">
          <input
            id={patternId}
            type="text"
            className={`suffix-input${patternError ? ' has-error' : ''}`}
            value={pattern}
            onChange={(event) => onPatternChange(event.target.value)}
            placeholder={t('common.searchPlaceholder')}
            aria-invalid={Boolean(patternError)}
            aria-describedby={patternError ? patternErrorId : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="suffix-btn">
            <Search size={14} aria-hidden="true" />
            {t('common.searchButton')}
          </button>
        </div>
        {patternError && (
          <span className="suffix-error" id={patternErrorId} role="alert">
            {t(patternError.replace(/^suffix:/, ''))}
          </span>
        )}
        {mode === 'search' && search && (
          <>
            <div className={`suffix-search-badge ${search.found ? 'is-found' : 'is-miss'}`}>
              {search.found
                ? t('common.matchFoundBadge', { positions: search.positions.join(', ') })
                : t('common.matchMissBadge')}
            </div>
            <button
              type="button"
              className="suffix-btn suffix-btn-subtle"
              onClick={onBackToBuild}
            >
              {t('common.backToBuild')}
            </button>
          </>
        )}
      </form>

      <section className="suffix-narration" aria-live="polite">
        <span className="suffix-label">{t('common.narrationLabel')}</span>
        <p>{narration}</p>
      </section>

      <div className="suffix-complexity">{t(`${section}.complexity`)}</div>
    </aside>
  );
}
