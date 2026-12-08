// ── Locale registry & constants ─────────────────────────────────────────────
// Languages are auto-discovered from ./locales/<code>/meta.json — adding a new
// language requires no code changes: create the folder, add meta.json plus one
// JSON file per namespace, fill in ar-style translations, and it appears in the
// switcher automatically.

export type LocaleCode = 'en' | 'ar' | 'ja' | 'zh' | (string & {});
export type TextDirection = 'ltr' | 'rtl';
export type DigitsPreference = 'latn' | 'arab';

export interface LocaleMetaRaw {
  name: string;
  nativeName: string;
  dir?: TextDirection;
  fontFamily?: string;
  defaultNumberingSystem?: string;
}

export interface LocaleMeta extends Omit<LocaleMetaRaw, 'dir'> {
  code: string;
  dir: TextDirection;
}

export const DEFAULT_LOCALE = 'en';
export const FALLBACK_LOCALE = 'en';

// All localStorage keys are prefixed `fcai_visualizer_`.
export const LOCALE_STORAGE_KEY = 'fcai_visualizer_locale';
export const DIGITS_STORAGE_KEY = 'fcai_visualizer_digits'; // 'latn' | 'arab'
export const URL_LANG_PARAM = 'lang';

export const DEFAULT_DIGITS: DigitsPreference = 'latn';
export const DIGITS_CHOICES: readonly DigitsPreference[] = ['latn', 'arab'];

// Eager meta glob — tiny files, needed synchronously by the switcher and <html> setup.
const metaModules = import.meta.glob<LocaleMetaRaw>('./locales/*/meta.json', {
  eager: true,
  import: 'default',
});

// Canonical namespace list (what "en" carries). Every locale provides the same set.
const messageModules = import.meta.glob([
  './locales/*/*.json',
  '!./locales/*/meta.json',
]);

const codeFromPath = (path: string): string => path.split('/')[2] ?? '';
const nsFromPath = (path: string): string => path.replace(/\.json$/, '').split('/')[3] ?? '';

export const NAMESPACES: string[] = Array.from(
  new Set(
    Object.keys(messageModules)
      .filter((path) => codeFromPath(path) === DEFAULT_LOCALE)
      .map(nsFromPath)
      .filter(Boolean),
  ),
).filter((ns) => ns !== 'meta');

export const SUPPORTED_LOCALES: LocaleMeta[] = Object.entries(metaModules)
  .map(([path, meta]): LocaleMeta => {
    const { dir, ...rest } = meta;
    return {
      code: codeFromPath(path),
      dir: dir === 'rtl' ? 'rtl' : 'ltr',
      ...rest,
    };
  })
  .sort((a, b) =>
    a.code === DEFAULT_LOCALE ? -1 : b.code === DEFAULT_LOCALE ? 1 : a.code.localeCompare(b.code),
  );

export function isSupportedLocale(code: string | null | undefined): code is string {
  return Boolean(code) && SUPPORTED_LOCALES.some((l) => l.code === code);
}

export function getLocaleMeta(code: string): LocaleMeta | null {
  return SUPPORTED_LOCALES.find((l) => l.code === code) || null;
}

export function isRTL(code: string): boolean {
  return getLocaleMeta(code)?.dir === 'rtl';
}

export function localeDir(code: string): TextDirection {
  return isRTL(code) ? 'rtl' : 'ltr';
}

// ── Resolution order: URL ?lang= → localStorage → navigator → default ──────
export function resolveInitialLocale(): string {
  let fromUrl: string | null = null;
  try {
    fromUrl = new URLSearchParams(window.location.search).get(URL_LANG_PARAM) ?? null;
  } catch {
    // ignore malformed URLs
  }
  if (fromUrl && isSupportedLocale(fromUrl)) return fromUrl;

  let stored: string | null = null;
  try {
    stored ??= localStorage.getItem(LOCALE_STORAGE_KEY);
  } catch {
    // Safari/private mode can block localStorage
  }
  if (stored && isSupportedLocale(stored)) return stored;

  const candidates =
    navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language];
  for (const tag of candidates) {
    const base = String(tag || '').toLowerCase().split('-')[0];
    if (isSupportedLocale(base)) return base;
  }
  return DEFAULT_LOCALE;
}
