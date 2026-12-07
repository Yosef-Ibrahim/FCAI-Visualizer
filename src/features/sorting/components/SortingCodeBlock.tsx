// @ts-check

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

/**
 * @typedef {Object} SortingCodeBlockProps
 * @property {Record<string, string> | null} codeByLang Language-keyed source snippets.
 * @property {string[]} availableLangs
 * @property {string} codeLang
 * @property {number} activeCodeLine
 * @property {(language: string) => void} onSelectLang
 */

/**
 * Implementation block for Sorting Visualizer built with `ui/code-block`.
 *
 * @param {SortingCodeBlockProps} props
 * @returns {import('react').ReactElement | null}
 */
export interface SortingCodeBlockProps {
  codeByLang: Record<string, string> | null | undefined;
  availableLangs: string[];
  codeLang: string;
  activeCodeLine: number;
  onSelectLang: (language: string) => void;
}

export default function SortingCodeBlock({
  codeByLang,
  availableLangs,
  codeLang,
  activeCodeLine,
  onSelectLang,
}: SortingCodeBlockProps) {
  const t = useT();
  const resolvedSnippet = codeByLang ? (codeByLang[codeLang] ?? '') : '';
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
              aria-selected={codeLang === key}
              variant={codeLang === key ? 'secondary' : 'ghost'}
              size="xs"
              onClick={() => onSelectLang(key)}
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

      <CodeBlockContent lineNumbers wrap className="max-h-72 text-[11px]">
        {lines.map((line: string, idx: number) => (
          <CodeBlockLine
            key={`${codeLang}-${idx}`}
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
