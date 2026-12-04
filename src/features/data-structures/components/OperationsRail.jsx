// @ts-check

import { useState } from 'react';
import { Play, Shuffle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useT } from '@/hooks/useT';
import { OPERATION_FIELDS } from '../dataStructuresStore.js';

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
}) {
  const t = useT();
  const [confirmClear, setConfirmClear] = useState(false);
  const activeFields = fields ?? OPERATION_FIELDS[operation] ?? {};

  return (
    <aside className="dsx-rail" aria-label={t('dataStructures:visualizer.operationsLabel')}>
      <Tabs
        value={operation}
        onValueChange={(value) => {
          if (value) {
            setConfirmClear(false);
            onSelect(value);
          }
        }}
        className="dsx-tabs"
      >
        <TabsList className="dsx-tabs__list">
          {operations.map((item) => (
            <TabsTrigger key={item} value={item} className="dsx-tabs__trigger">
              {t(`dataStructures:visualizer.operations.${item}`)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <form
        className="dsx-form"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        {activeFields.value && (
          <label className="dsx-field">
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
          <label className="dsx-field">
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

        <Button type="submit" className="dsx-run">
          <Play />
          {t('dataStructures:visualizer.form.run')}
        </Button>

        <div className="dsx-secondary-actions">
          <Button type="button" variant="outline" onClick={onRandom}>
            <Shuffle />
            {t('dataStructures:visualizer.form.random')}
          </Button>
          {confirmClear ? (
            <div className="dsx-confirm" role="group" aria-label={t('dataStructures:visualizer.form.confirmClear')}>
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
          <p className="dsx-notice dsx-notice--error" role="alert">
            {notice.key ? t(notice.key, { ...notice.params, defaultValue: notice.msg }) : notice.msg}
          </p>
        )}
      </form>
    </aside>
  );
}
