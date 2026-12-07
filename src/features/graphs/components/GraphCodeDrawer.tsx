// @ts-check

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import CodePanel from '@/components/shared/CodePanel';
import { useT } from '@/hooks/useT';
import { useViewportMode } from '@/hooks/useViewportMode';
import { VIZ_CODE_DRAWER_BODY_CLASS, VIZ_CODE_DRAWER_CLASS } from '@/shared/styles/vizShell.js';
import { GX_CODE_DRAWER_EXTRA_CLASS } from '../gxStyles';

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
export interface GraphCodeDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  codeByLang: Record<string, string>;
  activeLine: number;
  lang: string;
  onLangChange: (lang: string) => void;
}
export default function GraphCodeDrawer({
  open,
  onOpenChange,
  codeByLang,
  activeLine,
  lang,
  onLangChange,
}: GraphCodeDrawerProps) {
  const t = useT('graphs');
  const viewport = useViewportMode();
  const side = viewport === 'mobile' ? 'bottom' : 'right';

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={side}
        className={`${VIZ_CODE_DRAWER_CLASS} ${GX_CODE_DRAWER_EXTRA_CLASS}`}
      >
        <SheetHeader>
          <SheetTitle>{t('code.title')}</SheetTitle>
          <SheetDescription className="sr-only">{t('code.description')}</SheetDescription>
        </SheetHeader>
        <div className={VIZ_CODE_DRAWER_BODY_CLASS}>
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
