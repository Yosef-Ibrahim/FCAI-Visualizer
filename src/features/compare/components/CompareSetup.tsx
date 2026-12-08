// @ts-check

import { Button } from '@/components/ui/button';
import { useT } from '../../../hooks/useT';
import { GROUPS, PRESET_LABEL_KEYS } from '../utils/config';
import {
  CARD_CLASS,
  LABEL_CLASS,
  NOTE_CLASS,
  SELECT_CLASS,
  SETTINGS_LABEL_CLASS,
  SETTINGS_ROW_CLASS,
} from '../compareStyles';

const INPUT_ROW_CLASS = 'mt-2 flex gap-3 max-[600px]:flex-col';

/**
 * Compare setup form: group, the two algorithm selects, the shared input and
 * the preset row. Props only; the page owns every value.
 */
type CompareFieldName = 'input' | 'target' | 'graphInput' | 'graphStart' | 'operations';

export interface CompareSetupProps {
  groupKey: string;
  algorithms: Array<{ id: string; name: string }>;
  algoA: string;
  algoB: string;
  input: string;
  target: string;
  graphInput: string;
  graphStart: string;
  operations: string;
  isGraph: boolean;
  isOperations: boolean;
  isTrees: boolean;
  isSearching: boolean;
  availableNodes: string[];
  presets: readonly string[];
  errorText: string | null;
  onGroup: (groupKey: string) => void;
  onAlgorithm: (side: 'A' | 'B', id: string) => void;
  onField: (name: CompareFieldName, value: string) => void;
  onPreset: (kind: string) => void;
  onSubmit: () => void;
}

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
}: CompareSetupProps) {
  const t = useT('compare');

  const algorithmName = (algorithm: { id: string; name: string }) => t(`algorithms:${algorithm.id}.name`, { defaultValue: algorithm.name });
  const field = (name: CompareFieldName) => ({
    value: { input, target, graphInput, graphStart, operations }[name],
    onChange: (event: import('react').ChangeEvent<HTMLInputElement | HTMLSelectElement>) => onField(name, event.target.value),
  });

  return (
    <form className={CARD_CLASS} onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
      <label className={`${LABEL_CLASS} mb-5 max-w-[320px]`}>{t('setup.forLabel')}
        <select className={SELECT_CLASS} value={groupKey} onChange={(event) => onGroup(event.target.value)}>
          {Object.entries(GROUPS).map(([key]) => <option key={key} value={key}>{t(`groups.${key}`)}</option>)}
        </select>
      </label>
      <div className="mb-5 grid grid-cols-2 gap-5 max-[600px]:grid-cols-1">
        {([['A', algoA], ['B', algoB]] as const).map(([side, value]) => (
          <label key={side} className={LABEL_CLASS}>{t('setup.algorithmSide', { side })}
            <select className={SELECT_CLASS} value={value} onChange={(event) => onAlgorithm(side, event.target.value)}>
              {algorithms.map((algorithm) => (
                <option key={algorithm.id} value={algorithm.id}>{algorithmName(algorithm)}</option>
              ))}
            </select>
          </label>
        ))}
      </div>

      {isGraph ? (
        <>
          <label className={LABEL_CLASS} htmlFor="cmp-graph-input">{t('setup.graphLabel')}</label>
          <div className={INPUT_ROW_CLASS}>
            <input
              id="cmp-graph-input"
              className={`${SELECT_CLASS} flex-1`}
              {...field('graphInput')}
              aria-describedby="cmp-graph-help"
              aria-invalid={!!errorText}
            />
            <Button type="submit" size="sm" className="h-9 px-3">{t('setup.prepare')}</Button>
          </div>
          <div className={SETTINGS_ROW_CLASS}>
            <label className={SETTINGS_LABEL_CLASS} htmlFor="cmp-graph-start">{t('setup.startNode')}
              <select id="cmp-graph-start" className={SELECT_CLASS} {...field('graphStart')}>
                {availableNodes.length === 0 && <option value="">{t('setup.addEdgesFirst')}</option>}
                {availableNodes.map((node) => <option key={node} value={node}>{node}</option>)}
              </select>
            </label>
            <p id="cmp-graph-help" className={NOTE_CLASS}>{t('setup.graphHelp')}</p>
          </div>
        </>
      ) : isOperations ? (
        <>
          <label className={LABEL_CLASS} htmlFor="cmp-operations">{t('setup.operationsLabel')}</label>
          <div className={INPUT_ROW_CLASS}>
            <input
              id="cmp-operations"
              className={`${SELECT_CLASS} flex-1`}
              {...field('operations')}
              aria-describedby="cmp-operations-help"
              aria-invalid={!!errorText}
            />
            <Button type="submit" size="sm" className="h-9 px-3">{t('setup.prepare')}</Button>
          </div>
          <p id="cmp-operations-help" className={NOTE_CLASS}>{t('setup.operationsHelp')}</p>
        </>
      ) : (
        <>
          <label className={LABEL_CLASS} htmlFor="cmp-input">{isTrees ? t('setup.treeLabel') : t('setup.arrayLabel')}</label>
          <div className={INPUT_ROW_CLASS}>
            <input
              id="cmp-input"
              className={`${SELECT_CLASS} flex-1`}
              {...field('input')}
              aria-describedby="cmp-input-help"
              aria-invalid={!!errorText}
            />
            <Button type="submit" size="sm" className="h-9 px-3">{t('setup.prepare')}</Button>
          </div>
          <p id="cmp-input-help" className={NOTE_CLASS}>
            {isTrees ? t('setup.treeHelp') : t('setup.arrayHelp')}
          </p>
          {isSearching && (
            <div className={SETTINGS_ROW_CLASS}>
              <label className={SETTINGS_LABEL_CLASS} htmlFor="cmp-target">{t('setup.targetLabel')}
                <input
                  id="cmp-target"
                  className={SELECT_CLASS}
                  inputMode="numeric"
                  {...field('target')}
                  aria-describedby="cmp-search-help"
                />
              </label>
              <p id="cmp-search-help" className={NOTE_CLASS}>{t('setup.targetHelp')}</p>
            </div>
          )}
        </>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2.5 text-[13px]">
        <span>{t('setup.tryInput')}</span>
        {presets.map((kind) => (
          <Button key={kind} type="button" variant="outline" size="sm" onClick={() => onPreset(kind)}>
            {t(PRESET_LABEL_KEYS[kind as keyof typeof PRESET_LABEL_KEYS] ?? kind, { defaultValue: kind })}
          </Button>
        ))}
      </div>
      {errorText && <p className="mt-3 text-sm text-destructive" role="alert">{errorText}</p>}
    </form>
  );
}
