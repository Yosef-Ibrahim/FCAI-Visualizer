import { useT } from '@/hooks/useT';
import type { InstructionKind } from '../engine/instructions';
import {
  groupReadings,
  type ControlGroupId,
  type PipelinedControlStep,
} from '../engine/pipelinedControl';
import {
  CO_CHIP_LIST_CLASS,
  CO_CHIP_OFF_CLASS,
  CO_CHIP_ON_CLASS,
  CO_ELEMENT_TEXT_CLASS,
  CO_PANEL_TEXT_CLASS,
  CO_REG_CARD_ACTIVE_CLASS,
  CO_REG_CARD_CLASS,
  CO_REG_GRID_CLASS,
  CO_REG_TEXT_CLASS,
  CO_REG_TITLE_CLASS,
  CO_SECTION_CLASS,
  CO_STAGE_CARD_ACTIVE_CLASS,
  CO_STAGE_CARD_CLASS,
  CO_STAGE_CODE_CLASS,
  CO_STAGE_NAME_CLASS,
  CO_STAGE_TRACK_CLASS,
} from '../computerOrganizationStyles';

type StageId = PipelinedControlStep['stage'];

const STAGES: readonly StageId[] = ['IF', 'ID', 'EX', 'MEM', 'WB'];
const STAGE_GROUPS: Record<StageId, ControlGroupId | null> = {
  IF: null,
  ID: 'ID',
  EX: 'EX',
  MEM: 'MEM',
  WB: 'WB',
};

interface PipelinedControlViewProps {
  kind: InstructionKind;
  step: PipelinedControlStep;
}

/** §4.6: the stage that reads each control group and the registers that carry it. */
export default function PipelinedControlView({ kind, step }: PipelinedControlViewProps) {
  const t = useT('computerOrganization');

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <span className={CO_SECTION_CLASS}>{t('pipelinedControl.title')}</span>
      <div className={CO_STAGE_TRACK_CLASS}>
        {STAGES.map((stage) => {
          const group = STAGE_GROUPS[stage];
          const active = step.stage === stage;
          const readings = group ? groupReadings(kind, group) : [];
          return (
            <div
              key={stage}
              className={active ? CO_STAGE_CARD_ACTIVE_CLASS : CO_STAGE_CARD_CLASS}
              aria-current={active ? 'step' : undefined}
            >
              <div className="flex flex-wrap items-baseline gap-1.5">
                <span className={CO_STAGE_CODE_CLASS}>{stage}</span>
                <span className={CO_STAGE_NAME_CLASS}>{t(`pipelinedControl.stage.${stage}`)}</span>
              </div>
              <p className={CO_ELEMENT_TEXT_CLASS}>{t(`pipelinedControl.uses.${stage}`)}</p>
              {group && (
                <ul className={CO_CHIP_LIST_CLASS} dir="ltr">
                  {readings.map((reading) => (
                    <li
                      key={reading.key}
                      className={reading.asserted ? CO_CHIP_ON_CLASS : CO_CHIP_OFF_CLASS}
                    >
                      {reading.key} {reading.bits}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <span className={CO_SECTION_CLASS}>{t('pipelinedControl.instruction')}</span>
      <div className={CO_REG_GRID_CLASS}>
        {step.registers.map((register) => (
          <div
            key={register.register}
            className={register.holds ? CO_REG_CARD_ACTIVE_CLASS : CO_REG_CARD_CLASS}
          >
            <span className={CO_REG_TITLE_CLASS}>{register.register}</span>
            {register.holds ? (
              <>
                <span className={CO_REG_TEXT_CLASS} dir="ltr">
                  {step.text}
                </span>
                {register.groups.length > 0 && (
                  <ul className={CO_CHIP_LIST_CLASS}>
                    {register.groups.map((held) => (
                      <li key={held.group} className={CO_CHIP_ON_CLASS}>
                        {t(`pipelinedControl.group.${held.group}`)}
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <span className={CO_REG_TEXT_CLASS}>{t('pipelinedControl.empty')}</span>
            )}
          </div>
        ))}
      </div>
      <p className={CO_PANEL_TEXT_CLASS}>{t('pipelinedControl.note')}</p>
    </div>
  );
}
