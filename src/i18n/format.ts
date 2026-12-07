// ── Locale-aware number & date formatting ───────────────────────────────────
// Plain functions (no React) so imperative canvas code can call them too.
import {
  DEFAULT_LOCALE,
  DIGITS_STORAGE_KEY,
  getLocaleMeta,
} from './config';
import type { DigitsPreference } from './config';

export function readDigitsPreference(): DigitsPreference | null {
  try {
    const stored = localStorage.getItem(DIGITS_STORAGE_KEY);
    if (stored === 'latn' || stored === 'arab') return stored;
  } catch {
    /* ignore */
  }
  return null;
}

/**
 * Build an Intl locale tag honoring the user's digit-prefix preference and the
 * locale's default numbering system (Arabic defaults to Western digits).
 */
function buildTag(locale: string): string {
  const numberingSystem =
    readDigitsPreference() ?? getLocaleMeta(locale)?.defaultNumberingSystem ?? 'latn';
  return new Intl.Locale(locale, { numberingSystem }).toString();
}

/** Format a number with the locale's grouping/decimal rules. */
export function formatNumber(
  value: number,
  locale: string = DEFAULT_LOCALE,
  options: Intl.NumberFormatOptions = {},
): string {
  try {
    return new Intl.NumberFormat(buildTag(locale), options).format(value);
  } catch {
    return new Intl.NumberFormat(locale, options).format(value);
  }
}

export function formatPercent(value: number, locale: string = DEFAULT_LOCALE): string {
  return formatNumber(value, locale, {
    style: 'percent',
    maximumFractionDigits: 0,
  });
}

export function formatDate(
  value: Date | number,
  locale: string = DEFAULT_LOCALE,
  options?: Intl.DateTimeFormatOptions,
): string {
  const opts: Intl.DateTimeFormatOptions = options ?? { dateStyle: 'medium' };
  try {
    return new Intl.DateTimeFormat(buildTag(locale), opts).format(value);
  } catch {
    return new Intl.DateTimeFormat(locale, opts).format(value);
  }
}

export function formatTime(value: Date | number, locale: string = DEFAULT_LOCALE): string {
  return formatDate(value, locale, { hour: '2-digit', minute: '2-digit' });
}
