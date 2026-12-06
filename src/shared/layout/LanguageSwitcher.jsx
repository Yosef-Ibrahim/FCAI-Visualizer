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
  const { locale, setLocale, locales, isRTL } = useLocale();
  const t = useT();

  return (
    <Select value={locale} onValueChange={setLocale} dir={isRTL ? 'rtl' : 'ltr'}>
      <SelectTrigger
        className="min-h-[42px] cursor-pointer gap-1.5 px-[13px] py-0 text-foreground max-[720px]:px-2 [&_[data-slot=select-value]]:max-w-[140px] [&_[data-slot=select-value]]:truncate [&_[data-slot=select-value]]:text-xs [&_[data-slot=select-value]]:font-bold [&_[data-slot=select-value]]:text-foreground"
        aria-label={t('settings.language')}
      >
        <Languages size={16} aria-hidden="true" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        className="lang-switcher-content"
        position="popper"
        align="end"
        sideOffset={6}
      >
        {locales.map((language) => (
          <SelectItem key={language.code} value={language.code}>
            {language.nativeName}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
