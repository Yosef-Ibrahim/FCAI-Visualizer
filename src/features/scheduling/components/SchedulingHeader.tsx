// @ts-check

import { useT } from '../../../hooks/useT';
import {
  SCHED_FORMULA_CHIP_CLASS,
  SCHED_HEADER_CLASS,
  SCHED_HEADER_DESC_CLASS,
  SCHED_HEADER_H2_CLASS,
  SCHED_HEADER_TITLE_CLASS,
  SCHED_NARRATION_CLASS,
  SCHED_NARRATION_TEXT_CLASS,
  schedPhasePillClass,
} from '../schedStyles';

export interface SchedulingHeaderProps {
  title: string;
  description: string;
  phase: string;
  narration: string;
  formulaHint?: string;
}

/**
 * Page header: the scheduler name, its one-line description and the live
 * narration of the current step.
 */
export default function SchedulingHeader({
  title,
  description,
  phase,
  narration,
  formulaHint = '',
}: SchedulingHeaderProps) {
  const t = useT('scheduling');

  return (
    <header className={SCHED_HEADER_CLASS}>
      <div className={SCHED_HEADER_TITLE_CLASS}>
        <h2 className={SCHED_HEADER_H2_CLASS}>{title}</h2>
        <span className={SCHED_HEADER_DESC_CLASS}>{description}</span>
      </div>

      <div className={SCHED_NARRATION_CLASS} aria-live="polite" aria-atomic="true">
        <span className={schedPhasePillClass(phase)}>{t(`phases.${phase}`)}</span>
        <span className={SCHED_NARRATION_TEXT_CLASS}>{narration}</span>
        {formulaHint && <code className={`${SCHED_FORMULA_CHIP_CLASS} ltr-keep`}>{formulaHint}</code>}
      </div>
    </header>
  );
}
