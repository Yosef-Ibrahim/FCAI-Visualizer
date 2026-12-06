// @ts-check

import {
  AlertCircle,
  Layers,
  Minimize2,
  Pencil,
  Plus,
  RefreshCw,
  ScanLine,
  Search,
  Trash2,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useT } from '@/hooks/useT';

/**
 * @param {{
 *   railTab: string,
 *   onRailTabChange: (tab: string) => void,
 *   selectedRowIdx: number,
 *   selectedSlot: Required<import('../engine/encoding.js').FileSlot> | null,
 *   draftInsert: { pk: string, composer: string, title: string },
 *   draftUpdate: { composer: string, title: string },
 *   draftSearchPk: string,
 *   draftSearchSec: string,
 *   notice: import('../fileManagementStore.js').FileManagementNotice | null,
 *   onInsertDraftChange: (field: string, value: string) => void,
 *   onUpdateDraftChange: (field: string, value: string) => void,
 *   onSearchPkDraftChange: (value: string) => void,
 *   onSearchSecDraftChange: (value: string) => void,
 *   onInsert: () => void,
 *   onUpdate: () => void,
 *   onDeleteSelected: () => void,
 *   onSearchPk: () => void,
 *   onSearchSec: () => void,
 *   onSeqScan: () => void,
 *   onCoalesce: () => void,
 *   onCompact: () => void,
 *   onRebuildSec: () => void,
 * }} props
 */
