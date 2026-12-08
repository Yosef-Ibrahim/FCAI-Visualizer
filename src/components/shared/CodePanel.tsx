import { Code2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from '@/components/ui/code-block';
import { useT } from '../../hooks/useT';

const LANG_LABELS = {
  js: 'JS',
  python: 'Python',
  cpp: 'C++',
  java: 'Java',
  csharp: 'C#',
};

export interface CodePanelProps { codeByLang?: Record<string, string>; codeSnippet?: string; activeLine?: number; lang?: string; setLang?: (next: string) => void; tabClassName?: string; }
export default function CodePanel({ codeByLang, codeSnippet, activeLine, lang = 'js', setLang, tabClassName }: CodePanelProps) {
  const t = useT();
  // Tabs follow data: only offer languages this algorithm actually has snippets for.
  const availableLangs = codeByLang
    ? Object.keys(LANG_LABELS).filter((key) => (codeByLang[key] ?? '').length > 0)
    : [];
  // Keep a valid selection even when the persisted lang has no snippets here.
  const effectiveLang = availableLangs.includes(lang)
    ? lang
    : (availableLangs.includes('js') ? 'js' : availableLangs[0] ?? 'js');
  const resolvedSnippet = codeByLang
    ? (codeByLang[effectiveLang] ?? '')
    : (codeSnippet ?? '');

  if (!resolvedSnippet) return null;
  const lines = resolvedSnippet.replace(/\n$/, '').split('\n');

  return (
    <section className="shared-code-panel" aria-label={t('codePanel.ariaLabel')}>
      <CodeBlock size="sm" className="shrink-0 bg-card text-card-foreground">
        <CodeBlockHeader className="flex-wrap justify-between border-b pb-2">
          <CodeBlockTitle className="flex items-center gap-1.5">
            <Code2 className="size-4" />
            <span>{t('codePanel.title')}</span>
          </CodeBlockTitle>

          {codeByLang && setLang && (
            <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Programming language">
              {availableLangs.map((key) => (
                <Button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={effectiveLang === key}
                  variant={effectiveLang === key ? 'secondary' : 'ghost'}
                  size="xs"
                  className={tabClassName}
                  onClick={() => setLang(key)}
                  title={t('codePanel.viewIn', { lang: LANG_LABELS[key as keyof typeof LANG_LABELS] ?? key })}
                >
                  {LANG_LABELS[key as keyof typeof LANG_LABELS] ?? key}
                </Button>
              ))}
            </div>
          )}

          <CodeBlockActions className="opacity-100">
            <CodeBlockCopyButton value={resolvedSnippet} />
          </CodeBlockActions>
        </CodeBlockHeader>

        <CodeBlockContent
          lineNumbers
          className="max-h-72 text-[11px] !border-0 !rounded-none !bg-transparent"
        >
          {lines.map((line, idx) => (
            <CodeBlockLine
              key={`${effectiveLang}-${idx}`}
              variant={activeLine === idx ? 'highlighted' : 'default'}
              className={
                activeLine === idx
                  ? 'bg-primary/20 text-foreground font-semibold border-l-2 border-primary'
                  : undefined
              }
            >
              {line}
            </CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </section>
  );
}
