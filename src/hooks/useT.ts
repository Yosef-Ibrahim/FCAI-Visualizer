import { useTranslation } from 'react-i18next';

export type TranslateFn = (key: string, options?: Record<string, unknown>) => string;

/**
 * Translation hook tied to the active locale.
 * Keys are namespaced when no namespace is passed, e.g. t('home:hero.title').
 */
export function useT(namespace?: string): TranslateFn {
  const { t } = useTranslation(namespace || 'common');
  return t as unknown as TranslateFn;
}

export default useT;
