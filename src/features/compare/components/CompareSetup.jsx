// @ts-check

import { useT } from '../../../hooks/useT.js';
import { GROUPS, PRESET_LABEL_KEYS } from '../utils/config.js';

/**
 * Compare setup form: group, the two algorithm selects, the shared input and
 * the preset row. Props only; the page owns every value.
 */
export default function CompareSetup({
  groupKey,
  algorithms,
  algoA,
  algoB,
  input,
  target,
  graphInput,
  graphStart,
  operations,
  isGraph,
  isOperations,
  isTrees,
  isSearching,
  availableNodes,
  presets,
  errorText,
  onGroup,
  onAlgorithm,
  onField,
  onPreset,
  onSubmit,
}) {
  const t = useT('compare');

  const algorithmName = (algorithm) => t(`algorithms:${algorithm.id}.name`, { defaultValue: algorithm.name });
  const field = (name) => ({
    value: { input, target, graphInput, graphStart, operations }[name],
    onChange: (event) => onField(name, event.target.value),
  });

  return (
    <form className="cmp-setup" onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
      <label className="cmp-group">{t('setup.forLabel')}
        <select value={groupKey} onChange={(event) => onGroup(event.target.value)}>
          {Object.entries(GROUPS).map(([key]) => <option key={key} value={key}>{t(`groups.${key}`)}</option>)}
        </select>
      </label>
      <div className="cmp-selectors">
        {[['A', algoA], ['B', algoB]].map(([side, value]) => (
          <label key={side}>{t('setup.algorithmSide', { side })}
            <select value={value} onChange={(event) => onAlgorithm(side, event.target.value)}>
              {algorithms.map((algorithm) => (
                <option key={algorithm.id} value={algorithm.id}>{algorithmName(algorithm)}</option>
              ))}
            </select>
          </label>
        ))}
      </div>

      {isGraph ? (
        <>
          <label htmlFor="cmp-graph-input">{t('setup.graphLabel')}</label>
          <div className="cmp-input-row">
            <input id="cmp-graph-input" {...field('graphInput')} aria-describedby="cmp-graph-help" aria-invalid={!!errorText} />
            <button className="cmp-primary" type="submit">{t('setup.prepare')}</button>
          </div>
          <div className="cmp-graph-settings">
            <label htmlFor="cmp-graph-start">{t('setup.startNode')}
              <select id="cmp-graph-start" {...field('graphStart')}>
                {availableNodes.length === 0 && <option value="">{t('setup.addEdgesFirst')}</option>}
                {availableNodes.map((node) => <option key={node} value={node}>{node}</option>)}
              </select>
            </label>
            <p id="cmp-graph-help" className="cmp-note">{t('setup.graphHelp')}</p>
          </div>
        </>
      ) : isOperations ? (
        <>
          <label htmlFor="cmp-operations">{t('setup.operationsLabel')}</label>
          <div className="cmp-input-row">
            <input id="cmp-operations" {...field('operations')} aria-describedby="cmp-operations-help" aria-invalid={!!errorText} />
            <button className="cmp-primary" type="submit">{t('setup.prepare')}</button>
          </div>
          <p id="cmp-operations-help" className="cmp-note">{t('setup.operationsHelp')}</p>
        </>
      ) : (
        <>
          <label htmlFor="cmp-input">{isTrees ? t('setup.treeLabel') : t('setup.arrayLabel')}</label>
          <div className="cmp-input-row">
            <input id="cmp-input" {...field('input')} aria-describedby="cmp-input-help" aria-invalid={!!errorText} />
            <button className="cmp-primary" type="submit">{t('setup.prepare')}</button>
          </div>
          <p id="cmp-input-help" className="cmp-note">
            {isTrees ? t('setup.treeHelp') : t('setup.arrayHelp')}
          </p>
          {isSearching && <div className="cmp-search-settings">
            <label htmlFor="cmp-target">{t('setup.targetLabel')}
              <input id="cmp-target" inputMode="numeric" {...field('target')} aria-describedby="cmp-search-help" />
            </label>
            <p id="cmp-search-help" className="cmp-note">{t('setup.targetHelp')}</p>
          </div>}
        </>
      )}

      <div className="cmp-presets">
        <span>{t('setup.tryInput')}</span>
        {presets.map((kind) => (
          <button key={kind} type="button" onClick={() => onPreset(kind)}>
            {t(PRESET_LABEL_KEYS[kind] ?? kind, { defaultValue: kind })}
          </button>
        ))}
      </div>
      {errorText && <p className="cmp-error" role="alert">{errorText}</p>}
    </form>
  );
}
