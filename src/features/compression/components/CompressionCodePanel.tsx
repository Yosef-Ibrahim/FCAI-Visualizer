// @ts-check

import { useMemo } from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useT } from '@/hooks/useT';
import { CODE_LANGS, LANG_LABELS, activeLineFor, codeLinesFor } from '../engine/listings';

/**
 * @param {object} props
 * @param {string} props.algoId
 * @param {string} props.lang
 * @param {object|null} props.step
 * @param {(lang: string) => void} props.onLangChange
 */
interface CompressionCodePanelProps {
  algoId: string;
  lang: string;
  step: { type?: string } | null;
  onLangChange: (lang: string) => void;
}

export default function CompressionCodePanel({ algoId, lang, step, onLangChange }: CompressionCodePanelProps) {
  const t = useT();
  const lines = useMemo(() => codeLinesFor(algoId, lang), [algoId, lang]);
  const activeLine = activeLineFor(algoId, step);

  return (
    <section className="cx-rail-card cx-code" aria-labelledby="cx-code-title">
      <div className="cx-rail-card__head">
        <h2 id="cx-code-title">{t('compression:visualizer.code.title')}</h2>
      </div>
      <Tabs
        value={lang}
        onValueChange={(value) => { if (value) onLangChange(value); }}
      >
        <TabsList variant="line" aria-label={t('compression:visualizer.code.language')} className="cx-tabs__list">
          {CODE_LANGS.map((code) => (
            <TabsTrigger key={code} value={code} className="cx-tab">
              {(LANG_LABELS as Record<string, string>)[code]}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <pre className="cx-code__block" dir="ltr">
        <code>
          {lines.map((line, index) => (
            <span key={index} className={`cx-code__line${index === activeLine ? ' is-active' : ''}`}>
              {line || ' '}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
    </section>
  );
}
