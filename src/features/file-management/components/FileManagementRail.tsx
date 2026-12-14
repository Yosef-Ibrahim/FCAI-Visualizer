// @ts-check

import {
  AlertCircle,
  Layers,
  Minimize2,
  MoveRight,
  Pencil,
  Plus,
  RefreshCw,
  ScanLine,
  Scissors,
  Search,
  Trash2,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useT } from '@/hooks/useT';
import {
  FMX_DEMO_ACTION_CLASS,
  FMX_DEMO_BLOCK_CLASS,
  FMX_DEMO_HINT_CLASS,
  FMX_FIELD_CLASS,
  FMX_FORM_CLASS,
  FMX_GRID_2_CLASS,
  FMX_GUIDE_CLASS,
  FMX_GUIDE_CONTENT_CLASS,
  FMX_GUIDE_ITEM_CLASS,
  FMX_GUIDE_TABLE_CELL_CLASS,
  FMX_GUIDE_TABLE_CLASS,
  FMX_GUIDE_TABLE_HEAD_CLASS,
  FMX_GUIDE_TABLE_ROW_CLASS,
  FMX_GUIDE_TERM_CLASS,
  FMX_GUIDE_TRIGGER_CLASS,
  FMX_HINT_CLASS,
  FMX_INLINE_ACTION_CLASS,
  FMX_MAINTENANCE_CLASS,
  FMX_RAIL_CLASS,
  FMX_SECTION_ROW_CLASS,
  FMX_SECTION_TITLE_CLASS,
  FMX_SELECTED_TAG_CLASS,
  FMX_TAB_PANEL_CLASS,
  FMX_TABS_LIST_CLASS,
  FMX_TABS_TRIGGER_CLASS,
} from '../fmxStyles';

const MAINTENANCE_ACTIONS = Object.freeze(['seqScan', 'coalesce', 'compact', 'rebuildSec']);

/**
 * @param {{
 *   railTab: string,
 *   onRailTabChange: (tab: string) => void,
 *   selectedRowIdx: number,
 *   selectedSlot: Required<import('../engine/encoding').FileSlot> | null,
 *   draftInsert: { pk: string, composer: string, title: string },
 *   draftUpdate: { composer: string, title: string },
 *   draftSearchPk: string,
 *   draftSearchSec: string,
 *   notice: import('../fileManagementStore').FileManagementNotice | null,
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
 *   onRunDemo: (kind: 'split' | 'relocate') => void,
 * }} props
 */
