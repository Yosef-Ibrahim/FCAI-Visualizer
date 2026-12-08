import { useMemo, useState } from 'react';
import { Check, Clipboard, Code2 } from 'lucide-react';
import { useT } from '../../hooks/useT';
import { ADVANCED_STRUCTURE_CODE } from '../../data/advancedStructureCode';

const LANGUAGES = [
  ['js', 'JS'],
  ['python', 'Python'],
  ['cpp', 'C++'],
  ['csharp', 'C#'],
  ['java', 'Java'],
];

const WORKBENCH_CLASS = [
  'flex min-h-0 min-w-0 flex-col overflow-hidden border-s border-border bg-surface text-foreground',
  'max-[900px]:min-h-[320px] max-[900px]:max-h-[55vh] max-[900px]:border-s-0 max-[900px]:border-t',
].join(' ');

const BAR_CLASS = 'flex min-w-0 items-center justify-between gap-2 border-b border-border px-3 py-2.5';

const BUTTON_CLASS = [
  'min-h-7 cursor-pointer rounded-[6px] border border-border bg-surface-2 px-[7px] py-1',
  'text-[11px] text-foreground',
  'is-active:border-accent is-active:bg-[color-mix(in_srgb,var(--accent)_15%,var(--surface2))] is-active:text-accent',
  'focus-visible:[outline:2px_solid_var(--accent)] focus-visible:outline-offset-2',
].join(' ');

const SELECT_CLASS = [
  'max-w-[150px] min-h-7 rounded-[6px] border border-border bg-surface-2 px-1.5 py-[3px]',
  'dark:border-input dark:bg-input-background',
  'text-[11px] text-foreground focus-visible:[outline:2px_solid_var(--accent)] focus-visible:outline-offset-2',
].join(' ');

interface CodeTrace {
  functionKey?: string;
  stepId?: string;
}

interface WorkbenchStep {
  codeTrace?: CodeTrace;
  msg?: string;
  explanation?: string;
}

interface ManualHelperSelection {
  executionSteps: unknown;
  stepIndex: number;
  stepId?: string;
  helper: string;
}

export interface AdvancedCodeWorkbenchProps {
  structure: keyof typeof ADVANCED_STRUCTURE_CODE;
  activeStep?: WorkbenchStep | null;
  executionSteps?: unknown;
  stepIndex?: number;
}

