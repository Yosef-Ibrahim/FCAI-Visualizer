import { useT } from '@/hooks/useT';
import {
  DISK_RPMS,
  MEMORY_TECHNOLOGIES,
  formatAccessTime,
  formatCostRange,
  logPercent,
  rotationLatencyMs,
  type TechnologyStep,
} from '../engine/memoryTechnologies';
import {
  CO_BADGE_COMBO_CLASS,
  CO_BADGE_STATE_CLASS,
  CO_ELEMENT_HEAD_CLASS,
  CO_ELEMENT_NAME_CLASS,
  CO_ELEMENT_TEXT_CLASS,
  CO_FORMULA_CLASS,
  CO_PANEL_CLASS,
  CO_PANEL_TEXT_CLASS,
  CO_PANEL_TITLE_CLASS,
  CO_ROTATION_ROW_CLASS,
  CO_SECTION_CLASS,
  CO_STAT_CLASS,
  CO_STAT_LABEL_CLASS,
  CO_STAT_VALUE_CLASS,
  CO_TECH_AXIS_CLASS,
  CO_TECH_BAR_ACTIVE_CLASS,
  CO_TECH_BAR_IDLE_CLASS,
  CO_TECH_CARD_ACTIVE_CLASS,
  CO_TECH_CARD_CLASS,
  CO_TECH_CHART_CLASS,
  CO_TECH_CHART_LABEL_CLASS,
  CO_TECH_CHART_ROW_CLASS,
  CO_TECH_GRID_CLASS,
  CO_TECH_ROW_CLASS,
  CO_TECH_TICK_CLASS,
  CO_TECH_TRACK_CLASS,
  CO_TECH_VALUE_CLASS,
} from '../computerOrganizationStyles';

const AXIS_TICKS = [
  { ns: 1, label: '1 ns' },
  { ns: 100, label: '100 ns' },
  { ns: 10_000, label: '10 µs' },
  { ns: 1_000_000, label: '1 ms' },
] as const;

interface MemoryTechnologiesViewProps {
  step: TechnologyStep;
}

/** §5.2: SRAM, DRAM, flash and disk by access time and cost, plus disk rotation. */
export default function MemoryTechnologiesView({ step }: MemoryTechnologiesViewProps) {
  const t = useT('computerOrganization');

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className={CO_TECH_GRID_CLASS}>
        {MEMORY_TECHNOLOGIES.map((tech) => {
          const active = tech.id === step.id;
          return (
            <article
              key={tech.id}
              className={active ? CO_TECH_CARD_ACTIVE_CLASS : CO_TECH_CARD_CLASS}
              aria-current={active ? 'step' : undefined}
            >
              <div className={CO_ELEMENT_HEAD_CLASS}>
                <span className={CO_ELEMENT_NAME_CLASS} dir="ltr">
                  {t(`memoryTechnologies.tech.${tech.id}.name`)}
                </span>
                <span className={tech.volatile ? CO_BADGE_COMBO_CLASS : CO_BADGE_STATE_CLASS}>
                  {t(tech.volatile ? 'memoryTechnologies.volatile' : 'memoryTechnologies.nonvolatile')}
                </span>
              </div>
              <span className={CO_ELEMENT_TEXT_CLASS}>
                {t(`memoryTechnologies.tech.${tech.id}.use`)}
              </span>
              <div className={CO_TECH_ROW_CLASS}>
                <span>{t('memoryTechnologies.accessTime')}</span>
                <span className={CO_TECH_VALUE_CLASS} dir="ltr">
                  {formatAccessTime(tech)}
                </span>
              </div>
              <div className={CO_TECH_ROW_CLASS}>
                <span>{t('memoryTechnologies.cost')}</span>
                <span className={CO_TECH_VALUE_CLASS} dir="ltr">
                  {t('memoryTechnologies.costValue', { cost: formatCostRange(tech) })}
                </span>
              </div>
              <p className={CO_ELEMENT_TEXT_CLASS}>{t(`memoryTechnologies.tech.${tech.id}.what`)}</p>
            </article>
          );
        })}
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <span className={CO_SECTION_CLASS}>{t('memoryTechnologies.chartTitle')}</span>
        <div className={CO_TECH_CHART_CLASS} dir="ltr">
          {MEMORY_TECHNOLOGIES.map((tech) => {
            const active = tech.id === step.id;
            const left = logPercent(tech.minAccessNs);
            const width = Math.max(1.5, logPercent(tech.maxAccessNs) - left);
            return (
              <div key={tech.id} className={CO_TECH_CHART_ROW_CLASS}>
                <span className={CO_TECH_CHART_LABEL_CLASS}>
                  {t(`memoryTechnologies.tech.${tech.id}.name`)}
                </span>
                <span className={CO_TECH_TRACK_CLASS} title={formatAccessTime(tech)}>
                  <span
                    className={active ? CO_TECH_BAR_ACTIVE_CLASS : CO_TECH_BAR_IDLE_CLASS}
                    style={{ left: `${left}%`, width: `${width}%` }}
                  />
                </span>
              </div>
            );
          })}
          <div className={CO_TECH_AXIS_CLASS} aria-hidden="true">
            {AXIS_TICKS.map((tick) => (
              <span
                key={tick.ns}
                className={CO_TECH_TICK_CLASS}
                style={{ left: `${logPercent(tick.ns)}%`, transform: 'translateX(-50%)' }}
              >
                {tick.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <section className={CO_PANEL_CLASS}>
        <h3 className={CO_PANEL_TITLE_CLASS}>{t('memoryTechnologies.rotation.title')}</h3>
        <p className={CO_PANEL_TEXT_CLASS}>{t('memoryTechnologies.rotation.lead')}</p>
        <span className={CO_FORMULA_CLASS} dir="ltr">
          {t('memoryTechnologies.rotation.formula')}
        </span>
        <div className={CO_ROTATION_ROW_CLASS}>
          {DISK_RPMS.map((rpm) => (
            <div key={rpm} className={CO_STAT_CLASS}>
              <span className={CO_STAT_LABEL_CLASS} dir="ltr">
                {t('memoryTechnologies.rotation.rpm', { rpm })}
              </span>
              <span className={CO_STAT_VALUE_CLASS} dir="ltr">
                {t('memoryTechnologies.rotation.value', {
                  ms: rotationLatencyMs(rpm).toFixed(2),
                })}
              </span>
            </div>
          ))}
        </div>
        <p className={CO_PANEL_TEXT_CLASS}>{t('memoryTechnologies.rotation.note')}</p>
      </section>

      <p className="m-0 text-[12px] leading-[1.6] text-text-subtle">
        {t('memoryTechnologies.note')}
      </p>
    </div>
  );
}
