// @ts-check

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import CodePanel from '@/components/shared/CodePanel';
import { useT } from '@/hooks/useT';
import { useViewportMode } from '@/hooks/useViewportMode';
import { VIZ_CODE_DRAWER_BODY_CLASS, VIZ_CODE_DRAWER_CLASS } from '@/shared/styles/vizShell.js';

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
export interface CodeDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  codeByLang: Record<string, string>;
  activeLine: number;
  lang: string;
  onLangChange: (lang: string) => void;
}

export default function CodeDrawer({
  open,
  onOpenChange,
  codeByLang,
  activeLine,
  lang,
  onLangChange,
}: CodeDrawerProps) {
  const t = useT();
  const viewport = useViewportMode();
  const side = viewport === 'mobile' ? 'bottom' : 'right';

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={side} className={VIZ_CODE_DRAWER_CLASS}>
        <SheetHeader>
          <SheetTitle>{t('dataStructures:visualizer.code.title')}</SheetTitle>
          <SheetDescription className="sr-only">
            {t('dataStructures:visualizer.code.description')}
          </SheetDescription>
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