export default function AdvancedCodeWorkbench({ structure, activeStep, executionSteps, stepIndex = -1 }: AdvancedCodeWorkbenchProps) {
  const t = useT();
  const data = ADVANCED_STRUCTURE_CODE[structure];
  const trace = activeStep?.codeTrace;
  const tracedHelper = (trace?.functionKey && data.helpers[trace.functionKey]) ? trace.functionKey : data.defaultHelper;
  const [mode, setMode] = useState('visualizer');
  const [language, setLanguage] = useState<'js' | 'python' | 'cpp' | 'java' | 'csharp'>('js');
  const [manualSelection, setManualSelection] = useState<ManualHelperSelection | null>(null);
  const [copyStatus, setCopyStatus] = useState('');
  const helper = manualSelection !== null
    && manualSelection.executionSteps === executionSteps
    && manualSelection.stepIndex === stepIndex
    && manualSelection.stepId === trace?.stepId
    ? manualSelection.helper
    : tracedHelper;

  const selectedHelper = data.helpers[helper] ?? data.helpers[data.defaultHelper];
  const source = mode === 'implementation'
    ? data.implementations[language]
    : selectedHelper.codeByLang[language].join('\n');
  const activeLine = useMemo(() => {
    if (mode === 'implementation') {
      const functionStart = data.implementationLineMap[language]?.[helper] ?? -1;
      const semanticOffset = trace?.stepId ? (selectedHelper.lineByStep[language]?.[trace.stepId] ?? 0) : 0;
      return functionStart < 0 ? -1 : functionStart + semanticOffset;
    }
    return trace?.stepId ? (selectedHelper.lineByStep[language]?.[trace.stepId] ?? -1) : -1;
  }, [data.implementationLineMap, helper, language, mode, selectedHelper, trace?.stepId]);
  const lines = source.split('\n');

  const copySource = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API unavailable');
      await navigator.clipboard.writeText(source);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('error');
    }
  };

  return (
    <aside className={WORKBENCH_CLASS} aria-label={t('codePanel.ariaLabel')}>
      <header className={BAR_CLASS}>
        <h2 className="m-0 flex min-w-0 items-center gap-[7px] text-[13px] font-bold text-foreground">
          <Code2 size={16} aria-hidden="true" /> {t('codePanel.title')}
        </h2>
        <div className="flex flex-wrap gap-[3px]" role="group" aria-label={t('codePanel.modeLabel')}>
          <button
            type="button"
            className={BUTTON_CLASS}
            aria-pressed={mode === 'visualizer'}
            onClick={() => setMode('visualizer')}
          >
            {t('codePanel.visualizerMode')}
          </button>
          <button
            type="button"
            className={BUTTON_CLASS}
            aria-pressed={mode === 'implementation'}
            onClick={() => setMode('implementation')}
          >
            {t('codePanel.fullImplementation')}
          </button>
        </div>
      </header>
      <div className={`${BAR_CLASS} flex-wrap justify-start`}>
        {mode === 'visualizer' && (
          <label className="flex min-w-0 items-center gap-1.5 text-[11px] text-text-muted">
            <span>{t('codePanel.helperLabel')}</span>
            <select
              className={SELECT_CLASS}
              value={helper}
              onChange={(event) => {
                setManualSelection({
                  executionSteps,
                  stepIndex,
                  stepId: trace?.stepId,
                  helper: event.target.value,
                });
              }}
            >
              {Object.entries(data.helpers as Record<string, { label?: string }>).map(([key, item]) => (
                <option key={key} value={key}>{item.label}</option>
              ))}
            </select>
          </label>
        )}
        <div className="flex flex-wrap gap-[3px]" role="group" aria-label={t('codePanel.languageLabel')}>
          {LANGUAGES.map(([key, label]) => (
            <button
              type="button"
              key={key}
              className={BUTTON_CLASS}
              aria-pressed={language === key}
              onClick={() => {
                setLanguage(key as 'js' | 'python' | 'cpp' | 'java' | 'csharp');
                setCopyStatus('');
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={`${BUTTON_CLASS} ms-auto inline-flex items-center gap-[5px] whitespace-nowrap`}
          onClick={copySource}
        >
          {copyStatus === 'copied' ? <Check size={14} /> : <Clipboard size={14} />}
          {t(copyStatus === 'copied' ? 'codePanel.copied' : 'codePanel.copy')}
        </button>
      </div>
      {copyStatus === 'error' && (
        <p className="mx-3 mt-1.5 text-[11px] text-accent-2" role="status">{t('codePanel.copyError')}</p>
      )}
      <div className="max-h-[74px] overflow-auto border-b border-border px-3 py-2 text-[11px] leading-[1.45] text-text-muted" aria-live="polite">
        {activeStep?.msg ?? activeStep?.explanation ?? t('codePanel.waitingForStep')}
      </div>
      <pre
        className="m-0 min-h-0 flex-1 overflow-auto bg-surface py-2 font-mono text-[11px] leading-[1.65] tab-4 text-foreground"
        aria-label={`${t('codePanel.title')} ${language}`}
      >
        <code className="block min-w-max">
          {lines.map((line: string, index: number) => (
            <span
              className={[
                'grid grid-cols-[38px_minmax(0,1fr)] whitespace-pre pe-3.5',
                index === activeLine
                  ? 'bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-foreground shadow-[inset_2px_0_var(--accent)]'
                  : '',
              ].join(' ')}
              key={`${index}-${line}`}
            >
              <span className="select-none pe-2.5 text-end text-text-muted opacity-70" aria-hidden="true">{index + 1}</span>
              <span>{line || ' '}</span>
            </span>
          ))}
        </code>
      </pre>
    </aside>
  );
}
