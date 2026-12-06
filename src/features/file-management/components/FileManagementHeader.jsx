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
} from '../engine/index.js';

/**
 * @param {{
 *   fieldMode: string,
 *   fitStrategy: string,
 *   remainderPolicy: string,
 *   binding: string,
 *   metrics: import('../engine/encoding.js').FileMetrics,
 *   onFieldModeChange: (mode: string) => void,
 *   onFitStrategyChange: (fit: string) => void,
 *   onRemainderPolicyChange: (policy: string) => void,
 *   onBindingChange: (binding: string) => void,
 *   onOpenCode: () => void,
 *   onResetPreset: () => void,
 * }} props
 */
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
}) {
  const t = useT('fileManagement');

  return (
    <header className="fmx-header">
      <div className="fmx-header__top">
        <div className="fmx-header__copy">
          <p className="fmx-eyebrow">{t('header.eyebrow')}</p>
          <h1 className="fmx-title">{t('header.title')}</h1>
          <p className="fmx-description">{t('header.subtitle')}</p>
        </div>

        <div className="fmx-header__actions">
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

      <div className="fmx-header__controls">
        <div className="fmx-control-group">
          <span className="fmx-meta-label">{t('formats.label')}</span>
          <ToggleGroup
            type="single"
            value={fieldMode}
            onValueChange={(value) => { if (value) onFieldModeChange(value); }}
            variant="outline"
            size="sm"
            className="fmx-toggle-group"
            aria-label={t('formats.label')}
          >
            {FIELD_MODES.map((mode) => (
              <ToggleGroupItem key={mode} value={mode} className="fmx-toggle-item">
                {t(`formats.${mode}`)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="fmx-control-group">
          <span className="fmx-meta-label">{t('fit.label')}</span>
          <ToggleGroup
            type="single"
            value={fitStrategy}
            onValueChange={(value) => { if (value) onFitStrategyChange(value); }}
            variant="outline"
            size="sm"
            className="fmx-toggle-group"
            aria-label={t('fit.label')}
          >
            {FIT_STRATEGIES.map((fit) => (
              <ToggleGroupItem key={fit} value={fit} className="fmx-toggle-item">
                {t(`fit.${fit}`)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="fmx-control-group">
          <span className="fmx-meta-label">{t('remainder.label')}</span>
          <ToggleGroup
            type="single"
            value={remainderPolicy}
            onValueChange={(value) => { if (value) onRemainderPolicyChange(value); }}
            variant="outline"
            size="sm"
            className="fmx-toggle-group"
            aria-label={t('remainder.label')}
          >
            {REMAINDER_POLICIES.map((policy) => (
              <ToggleGroupItem key={policy} value={policy} className="fmx-toggle-item">
                {t(`remainder.${policy}`)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="fmx-control-group">
          <span className="fmx-meta-label">{t('binding.label')}</span>
          <ToggleGroup
            type="single"
            value={binding}
            onValueChange={(value) => { if (value) onBindingChange(value); }}
            variant="outline"
            size="sm"
            className="fmx-toggle-group"
            aria-label={t('binding.label')}
          >
            {BINDING_MODES.map((mode) => (
              <ToggleGroupItem key={mode} value={mode} className="fmx-toggle-item">
                {t(`binding.${mode}`)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>

      <div className="fmx-stats" aria-label={t('metrics.ariaLabel')}>
        <Badge variant="secondary" className="fmx-stat">
          <span>{t('metrics.records')}</span>
          <span className="fmx-stat__value ltr-keep">{metrics.liveCount}</span>
        </Badge>
        <Badge
          variant={metrics.deletedCount > 0 ? 'destructive' : 'secondary'}
          className="fmx-stat"
        >
          <span>{t('metrics.deleted')}</span>
          <span className="fmx-stat__value ltr-keep">
            {metrics.deletedCount} ({metrics.freeBytes}B)
          </span>
        </Badge>
        <Badge variant="secondary" className="fmx-stat">
          <span>{t('metrics.internalFrag')}</span>
          <span className="fmx-stat__value ltr-keep">{metrics.internalWaste}B</span>
        </Badge>
        <Badge variant="secondary" className="fmx-stat">
          <span>{t('metrics.totalSize')}</span>
          <span className="fmx-stat__value ltr-keep">{metrics.totalBytes}B</span>
        </Badge>
      </div>
    </header>
  );
}
