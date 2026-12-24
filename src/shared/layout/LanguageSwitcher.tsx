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

const MENU_CLASS = [
  'min-w-[168px] rounded-[12px] border border-border bg-surface p-1 text-foreground ring-0',
  'shadow-[0_18px_40px_color-mix(in_srgb,#000_22%,transparent)]',
].join(' ');

// Checked rows fill with the accent; unselected rows keep the body ink on hover
// and focus, because shadcn's `focus:**:text-accent-foreground` would otherwise
// paint their label with the primary ink.
const ITEM_CLASS = [
  'cursor-pointer rounded-[8px] py-[7px] ps-2.5 pe-8',
  'transition-[background-color,color] duration-120',
  'data-[state=checked]:bg-accent data-[state=checked]:text-accent-ink',
  'data-[state=checked]:hover:bg-accent data-[state=checked]:focus:bg-accent',
  'data-[state=checked]:hover:text-accent-ink data-[state=checked]:focus:text-accent-ink',
  'not-data-[state=checked]:hover:bg-surface-2 not-data-[state=checked]:focus:bg-surface-2',
  'not-data-[state=checked]:hover:text-foreground not-data-[state=checked]:focus:text-foreground',
  '[&:is(:hover,:focus):not([data-state=checked])_*]:text-foreground',
  '[&>span:first-child]:end-2 [&>span:first-child]:start-auto',
].join(' ');

export default function LanguageSwitcher() {
  const { locale, setLocale, locales, isRTL } = useLocale();
  const t = useT();

  return (
    <Select value={locale} onValueChange={setLocale} dir={isRTL ? 'rtl' : 'ltr'}>
      <SelectTrigger
        className="min-h-[42px] cursor-pointer gap-1.5 px-[13px] py-0 text-foreground max-[720px]:px-2 [&_[data-slot=select-value]]:max-w-[140px] [&_[data-slot=select-value]]:truncate [&_[data-slot=select-value]]:text-xs [&_[data-slot=select-value]]:leading-[normal] [&_[data-slot=select-value]]:font-bold [&_[data-slot=select-value]]:text-foreground"
        aria-label={t('settings.language')}
      >
        <Languages size={16} aria-hidden="true" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        className={MENU_CLASS}
        position="popper"
        align="end"
        sideOffset={6}
      >
        {locales.map((language) => (
          <SelectItem key={language.code} value={language.code} className={ITEM_CLASS}>
            {language.nativeName}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
