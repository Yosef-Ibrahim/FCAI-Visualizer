// @ts-check

import { useEffect, useMemo } from 'react';
import { Code2 } from 'lucide-react';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from '@/components/ui/code-block';
import { Button } from '@/components/ui/button';
import { useLang } from '@/hooks/useLang';
import { useT } from '@/hooks/useT';
import { useVisualizerSortingStore } from '@/store/useVisualizerSortingStore';

/** @type {Record<string, string>} */
const LANG_LABELS = {
  js: 'JS',
  python: 'Python',
  cpp: 'C++',
  java: 'Java',
  csharp: 'C#',
};

/**
 * @typedef {Object} SortingCodeBlockProps
 * @property {Record<string, string> | null} codeByLang Language-keyed source snippets.
 */

/**
 * Implementation block for Sorting Visualizer built with `ui/code-block`
 * and driven by Zustand `codeLang` & `activeCodeLine`.
 *
 * @param {SortingCodeBlockProps} props
 * @returns {import('react').ReactElement | null}
 */
export default function SortingCodeBlock({ codeByLang }) {
  const t = useT();
  const [persistedLang, setPersistedLang] = /** @type {[string, (nextLang: string) => void]} */ (
    useLang('js')
  );

  const codeLang = useVisualizerSortingStore((s) => s.codeLang);
  const activeCodeLine = useVisualizerSortingStore((s) => s.activeCodeLine);
  const setCodeLang = useVisualizerSortingStore((s) => s.setCodeLang);

  const availableLangs = useMemo(
    () => (codeByLang ? Object.keys(LANG_LABELS).filter((key) => (codeByLang[key] ?? '').length > 0) : []),
    [codeByLang],
  );

  const effectiveLang = availableLangs.includes(codeLang)
    ? codeLang
    : availableLangs.includes('js')
      ? 'js'
      : (availableLangs[0] ?? 'js');

  useEffect(() => {
    if (persistedLang && persistedLang !== codeLang && availableLangs.includes(persistedLang)) {
      setCodeLang(persistedLang);
    }
  }, [persistedLang, codeLang, availableLangs, setCodeLang]);

  const resolvedSnippet = codeByLang ? (codeByLang[effectiveLang] ?? '') : '';
  if (!resolvedSnippet) return null;

  const lines = resolvedSnippet.replace(/\n$/, '').split('\n');

  /** @param {string} nextLang */
  const handleSelectLang = (nextLang) => {
    setCodeLang(nextLang);
    setPersistedLang(nextLang);
  };

  return (
    <CodeBlock size="sm" className="shrink-0 bg-card text-card-foreground">
      <CodeBlockHeader className="flex-wrap justify-between border-b pb-2">
        <CodeBlockTitle className="flex items-center gap-1.5">
          <Code2 className="size-4" />
          <span>{t('codePanel.title')}</span>
        </CodeBlockTitle>

        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Programming language">
          {availableLangs.map((key) => (
            <Button
              key={key}
              type="button"
              role="tab"
              aria-selected={effectiveLang === key}
              variant={effectiveLang === key ? 'secondary' : 'ghost'}
              size="xs"
              onClick={() => handleSelectLang(key)}
              title={t('codePanel.viewIn', { lang: LANG_LABELS[key] })}
            >
              {LANG_LABELS[key]}
            </Button>
          ))}
        </div>

        <CodeBlockActions className="opacity-100">
          <CodeBlockCopyButton value={resolvedSnippet} />
        </CodeBlockActions>
      </CodeBlockHeader>

      <CodeBlockContent lineNumbers wrap className="max-h-72 text-[11px]">
        {lines.map((line, idx) => (
          <CodeBlockLine
            key={`${effectiveLang}-${idx}`}
            variant={activeCodeLine === idx ? 'highlighted' : 'default'}
            className={
              activeCodeLine === idx
                ? 'bg-primary/20 text-foreground font-semibold border-l-2 border-primary'
                : undefined
            }
          >
            {line}
          </CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  );
}
