import { useState } from 'react';
import { Check, Clipboard, Code2, X } from 'lucide-react';
import { useT } from '../../../hooks/useT';
import { binaryCodeTrace, helperOptions, treeCodeView } from '../utils/treeCodeTrace.js';

const LANGUAGES = [
  ['js', 'JS'],
  ['python', 'Python'],
  ['cpp', 'C++'],
  ['csharp', 'C#'],
  ['java', 'Java'],
];

export default function TreeCodeDrawer({
  type,
  lang,
  onLangChange,
  step,
  operation,
  stepIndex,
  onClose,
}) {
  const t = useT();
  const [mode, setMode] = useState('visualizer');
  const [manual, setManual] = useState(null);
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
    <aside className="tx-code" aria-label={t('codePanel.ariaLabel')}>
      <header className="tx-code-header">
        <h2><Code2 size={16} aria-hidden="true" /> {t('codePanel.title')}</h2>
        <div className="tx-code-modes" role="group" aria-label={t('codePanel.modeLabel')}>
          <button
            type="button"
            aria-pressed={mode === 'visualizer'}
            onClick={() => setMode('visualizer')}
          >
            {t('codePanel.visualizerMode')}
          </button>
          <button
            type="button"
            aria-pressed={mode === 'implementation'}
            onClick={() => setMode('implementation')}
          >
            {t('codePanel.fullImplementation')}
          </button>
        </div>
        <button type="button" className="tx-code-close" onClick={onClose} aria-label={t('actions.close')}>
          <X size={16} />
        </button>
      </header>

      <div className="tx-code-toolbar">
        {mode === 'visualizer' && (
          <label className="tx-code-helper">
            <span>{t('codePanel.helperLabel')}</span>
            <select
              value={helper}
              onChange={(event) => setManual({ stepIndex, helper: event.target.value })}
            >
              {options.map((key) => (
                <option key={key} value={key}>{key}</option>
              ))}
            </select>
          </label>
        )}
        <div className="tx-code-langs" role="group" aria-label={t('codePanel.languageLabel')}>
          {LANGUAGES.map(([key, label]) => (
            <button
              type="button"
              key={key}
              aria-pressed={lang === key}
              onClick={() => onLangChange(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <button type="button" className="tx-code-copy" onClick={copySource}>
          {copyStatus === 'copied' ? <Check size={14} /> : <Clipboard size={14} />}
          <span>{copyStatus === 'copied' ? t('codePanel.copied') : t('codePanel.copy')}</span>
        </button>
      </div>

      <ol className="tx-code-lines">
        {lines.map((line, index) => (
          <li
            key={`${index}-${line}`}
            className={index === view.activeLine ? 'is-active' : ''}
            aria-current={index === view.activeLine ? 'step' : undefined}
          >
            <code>{line || ' '}</code>
          </li>
        ))}
      </ol>
    </aside>
  );
}
