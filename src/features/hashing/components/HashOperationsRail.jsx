// @ts-check

import { useState } from 'react';
import { Play, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useT } from '@/hooks/useT';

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
 *   notice: import('../hashingStore.js').HashingNotice | null,
 *   highLoad: boolean,
 * }} props
 */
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
}) {
  const t = useT('hashing');
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <aside className="hx-rail" aria-label={t('controlsAria')}>
      <Tabs
        value={operation}
        onValueChange={(value) => {
          if (value) {
            setConfirmClear(false);
            onOperationChange(value);
          }
        }}
        className="hx-tabs"
      >
        <TabsList className="hx-tabs__list">
          {['insert', 'search', 'delete'].map((item) => (
            <TabsTrigger key={item} value={item} className="hx-tabs__trigger">
              {t(`operations.${item}`)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <form
        className="hx-form"
        onSubmit={(event) => {
          event.preventDefault();
          onRun();
        }}
        noValidate
      >
        <label className="hx-field">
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

        <Button type="submit" className="hx-run">
          <Play />
          {t(`operations.${operation}`)}
        </Button>

        {notice?.type === 'error' && (
          <p className="hx-notice hx-notice--error" role="alert">
            {t(notice.key.replace(/^hashing:/, ''))}
          </p>
        )}
      </form>

      <div className="hx-utility-buttons">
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
          <div className="hx-confirm" role="group" aria-label={t('operations.clear')}>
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
