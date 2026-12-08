import * as React from 'react';
import type { GrammarState } from 'shiki/core';

import { loadHighlighter } from '@/lib/highlighter';
import type { LanguageHighlighter } from '@/lib/highlighter';

interface LoadedHighlighter {
  language: string;
  highlighter: LanguageHighlighter | null;
}

interface HighlightProgress {
  highlighter: LanguageHighlighter | null;
  text: string;
  lines: React.ReactNode[][];
  state?: GrammarState;
}

export function useHighlightedCode(
  value: string,
  language: string,
): Array<string | React.ReactNode[]> {
  // A trailing newline would render as an extra empty line.
  const code = value.endsWith('\n') ? value.slice(0, -1) : value;
  const [loaded, setLoaded] = React.useState<LoadedHighlighter | null>(null);
  const highlighter = loaded?.language === language ? loaded.highlighter : null;

  React.useEffect(() => {
    let cancelled = false;

    loadHighlighter(language)
      .then((next) => {
        if (!cancelled) {
          setLoaded({ language, highlighter: next });
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [language]);

  // The complete lines, highlighted. While the code streams, only the new
  // lines are tokenized, starting from the grammar state of the last one.
  const [done, setDone] = React.useState<HighlightProgress>({
    highlighter: null,
    text: '',
    lines: [],
    state: undefined,
  });

  let next: HighlightProgress = done;

  if (next.highlighter !== highlighter || !code.startsWith(next.text)) {
    next = { highlighter, text: '', lines: [] };
  }

  const end = code.lastIndexOf('\n') + 1;

  if (highlighter && end > next.text.length) {
    const result = highlighter.highlight(code.slice(next.text.length, end - 1), next.state);

    next = {
      highlighter,
      text: code.slice(0, end),
      lines: [...next.lines, ...result.lines],
      state: result.state,
    };
  }

  if (next !== done) {
    setDone(next);
  }

  // The last line is still being written, so it is tokenized on every render.
  const tail = code.slice(end);

  return React.useMemo(() => {
    if (!highlighter) {
      return code.split('\n');
    }

    return [...next.lines, highlighter.highlight(tail, next.state).lines[0]];
  }, [code, highlighter, next, tail]);
}
