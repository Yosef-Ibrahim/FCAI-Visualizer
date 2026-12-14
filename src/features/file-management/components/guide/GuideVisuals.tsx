// @ts-check

// The two visual explainers that sit above the remainder and binding guide
// tables. Everything here is props-only: the only state is the Radix tab the
// reader is previewing, and it re-mounts on the option the workbench is
// actually using, so the diagram can never disagree with the live control.

import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useT } from '@/hooks/useT';
import { BINDING_MODES, REMAINDER_POLICIES } from '../../engine';
import {
  FMX_VIZ_BADGE_CLASS,
  FMX_VIZ_CELL_CLASS,
  FMX_VIZ_CELL_SIZE_CLASS,
  FMX_VIZ_FRAME_CLASS,
  FMX_VIZ_HEAD_CLASS,
  FMX_VIZ_NOTE_CLASS,
  FMX_VIZ_PANE_CLASS,
  FMX_VIZ_STRIP_CLASS,
  FMX_VIZ_STRIP_LABEL_CLASS,
  FMX_VIZ_STRIP_ROW_CLASS,
  FMX_VIZ_TAB_CLASS,
  FMX_VIZ_TABS_CLASS,
  fmxBcellClass,
} from '../../fmxStyles';
import {
  FORCED_SLIT,
  bindingScenario,
  remainderScenario,
  type VizStripCell,
} from '../../guide/vizModel';
import GuideFlow from './GuideFlow';

interface GuideVisualsProps {
  variant: 'remainder' | 'binding';
  /** The option currently selected in the workbench controls. */
  active: string;
}

interface PreviewOption {
  id: string;
  labelKey: string;
}

/** One byte block of the strip, skinned like the stage tape cells. */
function StripCell({ cell }: { cell: VizStripCell }) {
  const t = useT('fileManagement');
  return (
    <span className={`${fmxBcellClass({ kind: cell.kind })} ${FMX_VIZ_CELL_CLASS}`}>
      <span className={FMX_VIZ_CELL_SIZE_CLASS} dir="ltr">
        {cell.size}B
      </span>
      <span>{t(`guide.viz.remainder.${cell.id}`)}</span>
    </span>
  );
}

function PreviewTabs({
  options,
  active,
  labelKey,
  activeLabelKey,
  children,
}: {
  options: readonly PreviewOption[];
  active: string;
  labelKey: string;
  activeLabelKey: string;
  children: (option: PreviewOption) => ReactNode;
}) {
  const t = useT('fileManagement');
  const initial = options.some((option) => option.id === active) ? active : options[0].id;

  return (
    <Tabs key={initial} defaultValue={initial} className={FMX_VIZ_FRAME_CLASS}>
      <div className={FMX_VIZ_HEAD_CLASS}>
        <TabsList variant="line" className={FMX_VIZ_TABS_CLASS} aria-label={t(labelKey)}>
          {options.map((option) => (
            <TabsTrigger key={option.id} value={option.id} className={FMX_VIZ_TAB_CLASS}>
              {t(option.labelKey)}
            </TabsTrigger>
          ))}
        </TabsList>
        <Badge variant="secondary" className={FMX_VIZ_BADGE_CLASS}>
          <span>{t('guide.viz.activeTag')}</span>
          <span dir="auto">{t(activeLabelKey)}</span>
        </Badge>
      </div>
      {options.map((option) => (
        <TabsContent key={option.id} value={option.id} className={FMX_VIZ_PANE_CLASS}>
          {children(option)}
        </TabsContent>
      ))}
    </Tabs>
  );
}

function RemainderPane({ policy }: { policy: string }) {
  const t = useT('fileManagement');
  const scenario = remainderScenario(policy);

  return (
    <>
      <div className={FMX_VIZ_STRIP_CLASS}>
        <div className={FMX_VIZ_STRIP_ROW_CLASS}>
          <span className={FMX_VIZ_STRIP_LABEL_CLASS} dir="auto">
            {t('guide.viz.before')}
          </span>
          {scenario.stripBefore.map((cell) => (
            <StripCell key={cell.id} cell={cell} />
          ))}
        </div>
        <div className={FMX_VIZ_STRIP_ROW_CLASS}>
          <span className={FMX_VIZ_STRIP_LABEL_CLASS} dir="auto">
            {t('guide.viz.after')}
          </span>
          {scenario.stripAfter.map((cell) => (
            <StripCell key={cell.id} cell={cell} />
          ))}
        </div>
      </div>

      <GuideFlow
        graph={scenario.graph}
        t={t}
        ariaLabel={t('guide.viz.aria.remainder')}
        height={scenario.split ? 132 : 104}
      />

      <p className={FMX_VIZ_NOTE_CLASS} dir="auto">
        {t(scenario.noteKey, {
          tombstone: scenario.tombstone,
          min: scenario.minHeader,
          slit: scenario.remainder,
        })}
      </p>
      <p className={FMX_VIZ_NOTE_CLASS} dir="auto">
        {t('guide.viz.remainder.forcedNote', {
          tombstone: FORCED_SLIT.tombstone,
          slit: FORCED_SLIT.remainder,
          min: FORCED_SLIT.minHeader,
        })}
      </p>
    </>
  );
}

function BindingPane({ mode }: { mode: string }) {
  const t = useT('fileManagement');
  const scenario = bindingScenario(mode);

  return (
    <>
      <GuideFlow graph={scenario.graph} t={t} ariaLabel={t('guide.viz.aria.binding')} height={188} />
      <p className={FMX_VIZ_NOTE_CLASS} dir="auto">
        {t(scenario.noteKey, {
          ref: scenario.labelRef,
          before: scenario.offsetBefore,
          after: scenario.offsetAfter,
          hops: scenario.hops,
          rewrites: scenario.rewriteTargets.length,
        })}
      </p>
    </>
  );
}

export default function GuideVisuals({ variant, active }: GuideVisualsProps) {
  if (variant === 'binding') {
    return (
      <PreviewTabs
        options={BINDING_MODES.map((mode) => ({ id: mode, labelKey: `binding.${mode}` }))}
        active={active}
        labelKey="binding.label"
        activeLabelKey={`binding.${active}`}
      >
        {(option) => <BindingPane mode={option.id} />}
      </PreviewTabs>
    );
  }

  return (
    <PreviewTabs
      options={REMAINDER_POLICIES.map((policy) => ({ id: policy, labelKey: `remainder.${policy}` }))}
      active={active}
      labelKey="remainder.label"
      activeLabelKey={`remainder.${active}`}
    >
      {(option) => <RemainderPane policy={option.id} />}
    </PreviewTabs>
  );
}
