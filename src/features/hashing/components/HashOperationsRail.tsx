// @ts-check

import { useState } from 'react';
import { Play, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useT } from '@/hooks/useT';
import {
  VIZ_FIELD_CLASS,
  VIZ_FORM_CLASS,
  VIZ_NOTICE_CLASS,
  VIZ_NOTICE_ERROR_CLASS,
  VIZ_RAIL_CLASS,
} from '@/shared/styles/vizShell.js';
import {
  HX_CONFIRM_CLASS,
  HX_RUN_CLASS,
  HX_TABS_LIST_CLASS,
  HX_TABS_TRIGGER_CLASS,
  HX_UTILITY_BUTTONS_CLASS,
} from '../hxStyles';

/**
 * @param {{
 *   operation: string,
 *   onOperationChange: (operation: string) => void,
 *   draft: string,
 *   onDraftChange: (value: string) => void,
 *   onRun: () => void,
 *   onRehash: () => void,
 *   onSample: () => void,
 *   onClear: () => void,
 *   notice: import('../hashingStore').HashingNotice | null,
 *   highLoad: boolean,
 * }} props
 */
export interface HashOperationsRailProps {
  operation: string;
  onOperationChange: (op: string) => void;
  draft: string;
  onDraftChange: (value: string) => void;
  onRun: () => void;
  onRehash: () => void;
  onSample: () => void;
  onClear: () => void;
  notice?: { type?: string; key?: string; params?: Record<string, unknown>; msg?: string } | null;
  highLoad: boolean;
}
export default function HashOperationsRail({
  operation,
  onOperationChange,
  draft,
  onDraftChange,
  onRun,
  onRehash,
  onSample,
  onClear,
  notice,
  highLoad,
}: HashOperationsRailProps) {
  const t = useT('hashing');
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <aside className={VIZ_RAIL_CLASS} aria-label={t('controlsAria')}>
      <Tabs
        value={operation}
        onValueChange={(value) => {
          if (value) {
            setConfirmClear(false);
            onOperationChange(value);
          }
        }}
      >
        <TabsList className={HX_TABS_LIST_CLASS}>
          {['insert', 'search', 'delete'].map((item) => (
            <TabsTrigger key={item} value={item} className={HX_TABS_TRIGGER_CLASS}>
              {t(`operations.${item}`)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <form
        className={VIZ_FORM_CLASS}
        onSubmit={(event) => {
          event.preventDefault();
          onRun();
        }}
        noValidate
      >
        <label className={VIZ_FIELD_CLASS}>
          <span>{t('operations.label')}</span>
          <Input
            value={draft}
            onChange={(event) => onDraftChange(event.target.value)}
            placeholder={t('operations.placeholder')}
            inputMode="numeric"
            autoComplete="off"
            aria-invalid={notice?.type === 'error'}
          />
        </label>

        <Button type="submit" className={HX_RUN_CLASS}>
          <Play />
          {t(`operations.${operation}`)}
        </Button>

        {notice?.type === 'error' && (
          <p className={`${VIZ_NOTICE_CLASS} ${VIZ_NOTICE_ERROR_CLASS}`} role="alert">
            {t((notice.key ?? '').replace(/^hashing:/, ''))}
          </p>
        )}
      </form>

      <div className={HX_UTILITY_BUTTONS_CLASS}>
        <Button
          type="button"
          variant={highLoad ? 'default' : 'outline'}
          onClick={onRehash}
          title={t('operations.rehashTitle')}
        >
          <RefreshCw />
          {t('operations.rehash')}
        </Button>
        <Button type="button" variant="outline" onClick={onSample}>
          <Sparkles />
          {t('operations.sample')}
        </Button>
        {confirmClear ? (
          <div className={HX_CONFIRM_CLASS} role="group" aria-label={t('operations.clear')}>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => {
                onClear();
                setConfirmClear(false);
              }}
            >
              {t('operations.clear')}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmClear(false)}>
              ×
            </Button>
          </div>
        ) : (
          <Button type="button" variant="ghost" onClick={() => setConfirmClear(true)}>
            <Trash2 />
            {t('operations.clear')}
          </Button>
        )}
      </div>
    </aside>
  );
}
