// @ts-check

import { Code2, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useT } from '@/hooks/useT';
import {
  BINDING_MODES,
  FIELD_MODES,
  FIT_STRATEGIES,
  REMAINDER_POLICIES,
} from '../engine/index';
import {
  FMX_CONTROL_GROUP_CLASS,
  FMX_DESCRIPTION_CLASS,
  FMX_EYEBROW_CLASS,
  FMX_HEADER_ACTIONS_CLASS,
  FMX_HEADER_CLASS,
  FMX_HEADER_CONTROLS_CLASS,
  FMX_HEADER_COPY_CLASS,
  FMX_HEADER_TOP_CLASS,
  FMX_META_LABEL_CLASS,
  FMX_STATS_CLASS,
  FMX_STAT_VALUE_CLASS,
  FMX_TITLE_CLASS,
  FMX_TOGGLE_GROUP_CLASS,
  FMX_TOGGLE_ITEM_CLASS,
} from '../fmxStyles';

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

      <div className={FMX_HEADER_CONTROLS_CLASS}>
        <div className={FMX_CONTROL_GROUP_CLASS}>
          <span className={FMX_META_LABEL_CLASS}>{t('formats.label')}</span>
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
        </div>

        <div className={FMX_CONTROL_GROUP_CLASS}>
          <span className={FMX_META_LABEL_CLASS}>{t('fit.label')}</span>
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
        </div>

        <div className={FMX_CONTROL_GROUP_CLASS}>
          <span className={FMX_META_LABEL_CLASS}>{t('remainder.label')}</span>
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
        </div>

        <div className={FMX_CONTROL_GROUP_CLASS}>
          <span className={FMX_META_LABEL_CLASS}>{t('binding.label')}</span>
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
        </div>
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
