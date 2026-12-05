import { Languages } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import { useT } from '../../hooks/useT';
import { useLocale } from '../../hooks/useLocale';

export default function LanguageSwitcher() {
  const { locale, setLocale, locales } = useLocale();
  const t = useT();

  return (
    <Select value={locale} onValueChange={setLocale}>
      <SelectTrigger className="lang-switcher" aria-label={t('settings.language')}>
        <Languages size={16} aria-hidden="true" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {locales.map((language) => (
          <SelectItem key={language.code} value={language.code}>
            {language.nativeName}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
