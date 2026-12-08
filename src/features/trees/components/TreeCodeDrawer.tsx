import { useState } from 'react';
import { Check, Clipboard, Code2, X } from 'lucide-react';
import { useT } from '../../../hooks/useT';
import type { AnyTreeStep, TreeCodeLang, TreeVisualizerType } from '../treesStore';
import { binaryCodeTrace, helperOptions, treeCodeView } from '../utils/treeCodeTrace';
import {
  TX_CODE_BTN_CLASS,
  TX_CODE_CLASS,
  TX_CODE_CLOSE_CLASS,
  TX_CODE_COPY_CLASS,
  TX_CODE_GROUP_CLASS,
  TX_CODE_HEADER_CLASS,
  TX_CODE_HELPER_CLASS,
  TX_CODE_LINES_CLASS,
  TX_CODE_SELECT_CLASS,
  TX_CODE_TITLE_CLASS,
  TX_CODE_TOOLBAR_CLASS,
  txCodeLineClass,
} from '../txStyles';

const LANGUAGES: ReadonlyArray<readonly [TreeCodeLang, string]> = [
  ['js', 'JS'],
  ['python', 'Python'],
  ['cpp', 'C++'],
  ['csharp', 'C#'],
  ['java', 'Java'],
];

export interface TreeCodeDrawerProps {
  type: TreeVisualizerType;
  lang: TreeCodeLang;
  onLangChange: (lang: string) => void;
  step: AnyTreeStep | null;
  operation: string;
  stepIndex: number;
  onClose: () => void;
}

export default function TreeCodeDrawer({
  type,
  lang,
  onLangChange,
  step,
  operation,
  stepIndex,
  onClose,
}: TreeCodeDrawerProps) {
  const t = useT();
  const [mode, setMode] = useState('visualizer');
  const [manual, setManual] = useState<{ stepIndex: number; helper: string } | null>(null);
  const [copyStatus, setCopyStatus] = useState('');
  const trace = binaryCodeTrace(type, operation, step);
  const options = helperOptions(type);
  const helper = manual && manual.stepIndex === stepIndex && manual.helper
    ? manual.helper
    : options.includes(trace.helper) ? trace.helper : 'insert';

  const view = treeCodeView(type, lang, { mode, helper, semantic: trace.semantic });
  const lines = view.source.split('\n');

  const copySource = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard unavailable');
      await navigator.clipboard.writeText(view.source);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('error');
    }
  };

  return (
    <aside className={TX_CODE_CLASS} aria-label={t('codePanel.ariaLabel')}>
      <header className={TX_CODE_HEADER_CLASS}>
        <h2 className={TX_CODE_TITLE_CLASS}><Code2 size={16} aria-hidden="true" /> {t('codePanel.title')}</h2>
        <div className={TX_CODE_GROUP_CLASS} role="group" aria-label={t('codePanel.modeLabel')}>
          <button
            type="button"
            className={TX_CODE_BTN_CLASS}
            aria-pressed={mode === 'visualizer'}
            onClick={() => setMode('visualizer')}
          >
            {t('codePanel.visualizerMode')}
          </button>
          <button
            type="button"
            className={TX_CODE_BTN_CLASS}
            aria-pressed={mode === 'implementation'}
            onClick={() => setMode('implementation')}
          >
            {t('codePanel.fullImplementation')}
          </button>
        </div>
        <button
          type="button"
          className={`${TX_CODE_BTN_CLASS} ${TX_CODE_CLOSE_CLASS}`}
          onClick={onClose}
          aria-label={t('actions.close')}
        >
          <X size={16} />
        </button>
      </header>

      <div className={TX_CODE_TOOLBAR_CLASS}>
        {mode === 'visualizer' && (
          <label className={TX_CODE_HELPER_CLASS}>
            <span>{t('codePanel.helperLabel')}</span>
            <select
              className={TX_CODE_SELECT_CLASS}
              value={helper}
              onChange={(event) => setManual({ stepIndex, helper: event.target.value })}
            >
              {options.map((key) => (
                <option key={key} value={key}>{key}</option>
              ))}
            </select>
          </label>
        )}
        <div className={TX_CODE_GROUP_CLASS} role="group" aria-label={t('codePanel.languageLabel')}>
          {LANGUAGES.map(([key, label]) => (
            <button
              type="button"
              key={key}
              className={TX_CODE_BTN_CLASS}
              aria-pressed={lang === key}
              onClick={() => onLangChange(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <button type="button" className={`${TX_CODE_BTN_CLASS} ${TX_CODE_COPY_CLASS}`} onClick={copySource}>
          {copyStatus === 'copied' ? <Check size={14} /> : <Clipboard size={14} />}
          <span>{copyStatus === 'copied' ? t('codePanel.copied') : t('codePanel.copy')}</span>
        </button>
      </div>

      <ol className={TX_CODE_LINES_CLASS}>
        {lines.map((line, index) => (
          <li
            key={`${index}-${line}`}
            className={txCodeLineClass(index === view.activeLine)}
            aria-current={index === view.activeLine ? 'step' : undefined}
          >
            <code>{line || ' '}</code>
          </li>
        ))}
      </ol>
    </aside>
  );
}
