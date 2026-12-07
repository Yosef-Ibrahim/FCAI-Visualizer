import { Search, Tag } from 'lucide-react';
import { useT } from '@/hooks/useT';
import {
  BADGE_FOUND_CLASS,
  BADGE_MISS_CLASS,
  BTN_CLASS,
  BTN_PRIMARY_CLASS,
  BTN_WIDE_CLASS,
  CHIP_CLASS,
  COMPLEXITY_CLASS,
  ERROR_CLASS,
  HEADING_CLASS,
  HEADING_COPY_CLASS,
  HEADING_TITLE_CLASS,
  HELP_CLASS,
  INPUT_CLASS,
  INPUT_ERROR_CLASS,
  INPUT_ROW_CLASS,
  LABEL_CLASS,
  NARRATION_CLASS,
  PANEL_CLASS,
  PRESETS_CLASS,
  SECTION_CLASS,
  TOGGLE_BTN_CLASS,
} from '../suffixStyles';

export interface SuffixRailProps {
  structure: string;
  section: string;
  maxLen: number;
  activeText: string;
  draft: string;
  error: { key?: string; maxLen?: number; params?: Record<string, unknown> } | null;
  presets: readonly string[];
  pattern: string;
  patternError: string | null;
  mode: string;
  search: { found?: boolean; positions?: number[]; pattern?: string; [key: string]: unknown } | null;
  compactLabels: boolean;
  narration: string;
  onDraftChange: (value: string) => void;
  onBuild: (raw?: string) => void;
  onPresetSelect: (preset: string) => void;
  onPatternChange: (value: string) => void;
  onSearch: () => void;
  onBackToBuild: () => void;
  onToggleCompactLabels: () => void;
}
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
}: SuffixRailProps) {
  const t = useT('suffix');
  const textId = `${structure}-text`;
  const patternId = `${structure}-pattern`;
  const errorId = `${structure}-err`;
  const helpId = `${structure}-help`;
  const patternErrorId = `${structure}-pattern-err`;

  const handleBuild = (event: import('react').FormEvent) => {
    event.preventDefault();
    onBuild(draft);
  };

  const handleSearch = (event: import('react').FormEvent) => {
    event.preventDefault();
    onSearch();
  };

  return (
    <aside className={PANEL_CLASS} aria-label={t('common.controlsRegion')}>
      <div className={HEADING_CLASS}>
        <h1 className={HEADING_TITLE_CLASS}>{t(`${section}.title`)}</h1>
        <p className={HEADING_COPY_CLASS}>{t(`${section}.description`)}</p>
      </div>

      <form className={SECTION_CLASS} onSubmit={handleBuild}>
        <label className={LABEL_CLASS} htmlFor={textId}>
          {t('common.inputLabel')}
        </label>
        <div className={INPUT_ROW_CLASS}>
          <input
            id={textId}
            type="text"
            className={error ? INPUT_ERROR_CLASS : INPUT_CLASS}
            value={draft}
            onChange={(event) => onDraftChange(event.target.value)}
            placeholder={t('common.inputPlaceholder')}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : helpId}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className={BTN_PRIMARY_CLASS}>
            {t('common.buildButton')}
          </button>
        </div>
        {error ? (
          <span className={ERROR_CLASS} id={errorId} role="alert">
            {t(error.key ?? ''.replace(/^suffix:/, ''), { maxLen: error.maxLen ?? maxLen })}
          </span>
        ) : (
          <span className={HELP_CLASS} id={helpId}>
            {t('common.inputHelp', { maxLen })}
          </span>
        )}

        <div className={PRESETS_CLASS} role="group" aria-label={t('common.presetsLabel')}>
          {presets.map((preset) => (
            <button
              type="button"
              key={preset}
              className={CHIP_CLASS}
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
            className={TOGGLE_BTN_CLASS}
            aria-pressed={compactLabels}
            onClick={onToggleCompactLabels}
          >
            <span>{t('tree.compactLabels')}</span>
            <Tag size={14} aria-hidden="true" />
          </button>
        )}
      </form>

      <form className={SECTION_CLASS} onSubmit={handleSearch}>
        <label className={LABEL_CLASS} htmlFor={patternId}>
          {t('common.searchLabel')}
        </label>
        <div className={INPUT_ROW_CLASS}>
          <input
            id={patternId}
            type="text"
            className={patternError ? INPUT_ERROR_CLASS : INPUT_CLASS}
            value={pattern}
            onChange={(event) => onPatternChange(event.target.value)}
            placeholder={t('common.searchPlaceholder')}
            aria-invalid={Boolean(patternError)}
            aria-describedby={patternError ? patternErrorId : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className={BTN_CLASS}>
            <Search size={14} aria-hidden="true" />
            {t('common.searchButton')}
          </button>
        </div>
        {patternError && (
          <span className={ERROR_CLASS} id={patternErrorId} role="alert">
            {t(patternError.replace(/^suffix:/, ''))}
          </span>
        )}
        {mode === 'search' && search && (
          <>
            <div className={search.found ? BADGE_FOUND_CLASS : BADGE_MISS_CLASS}>
              {search.found
                ? t('common.matchFoundBadge', { positions: (search.positions ?? []).join(', ') })
                : t('common.matchMissBadge')}
            </div>
            <button
              type="button"
              className={BTN_WIDE_CLASS}
              onClick={onBackToBuild}
            >
              {t('common.backToBuild')}
            </button>
          </>
        )}
      </form>

      <section className={NARRATION_CLASS} aria-live="polite">
        <span className={LABEL_CLASS}>{t('common.narrationLabel')}</span>
        <p>{narration}</p>
      </section>

      <div className={COMPLEXITY_CLASS}>{t(`${section}.complexity`)}</div>
    </aside>
  );
}
