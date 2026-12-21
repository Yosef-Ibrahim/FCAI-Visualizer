import { useT } from '@/hooks/useT';
import type { AdvFields, AdvMode, AdvPreset, AdvTopic } from '../store/advancedStructuresStore';
import {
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
  INPUT_COUNT_CLASS,
  INPUT_ERROR_CLASS,
  INPUT_ROW_CLASS,
  LABEL_CLASS,
  NARRATION_CLASS,
  PANEL_CLASS,
  PRESETS_CLASS,
  SECTION_CLASS,
} from '../advancedStructuresStyles';

export interface AdvancedStructureRailProps {
  topic: AdvTopic;
  section: string;
  fields: AdvFields;
  error: string | null;
  queryError: string | null;
  narration: string;
  mode: AdvMode;
  presets: readonly AdvPreset[];
  onFieldChange: (field: keyof AdvFields, value: string) => void;
  onBuild: () => void;
  onQuery: () => void;
  onPresetSelect: (preset: AdvPreset) => void;
  onBackToBuild: () => void;
}

export default function AdvancedStructureRail({
  topic,
  section,
  fields,
  error,
  queryError,
  narration,
  mode,
  presets,
  onFieldChange,
  onBuild,
  onQuery,
  onPresetSelect,
  onBackToBuild,
}: AdvancedStructureRailProps) {
  const t = useT('advancedStructures');
  const isTreeScene = topic === 'range-tree' || topic === 'kd-tree';
  const errorId = `adv-${topic}-err`;
  const queryErrorId = `adv-${topic}-query-err`;

  const handleSubmit = (event: import('react').FormEvent) => {
    event.preventDefault();
    onBuild();
  };

  return (
    <aside className={PANEL_CLASS} aria-label={t('common.controlsRegion')}>
      <div className={HEADING_CLASS}>
        <h1 className={HEADING_TITLE_CLASS}>{t(`${section}.title`)}</h1>
        <p className={HEADING_COPY_CLASS}>{t(`${section}.description`)}</p>
      </div>

      {isTreeScene && (
        <form className={SECTION_CLASS} onSubmit={handleSubmit}>
          <label className={LABEL_CLASS} htmlFor={`adv-${topic}-points`}>{t('common.pointsLabel')}</label>
          <div className={INPUT_ROW_CLASS}>
            <input
              id={`adv-${topic}-points`}
              type="text"
              className={error ? INPUT_ERROR_CLASS : INPUT_CLASS}
              value={fields.pointsDraft}
              onChange={(event) => onFieldChange('pointsDraft', event.target.value)}
              placeholder={t('common.pointsPlaceholder')}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          {error ? (
            <span className={ERROR_CLASS} id={errorId} role="alert">{t(error)}</span>
          ) : (
            <span className={HELP_CLASS}>{t('common.pointsHelp')}</span>
          )}

          <label className={LABEL_CLASS} htmlFor={`adv-${topic}-rect`}>{t('common.rectLabel')}</label>
          <div className={INPUT_ROW_CLASS}>
            <input
              id={`adv-${topic}-rect`}
              type="text"
              className={queryError ? INPUT_ERROR_CLASS : INPUT_CLASS}
              value={fields.rectDraft}
              onChange={(event) => onFieldChange('rectDraft', event.target.value)}
              placeholder={t('common.rectPlaceholder')}
              aria-invalid={Boolean(queryError)}
              aria-describedby={queryError ? queryErrorId : undefined}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          {queryError && <span className={ERROR_CLASS} id={queryErrorId} role="alert">{t(queryError)}</span>}

          <div className={INPUT_ROW_CLASS}>
            <button type="submit" className={BTN_CLASS}>{t('common.buildButton')}</button>
            <button type="button" className={BTN_PRIMARY_CLASS} onClick={onQuery}>{t('common.queryButton')}</button>
          </div>
          {mode === 'query' && (
            <button type="button" className={BTN_WIDE_CLASS} onClick={onBackToBuild}>
              {t('common.backToBuild')}
            </button>
          )}
        </form>
      )}

      {topic === 'disjoint-sets' && (
        <form className={SECTION_CLASS} onSubmit={handleSubmit}>
          <label className={LABEL_CLASS} htmlFor="adv-dsu-count">{t('common.countLabel')}</label>
          <div className={INPUT_ROW_CLASS}>
            <input
              id="adv-dsu-count"
              type="text"
              inputMode="numeric"
              className={INPUT_COUNT_CLASS}
              value={fields.countDraft}
              onChange={(event) => onFieldChange('countDraft', event.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
            <span className={HELP_CLASS}>{t('common.countHelp')}</span>
          </div>
          <label className={LABEL_CLASS} htmlFor="adv-dsu-ops">{t('common.opsLabel')}</label>
          <div className={INPUT_ROW_CLASS}>
            <input
              id="adv-dsu-ops"
              type="text"
              className={error ? INPUT_ERROR_CLASS : INPUT_CLASS}
              value={fields.opsDraft}
              onChange={(event) => onFieldChange('opsDraft', event.target.value)}
              placeholder={t('common.opsPlaceholder')}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          {error ? (
            <span className={ERROR_CLASS} id={errorId} role="alert">{t(error)}</span>
          ) : (
            <span className={HELP_CLASS}>{t('common.opsHelp')}</span>
          )}
          <button type="submit" className={BTN_PRIMARY_CLASS}>{t('common.runButton')}</button>
        </form>
      )}

      {topic === 'bloom-filter' && (
        <form className={SECTION_CLASS} onSubmit={handleSubmit}>
          <label className={LABEL_CLASS} htmlFor="adv-bloom-items">{t('common.itemsLabel')}</label>
          <div className={INPUT_ROW_CLASS}>
            <input
              id="adv-bloom-items"
              type="text"
              className={error ? INPUT_ERROR_CLASS : INPUT_CLASS}
              value={fields.itemsDraft}
              onChange={(event) => onFieldChange('itemsDraft', event.target.value)}
              placeholder={t('common.itemsPlaceholder')}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          <label className={LABEL_CLASS} htmlFor="adv-bloom-query">{t('common.queryItemLabel')}</label>
          <div className={INPUT_ROW_CLASS}>
            <input
              id="adv-bloom-query"
              type="text"
              className={error ? INPUT_ERROR_CLASS : INPUT_CLASS}
              value={fields.queryDraft}
              onChange={(event) => onFieldChange('queryDraft', event.target.value)}
              placeholder={t('common.queryItemPlaceholder')}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          {error ? (
            <span className={ERROR_CLASS} id={errorId} role="alert">{t(error)}</span>
          ) : (
            <span className={HELP_CLASS}>{t('common.itemsHelp')}</span>
          )}
          <button type="submit" className={BTN_PRIMARY_CLASS}>{t('common.runButton')}</button>
        </form>
      )}

      <div className={SECTION_CLASS}>
        <div className={PRESETS_CLASS} role="group" aria-label={t('common.presetsLabel')}>
          {presets.map((preset) => (
            <button
              type="button"
              key={preset.labelKey}
              className={CHIP_CLASS}
              onClick={() => onPresetSelect(preset)}
            >
              {t(preset.labelKey)}
            </button>
          ))}
        </div>
      </div>

      <section className={NARRATION_CLASS} aria-live="polite">
        <span className={LABEL_CLASS}>{t('common.narrationLabel')}</span>
        <p>{narration}</p>
      </section>

      <div className={COMPLEXITY_CLASS}>{t(`${section}.complexity`)}</div>
    </aside>
  );
}
