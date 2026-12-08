// @ts-check

import { useState } from 'react';
import { Play, Shuffle, Trash2 } from 'lucide-react';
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
  DS_CONFIRM_CLASS,
  DS_RUN_CLASS,
  DS_SECONDARY_ACTIONS_CLASS,
  DS_TABS_LIST_CLASS,
  DS_TABS_TRIGGER_CLASS,
} from '../dsxStyles';
import { OPERATION_FIELDS } from '../dataStructuresStore';

/**
 * @param {{
 *   operations: string[],
 *   operation: string,
 *   fields: { value?: boolean, index?: boolean },
 *   drafts: { value: string, index: string },
 *   notice: { type: string, key?: string, params?: Record<string, string | number>, msg?: string } | null,
 *   onSelect: (operation: string) => void,
 *   onDraftChange: (field: 'value' | 'index', value: string) => void,
 *   onSubmit: () => void,
 *   onRandom: () => void,
 *   onClear: () => void,
 * }} props
 */
export interface OperationsRailProps {
  operations: string[];
  operation: string;
  fields?: { value?: boolean; index?: boolean };
  drafts: { value: string; index: string };
  notice?: { type?: string; key?: string; params?: Record<string, unknown>; msg?: string } | null;
  onSelect: (op: string) => void;
  onDraftChange: (field: string, value: string) => void;
  onSubmit: () => void;
  onRandom: () => void;
  onClear: () => void;
}

export default function OperationsRail({
  operations,
  operation,
  fields,
  drafts,
  notice,
  onSelect,
  onDraftChange,
  onSubmit,
  onRandom,
  onClear,
}: OperationsRailProps) {
  const t = useT();
  const [confirmClear, setConfirmClear] = useState(false);
  const activeFields = fields ?? (OPERATION_FIELDS as Record<string, { value?: boolean; index?: boolean }>)[operation] ?? {};

  return (
    <aside className={VIZ_RAIL_CLASS} aria-label={t('dataStructures:visualizer.operationsLabel')}>
      <Tabs
        value={operation}
        onValueChange={(value) => {
          if (value) {
            setConfirmClear(false);
            onSelect(value);
          }
        }}
      >
        <TabsList className={DS_TABS_LIST_CLASS} data-dsx-operation-tabs="">
          {operations.map((item) => (
            <TabsTrigger key={item} value={item} className={DS_TABS_TRIGGER_CLASS}>
              {t(`dataStructures:visualizer.operations.${item}`)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <form
        className={VIZ_FORM_CLASS}
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        {activeFields.value && (
          <label className={VIZ_FIELD_CLASS}>
            <span>{t('dataStructures:visualizer.form.value')}</span>
            <Input
              value={drafts.value}
              onChange={(event) => onDraftChange('value', event.target.value)}
              placeholder={t('dataStructures:visualizer.form.valuePlaceholder')}
              autoComplete="off"
              inputMode="text"
            />
          </label>
        )}

        {activeFields.index && (
          <label className={VIZ_FIELD_CLASS}>
            <span>{t('dataStructures:visualizer.form.index')}</span>
            <Input
              type="number"
              min="0"
              value={drafts.index}
              onChange={(event) => onDraftChange('index', event.target.value)}
              placeholder={t('dataStructures:visualizer.form.indexPlaceholder')}
              autoComplete="off"
            />
          </label>
        )}

        <Button type="submit" className={DS_RUN_CLASS}>
          <Play />
          {t('dataStructures:visualizer.form.run')}
        </Button>

        <div className={DS_SECONDARY_ACTIONS_CLASS}>
          <Button type="button" variant="outline" onClick={onRandom}>
            <Shuffle />
            {t('dataStructures:visualizer.form.random')}
          </Button>
          {confirmClear ? (
            <div className={DS_CONFIRM_CLASS} role="group" aria-label={t('dataStructures:visualizer.form.confirmClear')}>
              <Button type="button" variant="destructive" size="sm" onClick={() => { onClear(); setConfirmClear(false); }}>
                {t('dataStructures:visualizer.form.confirm')}
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmClear(false)}>
                {t('dataStructures:visualizer.form.cancel')}
              </Button>
            </div>
          ) : (
            <Button type="button" variant="ghost" onClick={() => setConfirmClear(true)}>
              <Trash2 />
              {t('dataStructures:visualizer.form.clear')}
            </Button>
          )}
        </div>

        {notice?.type === 'error' && (
          <p className={`${VIZ_NOTICE_CLASS} ${VIZ_NOTICE_ERROR_CLASS}`} role="alert">
            {notice.key ? t(notice.key, { ...notice.params, defaultValue: notice.msg }) : notice.msg}
          </p>
        )}
      </form>
    </aside>
  );
}
