import { Code2 } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useT } from '../../hooks/useT';

const LANG_LABELS = {
  js: 'JS',
  python: 'Python',
  cpp: 'C++',
  java: 'Java',
  csharp: 'C#',
};

export default function CodePanel({ codeByLang, codeSnippet, activeLine, lang = 'js', setLang }) {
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

  return (
    <section className="panel-card code-container shared-code-panel" aria-label={t('codePanel.ariaLabel')}>
      <div className="shared-code-heading">
        <h3><Code2 size={17} /> {t('codePanel.title')}</h3>
        {codeByLang && setLang && (
          <ToggleGroup
            type="single"
            value={effectiveLang}
            onValueChange={(value) => {
              if (value) setLang(value);
            }}
            variant="outline"
            size="sm"
            className="max-w-full flex-wrap justify-end"
            aria-label="Programming language"
          >
            {availableLangs.map((key) => (
              <ToggleGroupItem
                key={key}
                value={key}
                title={t('codePanel.viewIn', { lang: LANG_LABELS[key] })}
              >
                {LANG_LABELS[key]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
      </div>
      <pre><code>
        {resolvedSnippet.split('\n').map((line, idx) => (
          <span key={`${idx}-${line}`} className={`code-line${activeLine === idx ? ' active' : ''}`}>
            <span className="line-num" aria-hidden="true">{idx + 1}</span>
            <span className="line-text">{line || ' '}</span>
          </span>
        ))}
      </code></pre>
    </section>
  );
}
