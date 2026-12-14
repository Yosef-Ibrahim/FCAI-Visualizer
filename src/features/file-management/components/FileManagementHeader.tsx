// @ts-check

import { lazy, Suspense, type ReactNode } from 'react';
import { Code2, RotateCcw } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useT } from '@/hooks/useT';
import {
  BINDING_MODES,
  FIELD_MODES,
  FIT_STRATEGIES,
  REMAINDER_POLICIES,
} from '../engine/index';
import {
  FMX_CONTROL_BLOCK_CLASS,
  FMX_DESCRIPTION_CLASS,
  FMX_EYEBROW_CLASS,
  FMX_GUIDE_BODY_CLASS,
  FMX_GUIDE_CLASS,
  FMX_GUIDE_CONTENT_CLASS,
  FMX_GUIDE_EXAMPLE_CLASS,
  FMX_GUIDE_ITEM_CLASS,
  FMX_GUIDE_SECTION_CLASS,
  FMX_GUIDE_SECTION_TITLE_CLASS,
  FMX_GUIDE_STEPS_CLASS,
  FMX_GUIDE_TABLE_CELL_CLASS,
  FMX_GUIDE_TABLE_CLASS,
  FMX_GUIDE_TABLE_HEAD_CLASS,
  FMX_GUIDE_TABLE_ROW_CLASS,
  FMX_GUIDE_TERM_CLASS,
  FMX_GUIDE_TEXT_CLASS,
  FMX_GUIDE_TRIGGER_CLASS,
  FMX_HEADER_ACTIONS_CLASS,
  FMX_HEADER_CLASS,
  FMX_HEADER_CONTROLS_CLASS,
  FMX_HEADER_COPY_CLASS,
  FMX_HEADER_TOP_CLASS,
  FMX_HINT_CLASS,
  FMX_META_LABEL_CLASS,
  FMX_STATS_CLASS,
  FMX_STAT_VALUE_CLASS,
  FMX_TITLE_CLASS,
  FMX_TOGGLE_GROUP_CLASS,
  FMX_TOGGLE_ITEM_CLASS,
  FMX_VIZ_SKELETON_CLASS,
} from '../fmxStyles';

/** The React Flow canvas is its own chunk, so the guide paints a skeleton first. */
const GuideVisuals = lazy(() => import('./guide/GuideVisuals'));

/**
 * @param {{
 *   fieldMode: string,
 *   fitStrategy: string,
 *   remainderPolicy: string,
 *   binding: string,
 *   metrics: import('../engine/encoding').FileMetrics,
 *   onFieldModeChange: (mode: string) => void,
 *   onFitStrategyChange: (fit: string) => void,
 *   onRemainderPolicyChange: (policy: string) => void,
 *   onBindingChange: (binding: string) => void,
 *   onOpenCode: () => void,
 *   onResetPreset: () => void,
 * }} props
 */
export interface FileManagementHeaderProps {
  fieldMode: string;
  fitStrategy: string;
  remainderPolicy: string;
  binding: string;
  metrics: import('../engine/encoding').FileMetrics;
  onFieldModeChange: (mode: string) => void;
  onFitStrategyChange: (fit: string) => void;
  onRemainderPolicyChange: (policy: string) => void;
  onBindingChange: (binding: string) => void;
  onOpenCode: () => void;
  onResetPreset: () => void;
}

interface ControlGroupProps {
  label: string;
  hint: string;
  children: ReactNode;
}

/** Label, its toggle row, and the description of the *active* option. */
function ControlGroup({ label, hint, children }: ControlGroupProps) {
  return (
    <div className={FMX_CONTROL_BLOCK_CLASS}>
      <span className={FMX_META_LABEL_CLASS}>{label}</span>
      {children}
      <p className={FMX_HINT_CLASS}>{hint}</p>
    </div>
  );
}

interface GuideRow {
  id: string;
  label: string;
  text: string;
}

interface GuideTableProps {
  methodLabel: string;
  effectLabel: string;
  rows: GuideRow[];
}