export default function FileManagementRail({
  railTab,
  onRailTabChange,
  selectedRowIdx,
  selectedSlot,
  draftInsert,
  draftUpdate,
  draftSearchPk,
  draftSearchSec,
  notice,
  onInsertDraftChange,
  onUpdateDraftChange,
  onSearchPkDraftChange,
  onSearchSecDraftChange,
  onInsert,
  onUpdate,
  onDeleteSelected,
  onSearchPk,
  onSearchSec,
  onSeqScan,
  onCoalesce,
  onCompact,
  onRebuildSec,
}) {
  const t = useT('fileManagement');
  const canMutateSelected = Boolean(selectedSlot && !selectedSlot.deleted);

  return (
    <aside className="fmx-rail" aria-label={t('controls.ariaLabel')}>
      <Tabs
        value={railTab}
        onValueChange={(value) => { if (value) onRailTabChange(value); }}
        className="fmx-tabs"
      >
        <TabsList className="fmx-tabs__list">
          <TabsTrigger value="mutate" className="fmx-tabs__trigger">
            {t('controls.tabs.records')}
          </TabsTrigger>
          <TabsTrigger value="search" className="fmx-tabs__trigger">
            {t('controls.tabs.search')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="mutate" className="fmx-tab-panel">
          <form
            className="fmx-form"
            onSubmit={(event) => {
              event.preventDefault();
              onInsert();
            }}
            noValidate
          >
            <h2 className="fmx-section-title">{t('controls.insertHeading')}</h2>
            <div className="fmx-grid-2">
              <label className="fmx-field">
                <span>{t('controls.pkLabel')}</span>
                <Input
                  value={draftInsert.pk}
                  onChange={(event) => onInsertDraftChange('pk', event.target.value)}
                  placeholder={t('controls.pkPlaceholder')}
                  className="ltr-keep font-mono"
                  autoComplete="off"
                />
              </label>
              <label className="fmx-field">
                <span>{t('controls.composerLabel')}</span>
                <Input
                  value={draftInsert.composer}
                  onChange={(event) => onInsertDraftChange('composer', event.target.value)}
                  placeholder={t('controls.composerPlaceholder')}
                  autoComplete="off"
                />
              </label>
            </div>
            <label className="fmx-field">
              <span>{t('controls.titleLabel')}</span>
              <Input
                value={draftInsert.title}
                onChange={(event) => onInsertDraftChange('title', event.target.value)}
                placeholder={t('controls.titlePlaceholder')}
                autoComplete="off"
              />
            </label>
            <Button type="submit" className="w-full">
              <Plus className="size-4" />
              {t('controls.insertAction')}
            </Button>
          </form>

          <Separator />

          <form
            className="fmx-form"
            onSubmit={(event) => {
              event.preventDefault();
              onUpdate();
            }}
            noValidate
          >
            <div className="fmx-section-row">
              <h2 className="fmx-section-title">{t('controls.updateHeading')}</h2>
              <span className="fmx-selected-tag ltr-keep">
                {canMutateSelected ? selectedSlot?.pk : `#${selectedRowIdx}`}
              </span>
            </div>
            <div className="fmx-grid-2">
              <label className="fmx-field">
                <span>{t('controls.composerLabel')}</span>
                <Input
                  value={draftUpdate.composer}
                  onChange={(event) => onUpdateDraftChange('composer', event.target.value)}
                  placeholder={t('controls.composerPlaceholder')}
                  autoComplete="off"
                />
              </label>
              <label className="fmx-field">
                <span>{t('controls.titleLabel')}</span>
                <Input
                  value={draftUpdate.title}
                  onChange={(event) => onUpdateDraftChange('title', event.target.value)}
                  placeholder={t('controls.titlePlaceholder')}
                  autoComplete="off"
                />
              </label>
            </div>
            <div className="fmx-grid-2">
              <Button
                type="submit"
                variant="outline"
                aria-disabled={!canMutateSelected}
              >
                <Pencil className="size-3.5" />
                {t('controls.updateAction')}
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={onDeleteSelected}
                aria-disabled={!canMutateSelected}
              >
                <Trash2 className="size-3.5" />
                {t('controls.deleteRow', { index: selectedRowIdx })}
              </Button>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="search" className="fmx-tab-panel">
          <form
            className="fmx-form"
            onSubmit={(event) => {
              event.preventDefault();
              onSearchPk();
            }}
            noValidate
          >
            <h2 className="fmx-section-title">{t('controls.searchPkHeading')}</h2>
            <div className="fmx-inline-action">
              <Input
                value={draftSearchPk}
                onChange={(event) => onSearchPkDraftChange(event.target.value)}
                placeholder={t('controls.pkPlaceholder')}
                aria-label={t('controls.searchPkHeading')}
                className="ltr-keep font-mono"
                autoComplete="off"
              />
              <Button type="submit" variant="outline" size="sm">
                <Search className="size-3.5" />
                {t('controls.findPkAction')}
              </Button>
            </div>
          </form>

          <Separator />

          <form
            className="fmx-form"
            onSubmit={(event) => {
              event.preventDefault();
              onSearchSec();
            }}
            noValidate
          >
            <h2 className="fmx-section-title">{t('controls.searchSecHeading')}</h2>
            <div className="fmx-inline-action">
              <Input
                value={draftSearchSec}
                onChange={(event) => onSearchSecDraftChange(event.target.value)}
                placeholder={t('controls.composerPlaceholder')}
                aria-label={t('controls.searchSecHeading')}
                autoComplete="off"
              />
              <Button type="submit" variant="outline" size="sm">
                <Search className="size-3.5" />
                {t('controls.findSecAction')}
              </Button>
            </div>
          </form>
        </TabsContent>
      </Tabs>

      {notice?.type === 'error' && (
        <Alert variant="destructive" className="fmx-notice">
          <AlertCircle className="size-4" />
          <AlertDescription>
            {t(notice.key.replace(/^fileManagement:/, ''))}
          </AlertDescription>
        </Alert>
      )}

      <Separator />

      <div className="fmx-maintenance">
        <h2 className="fmx-section-title">{t('controls.maintenanceHeading')}</h2>
        <div className="fmx-grid-2">
          <Button type="button" variant="outline" size="sm" onClick={onSeqScan}>
            <ScanLine className="size-3.5" />
            {t('controls.seqScan')}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onCoalesce}>
            <Layers className="size-3.5" />
            {t('controls.coalesce')}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onCompact}>
            <Minimize2 className="size-3.5" />
            {t('controls.compact')}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onRebuildSec}>
            <RefreshCw className="size-3.5" />
            {t('controls.rebuildSec')}
          </Button>
        </div>
      </div>
    </aside>
  );
}
