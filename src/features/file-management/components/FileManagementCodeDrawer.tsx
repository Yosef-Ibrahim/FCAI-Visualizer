// @ts-check

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import CodePanel from '@/components/shared/CodePanel';
import { useT } from '@/hooks/useT';
import { useViewportMode } from '@/hooks/useViewportMode';
import {
  FMX_CODE_DRAWER_BODY_CLASS,
  FMX_CODE_DRAWER_BOTTOM_CLASS,
  FMX_CODE_DRAWER_CLASS,
} from '../fmxStyles';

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
export interface FileManagementCodeDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  codeByLang: Record<string, string>;
  activeLine: number;
  lang: string;
  onLangChange: (lang: string) => void;
}
export default function FileManagementCodeDrawer({
  open,
  onOpenChange,
  codeByLang,
  activeLine,
  lang,
  onLangChange,
}: FileManagementCodeDrawerProps) {
  const t = useT('fileManagement');
  const viewport = useViewportMode();
  const side = viewport === 'mobile' ? 'bottom' : 'right';

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={side}
        className={side === 'bottom' ? `${FMX_CODE_DRAWER_CLASS} ${FMX_CODE_DRAWER_BOTTOM_CLASS}` : FMX_CODE_DRAWER_CLASS}
      >
        <SheetHeader>
          <SheetTitle>{t('code.title')}</SheetTitle>
          <SheetDescription className="sr-only">{t('code.description')}</SheetDescription>
        </SheetHeader>
        <div className={FMX_CODE_DRAWER_BODY_CLASS}>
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
