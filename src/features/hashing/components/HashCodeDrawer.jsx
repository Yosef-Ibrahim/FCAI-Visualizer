// @ts-check

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import CodePanel from '@/components/shared/CodePanel';
import { useT } from '@/hooks/useT';
import { useViewportMode } from '@/hooks/useViewportMode';

/**
 * @param {{
 *   open: boolean,
 *   onOpenChange: (open: boolean) => void,
 *   codeByLang: Record<string, string>,
 *   activeLine: number,
 *   lang: string,
 *   onLangChange: (lang: string) => void,
 * }} props
 */
export default function HashCodeDrawer({
  open,
  onOpenChange,
  codeByLang,
  activeLine,
  lang,
  onLangChange,
}) {
  const t = useT('hashing');
  const viewport = useViewportMode();
  const side = viewport === 'mobile' ? 'bottom' : 'right';

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={side}
        className={side === 'bottom' ? 'hx-code-drawer is-bottom' : 'hx-code-drawer'}
      >
        <SheetHeader>
          <SheetTitle>{t('code.title')}</SheetTitle>
          <SheetDescription className="sr-only">{t('code.description')}</SheetDescription>
        </SheetHeader>
        <div className="hx-code-drawer__body">
          <CodePanel
            codeByLang={codeByLang}
            activeLine={activeLine}
            lang={lang}
            setLang={onLangChange}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
