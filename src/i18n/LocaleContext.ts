import { createContext } from 'react';
import type { DigitsPreference, LocaleMeta } from './config';

export interface LocaleContextValue {
  locale: string;
  meta: LocaleMeta | null;
  isRTL: boolean;
  locales: LocaleMeta[];
  digits: DigitsPreference;
  setLocale: (next: string) => void;
  setDigits: (next: string) => void;
  ready: boolean;
}

export const LocaleContext = createContext<LocaleContextValue | null>(null);