/** Two-column reference table: the option name and what it changes on disk. */
function GuideTable({ methodLabel, effectLabel, rows }: GuideTableProps) {
  return (
    <Table className={FMX_GUIDE_TABLE_CLASS}>
      <TableHeader>
        <TableRow className={FMX_GUIDE_TABLE_ROW_CLASS}>
          <TableHead className={FMX_GUIDE_TABLE_HEAD_CLASS}>{methodLabel}</TableHead>
          <TableHead className={FMX_GUIDE_TABLE_HEAD_CLASS}>{effectLabel}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id} className={FMX_GUIDE_TABLE_ROW_CLASS}>
            <TableHead
              scope="row"
              className={`${FMX_GUIDE_TABLE_CELL_CLASS} ${FMX_GUIDE_TERM_CLASS}`}
            >
              {row.label}
            </TableHead>
            <TableCell className={`${FMX_GUIDE_TABLE_CELL_CLASS} text-text-subtle`}>
              {row.text}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default function FileManagementHeader({
  fieldMode,
  fitStrategy,
  remainderPolicy,
  binding,
  metrics,
  onFieldModeChange,
  onFitStrategyChange,
  onRemainderPolicyChange,
  onBindingChange,
  onOpenCode,
  onResetPreset,
}: FileManagementHeaderProps) {
  const t = useT('fileManagement');

  return (
    <header className={FMX_HEADER_CLASS}>
      <div className={FMX_HEADER_TOP_CLASS}>
        <div className={FMX_HEADER_COPY_CLASS}>
          <p className={FMX_EYEBROW_CLASS}>{t('header.eyebrow')}</p>
          <h1 className={FMX_TITLE_CLASS}>{t('header.title')}</h1>
          <p className={FMX_DESCRIPTION_CLASS}>{t('header.subtitle')}</p>
        </div>

        <div className={FMX_HEADER_ACTIONS_CLASS}>
          <Button type="button" variant="outline" size="sm" onClick={onOpenCode}>
            <Code2 className="size-4" />
            {t('code.open')}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onResetPreset}>
            <RotateCcw className="size-4" />
            {t('controls.resetPreset')}
          </Button>
        </div>
      </div>

      <Accordion type="single" collapsible defaultValue="guide" className={FMX_GUIDE_CLASS}>
        <AccordionItem value="guide" className={FMX_GUIDE_ITEM_CLASS}>
          <AccordionTrigger className={FMX_GUIDE_TRIGGER_CLASS}>{t('guide.summary')}</AccordionTrigger>
          <AccordionContent className={FMX_GUIDE_CONTENT_CLASS}>
            <div className={FMX_GUIDE_BODY_CLASS}>
              <div className={FMX_GUIDE_SECTION_CLASS}>
                <h2 className={FMX_GUIDE_SECTION_TITLE_CLASS}>{t('guide.quickStartTitle')}</h2>
                <ol className={FMX_GUIDE_STEPS_CLASS}>
                  <li className={FMX_GUIDE_TEXT_CLASS}>{t('guide.quickStart1')}</li>
                  <li className={FMX_GUIDE_TEXT_CLASS}>{t('guide.quickStart2')}</li>
                  <li className={FMX_GUIDE_TEXT_CLASS}>{t('guide.quickStart3')}</li>
                </ol>
              </div>

              <div className={FMX_GUIDE_SECTION_CLASS}>
                <h2 className={FMX_GUIDE_SECTION_TITLE_CLASS}>{t('guide.encodingTitle')}</h2>
                <Table className={FMX_GUIDE_TABLE_CLASS}>
                  <TableHeader>
                    <TableRow className={FMX_GUIDE_TABLE_ROW_CLASS}>
                      <TableHead className={FMX_GUIDE_TABLE_HEAD_CLASS}>{t('guide.colMethod')}</TableHead>
                      <TableHead className={FMX_GUIDE_TABLE_HEAD_CLASS}>{t('guide.colWritten')}</TableHead>
                      <TableHead className={FMX_GUIDE_TABLE_HEAD_CLASS}>{t('guide.colCost')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {FIELD_MODES.map((mode) => (
                      <TableRow key={mode} className={FMX_GUIDE_TABLE_ROW_CLASS}>
                        <TableHead scope="row" className={`${FMX_GUIDE_TABLE_CELL_CLASS} ${FMX_GUIDE_TERM_CLASS}`}>
                          {t(`formats.${mode}`)}
                        </TableHead>
                        <TableCell className={FMX_GUIDE_TABLE_CELL_CLASS}>
                          <code className={FMX_GUIDE_EXAMPLE_CLASS} dir="ltr">
                            {t(`guide.encoding.${mode}.example`)}
                          </code>
                        </TableCell>
                        <TableCell className={`${FMX_GUIDE_TABLE_CELL_CLASS} text-text-subtle`}>
                          {t(`guide.encoding.${mode}.note`)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className={FMX_GUIDE_SECTION_CLASS}>
                <h2 className={FMX_GUIDE_SECTION_TITLE_CLASS}>{t('guide.fitTitle')}</h2>
                <GuideTable
                  methodLabel={t('guide.colMethod')}
                  effectLabel={t('guide.colEffect')}
                  rows={FIT_STRATEGIES.map((fit) => ({
                    id: fit,
                    label: t(`fit.${fit}`),
                    text: t(`fit.hints.${fit}`),
                  }))}
                />
              </div>

              <div className={FMX_GUIDE_SECTION_CLASS}>
                <h2 className={FMX_GUIDE_SECTION_TITLE_CLASS}>{t('guide.remainderTitle')}</h2>
                <Suspense fallback={<div className={FMX_VIZ_SKELETON_CLASS} aria-hidden="true" />}>
                  <GuideVisuals variant="remainder" active={remainderPolicy} />
                </Suspense>
                <GuideTable
                  methodLabel={t('guide.colMethod')}
                  effectLabel={t('guide.colEffect')}
                  rows={REMAINDER_POLICIES.map((policy) => ({
                    id: policy,
                    label: t(`remainder.${policy}`),
                    text: t(`remainder.hints.${policy}`),
                  }))}
                />
              </div>

              <div className={FMX_GUIDE_SECTION_CLASS}>
                <h2 className={FMX_GUIDE_SECTION_TITLE_CLASS}>{t('guide.bindingTitle')}</h2>
                <Suspense fallback={<div className={FMX_VIZ_SKELETON_CLASS} aria-hidden="true" />}>
                  <GuideVisuals variant="binding" active={binding} />
                </Suspense>
                <GuideTable
                  methodLabel={t('guide.colMethod')}
                  effectLabel={t('guide.colEffect')}
                  rows={BINDING_MODES.map((mode) => ({
                    id: mode,
                    label: t(`binding.${mode}`),
                    text: t(`binding.hints.${mode}`),
                  }))}
                />
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className={FMX_HEADER_CONTROLS_CLASS}>
        <ControlGroup label={t('formats.label')} hint={t(`formats.hints.${fieldMode}`)}>
          <ToggleGroup
            type="single"
            value={fieldMode}
            onValueChange={(value) => { if (value) onFieldModeChange(value); }}
            variant="outline"
            size="sm"
            className={FMX_TOGGLE_GROUP_CLASS}
            aria-label={t('formats.label')}
          >
            {FIELD_MODES.map((mode) => (
              <ToggleGroupItem key={mode} value={mode} className={FMX_TOGGLE_ITEM_CLASS}>
                {t(`formats.${mode}`)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </ControlGroup>

        <ControlGroup label={t('fit.label')} hint={t(`fit.hints.${fitStrategy}`)}>
          <ToggleGroup
            type="single"
            value={fitStrategy}
            onValueChange={(value) => { if (value) onFitStrategyChange(value); }}
            variant="outline"
            size="sm"
            className={FMX_TOGGLE_GROUP_CLASS}
            aria-label={t('fit.label')}
          >
            {FIT_STRATEGIES.map((fit) => (
              <ToggleGroupItem key={fit} value={fit} className={FMX_TOGGLE_ITEM_CLASS}>
                {t(`fit.${fit}`)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </ControlGroup>

        <ControlGroup label={t('remainder.label')} hint={t(`remainder.hints.${remainderPolicy}`)}>
          <ToggleGroup
            type="single"
            value={remainderPolicy}
            onValueChange={(value) => { if (value) onRemainderPolicyChange(value); }}
            variant="outline"
            size="sm"
            className={FMX_TOGGLE_GROUP_CLASS}
            aria-label={t('remainder.label')}
          >
            {REMAINDER_POLICIES.map((policy) => (
              <ToggleGroupItem key={policy} value={policy} className={FMX_TOGGLE_ITEM_CLASS}>
                {t(`remainder.${policy}`)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </ControlGroup>

        <ControlGroup label={t('binding.label')} hint={t(`binding.hints.${binding}`)}>
          <ToggleGroup
            type="single"
            value={binding}
            onValueChange={(value) => { if (value) onBindingChange(value); }}
            variant="outline"
            size="sm"
            className={FMX_TOGGLE_GROUP_CLASS}
            aria-label={t('binding.label')}
          >
            {BINDING_MODES.map((mode) => (
              <ToggleGroupItem key={mode} value={mode} className={FMX_TOGGLE_ITEM_CLASS}>
                {t(`binding.${mode}`)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </ControlGroup>
      </div>

      <div className={FMX_STATS_CLASS} aria-label={t('metrics.ariaLabel')}>
        <Badge variant="secondary">
          <span>{t('metrics.records')}</span>
          <span className={`${FMX_STAT_VALUE_CLASS} ltr-keep`}>{metrics.liveCount}</span>
        </Badge>
        <Badge variant={metrics.deletedCount > 0 ? 'destructive' : 'secondary'}>
          <span>{t('metrics.deleted')}</span>
          <span className={`${FMX_STAT_VALUE_CLASS} ltr-keep`}>
            {metrics.deletedCount} ({metrics.freeBytes}B)
          </span>
        </Badge>
        <Badge variant="secondary">
          <span>{t('metrics.internalFrag')}</span>
          <span className={`${FMX_STAT_VALUE_CLASS} ltr-keep`}>{metrics.internalWaste}B</span>
        </Badge>
        <Badge variant="secondary">
          <span>{t('metrics.totalSize')}</span>
          <span className={`${FMX_STAT_VALUE_CLASS} ltr-keep`}>{metrics.totalBytes}B</span>
        </Badge>
      </div>
    </header>
  );
}
