// @ts-check

import { useMemo } from 'react';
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
import { useT } from '@/hooks/useT';

/** @type {Record<string, string>} */
const LANG_LABELS = {
  js: 'JS',
  python: 'Python',
  cpp: 'C++',
  java: 'Java',
  csharp: 'C#',
};

export interface SearchingCodeBlockProps {
  /** Language-keyed source snippets. */
  codeByLang: Record<string, string> | null | undefined;
  codeLang: string;
  activeCodeLine: number;
  onCodeLangChange: (language: string) => void;
}

/**
 * Implementation block for Searching Visualizer built with `ui/code-block`
 * and driven by Zustand `codeLang` & `activeCodeLine`.
 */
export default function SearchingCodeBlock({
  codeByLang,
  codeLang,
  activeCodeLine,
  onCodeLangChange,
}: SearchingCodeBlockProps) {
  const t = useT();

  const availableLangs = useMemo(
    () => (codeByLang ? Object.keys(LANG_LABELS).filter((key) => (codeByLang[key] ?? '').length > 0) : []),
    [codeByLang],
  );

  const effectiveLang = availableLangs.includes(codeLang)
    ? codeLang
    : availableLangs.includes('js')
      ? 'js'
      : (availableLangs[0] ?? 'js');

  const resolvedSnippet = codeByLang ? (codeByLang[effectiveLang] ?? '') : '';
  if (!resolvedSnippet) return null;

  const lines = resolvedSnippet.replace(/\n$/, '').split('\n');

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
              onClick={() => onCodeLangChange(key)}
              title={t('codePanel.viewIn', { lang: LANG_LABELS[key as keyof typeof LANG_LABELS] ?? key })}
            >
              {LANG_LABELS[key as keyof typeof LANG_LABELS] ?? key}
            </Button>
          ))}
        </div>

        <CodeBlockActions className="opacity-100">
          <CodeBlockCopyButton value={resolvedSnippet} />
        </CodeBlockActions>
      </CodeBlockHeader>

      <CodeBlockContent
        lineNumbers
        className="max-h-72 text-[11px] !border-0 !rounded-none !bg-transparent"
      >
        {lines.map((line: string, idx: number) => (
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
