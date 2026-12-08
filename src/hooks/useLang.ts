import { useState } from 'react';

const STORAGE_KEY = 'fcai_visualizer_lang';
const VALID_LANGS = ['js', 'python', 'cpp', 'java', 'csharp'] as const;

export type CodeLanguage = (typeof VALID_LANGS)[number];

function isValidLang(value: string | null): value is CodeLanguage {
  return value !== null && (VALID_LANGS as readonly string[]).includes(value);
}

export function useLang(
  defaultLang: CodeLanguage = 'js',
): [CodeLanguage, (newLang: string) => void] {
  const [lang, setLangState] = useState<CodeLanguage>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (isValidLang(stored)) return stored;
    } catch {
      /* localStorage blocked in some envs */
    }
    return defaultLang;
  });

  const setLang = (newLang: string): void => {
    if (!isValidLang(newLang)) return;
    setLangState(newLang);
    try {
      localStorage.setItem(STORAGE_KEY, newLang);
    } catch {
      /* ignore */
    }
  };

  return [lang, setLang];
}
