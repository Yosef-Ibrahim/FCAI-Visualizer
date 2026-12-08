// @ts-check

import { useMemo } from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useT } from '@/hooks/useT';
import { CODE_LANGS, LANG_LABELS, activeLineFor, codeLinesFor } from '../engine/listings';
import {
  CX_CODE_BLOCK_CLASS,
  CX_RAIL_CARD_CLASS,
  CX_RAIL_CARD_HEAD_CLASS,
  CX_RAIL_CARD_TITLE_CLASS,
  CX_TABS_LIST_CLASS,
  CX_TAB_CLASS,
  cxCodeLineClass,
} from '../cxStyles';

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
    <section className={CX_RAIL_CARD_CLASS} aria-labelledby="cx-code-title">
      <div className={CX_RAIL_CARD_HEAD_CLASS}>
        <h2 id="cx-code-title" className={CX_RAIL_CARD_TITLE_CLASS}>{t('compression:visualizer.code.title')}</h2>
      </div>
      <Tabs
        value={lang}
        onValueChange={(value) => { if (value) onLangChange(value); }}
      >
        <TabsList variant="line" aria-label={t('compression:visualizer.code.language')} className={CX_TABS_LIST_CLASS}>
          {CODE_LANGS.map((code) => (
            <TabsTrigger key={code} value={code} className={CX_TAB_CLASS}>
              {(LANG_LABELS as Record<string, string>)[code]}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <pre className={CX_CODE_BLOCK_CLASS} dir="ltr">
        <code>
          {lines.map((line, index) => (
            <span key={index} className={cxCodeLineClass(index === activeLine)}>
              {line || ' '}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
    </section>
  );
}