export interface FileManagementRailProps {
  railTab: string;
  onRailTabChange: (tab: string) => void;
  selectedRowIdx: number | null;
  selectedSlot: import('../engine/encoding').FileSlot | null;
  draftInsert: { pk: string; composer: string; title: string };
  draftUpdate: { pk?: string; composer: string; title: string };
  draftSearchPk: string;
  draftSearchSec: string;
  notice?: { type?: string; key?: string; msg?: string } | null;
  onInsertDraftChange: (field: string, value: string) => void;
  onUpdateDraftChange: (field: string, value: string) => void;
  onSearchPkDraftChange: (value: string) => void;
  onSearchSecDraftChange: (value: string) => void;
  onInsert: () => void;
  onUpdate: () => void;
  onDeleteSelected: () => void;
  onSearchPk: () => void;
  onSearchSec: () => void;
  onSeqScan: () => void;
  onCoalesce: () => void;
  onCompact: () => void;
  onRebuildSec: () => void;
  onRunDemo: (kind: 'split' | 'relocate') => void;
}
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
  onRunDemo,
}: FileManagementRailProps) {
  const t = useT('fileManagement');
  const canMutateSelected = Boolean(selectedSlot && !selectedSlot.deleted);

  return (
    <aside className={FMX_RAIL_CLASS} aria-label={t('controls.ariaLabel')}>
      {/* The two scripted demos run real engine commands, so the policy and
          binding switches above change what the stage then plays. */}
      <div className={FMX_DEMO_BLOCK_CLASS}>
        <h2 className={FMX_SECTION_TITLE_CLASS}>{t('demo.heading')}</h2>
        <p className={FMX_DEMO_HINT_CLASS}>{t('demo.hint')}</p>
        <Button type="button" variant="outline" size="sm" className={FMX_DEMO_ACTION_CLASS} onClick={() => onRunDemo('split')}>
          <Scissors className="size-3.5" />
          {t('demo.split')}
        </Button>
        <p className={FMX_DEMO_HINT_CLASS}>{t('demo.splitHint')}</p>
        <Button type="button" variant="outline" size="sm" className={FMX_DEMO_ACTION_CLASS} onClick={() => onRunDemo('relocate')}>
          <MoveRight className="size-3.5" />
          {t('demo.relocate')}
        </Button>
        <p className={FMX_DEMO_HINT_CLASS}>{t('demo.relocateHint')}</p>
      </div>

      <Tabs
        value={railTab}
        onValueChange={(value) => { if (value) onRailTabChange(value); }}
      >
        <TabsList className={FMX_TABS_LIST_CLASS}>
          <TabsTrigger value="mutate" className={FMX_TABS_TRIGGER_CLASS}>
            {t('controls.tabs.records')}
          </TabsTrigger>
          <TabsTrigger value="search" className={FMX_TABS_TRIGGER_CLASS}>
            {t('controls.tabs.search')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="mutate" className={FMX_TAB_PANEL_CLASS}>
          <form
            className={FMX_FORM_CLASS}
            onSubmit={(event) => {
              event.preventDefault();
              onInsert();
            }}
            noValidate
          >
            <h2 className={FMX_SECTION_TITLE_CLASS}>{t('controls.insertHeading')}</h2>
            <p className={FMX_HINT_CLASS}>{t('controls.hints.insert')}</p>
            <div className={FMX_GRID_2_CLASS}>
              <label className={FMX_FIELD_CLASS}>
                <span>{t('controls.pkLabel')}</span>
                <Input
                  value={draftInsert.pk}
                  onChange={(event) => onInsertDraftChange('pk', event.target.value)}
                  placeholder={t('controls.pkPlaceholder')}
                  className="ltr-keep font-mono"
                  autoComplete="off"
                />
              </label>
              <label className={FMX_FIELD_CLASS}>
                <span>{t('controls.composerLabel')}</span>
                <Input
                  value={draftInsert.composer}
                  onChange={(event) => onInsertDraftChange('composer', event.target.value)}
                  placeholder={t('controls.composerPlaceholder')}
                  autoComplete="off"
                />
              </label>
            </div>
            <label className={FMX_FIELD_CLASS}>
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
            className={FMX_FORM_CLASS}
            onSubmit={(event) => {
              event.preventDefault();
              onUpdate();
            }}
            noValidate
          >
            <div className={FMX_SECTION_ROW_CLASS}>
              <h2 className={FMX_SECTION_TITLE_CLASS}>{t('controls.updateHeading')}</h2>
              <span className={`${FMX_SELECTED_TAG_CLASS} ltr-keep`}>
                {canMutateSelected ? selectedSlot?.pk : `#${selectedRowIdx}`}
              </span>
            </div>
            <p className={FMX_HINT_CLASS}>{t('controls.hints.update')}</p>
            <div className={FMX_GRID_2_CLASS}>
              <label className={FMX_FIELD_CLASS}>
                <span>{t('controls.composerLabel')}</span>
                <Input
                  value={draftUpdate.composer}
                  onChange={(event) => onUpdateDraftChange('composer', event.target.value)}
                  placeholder={t('controls.composerPlaceholder')}
                  autoComplete="off"
                />
              </label>
              <label className={FMX_FIELD_CLASS}>
                <span>{t('controls.titleLabel')}</span>
                <Input
                  value={draftUpdate.title}
                  onChange={(event) => onUpdateDraftChange('title', event.target.value)}
                  placeholder={t('controls.titlePlaceholder')}
                  autoComplete="off"
                />
              </label>
            </div>
            <div className={FMX_GRID_2_CLASS}>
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

        <TabsContent value="search" className={FMX_TAB_PANEL_CLASS}>
          <form
            className={FMX_FORM_CLASS}
            onSubmit={(event) => {
              event.preventDefault();
              onSearchPk();
            }}
            noValidate
          >
            <h2 className={FMX_SECTION_TITLE_CLASS}>{t('controls.searchPkHeading')}</h2>
            <p className={FMX_HINT_CLASS}>{t('controls.hints.searchPk')}</p>
            <div className={FMX_INLINE_ACTION_CLASS}>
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
            className={FMX_FORM_CLASS}
            onSubmit={(event) => {
              event.preventDefault();
              onSearchSec();
            }}
            noValidate
          >
            <h2 className={FMX_SECTION_TITLE_CLASS}>{t('controls.searchSecHeading')}</h2>
            <p className={FMX_HINT_CLASS}>{t('controls.hints.searchSec')}</p>
            <div className={FMX_INLINE_ACTION_CLASS}>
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

      {notice && (
        <Alert variant={notice.type === 'error' ? 'destructive' : 'default'}>
          <AlertCircle className="size-4" />
          <AlertDescription>
            {t((notice.key ?? '').replace(/^fileManagement:/, ''))}
          </AlertDescription>
        </Alert>
      )}

      <Separator />

      <div className={FMX_MAINTENANCE_CLASS}>
        <h2 className={FMX_SECTION_TITLE_CLASS}>{t('controls.maintenanceHeading')}</h2>
        <Accordion type="single" collapsible className={FMX_GUIDE_CLASS}>
          <AccordionItem value="maintenance" className={FMX_GUIDE_ITEM_CLASS}>
            <AccordionTrigger className={FMX_GUIDE_TRIGGER_CLASS}>
              {t('controls.guide.summary')}
            </AccordionTrigger>
            <AccordionContent className={FMX_GUIDE_CONTENT_CLASS}>
              <Table className={FMX_GUIDE_TABLE_CLASS}>
                <TableHeader>
                  <TableRow className={FMX_GUIDE_TABLE_ROW_CLASS}>
                    <TableHead className={FMX_GUIDE_TABLE_HEAD_CLASS}>
                      {t('guide.colAction')}
                    </TableHead>
                    <TableHead className={FMX_GUIDE_TABLE_HEAD_CLASS}>
                      {t('guide.colEffect')}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {MAINTENANCE_ACTIONS.map((action) => (
                    <TableRow key={action} className={FMX_GUIDE_TABLE_ROW_CLASS}>
                      <TableHead
                        scope="row"
                        className={`${FMX_GUIDE_TABLE_CELL_CLASS} ${FMX_GUIDE_TERM_CLASS}`}
                      >
                        {t(`controls.${action}`)}
                      </TableHead>
                      <TableCell className={`${FMX_GUIDE_TABLE_CELL_CLASS} text-text-subtle`}>
                        {t(`controls.guide.${action}`)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        <div className={FMX_GRID_2_CLASS}>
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
