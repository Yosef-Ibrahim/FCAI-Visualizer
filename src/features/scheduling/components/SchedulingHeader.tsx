// @ts-check

import { useT } from '../../../hooks/useT';

/**
 * Page header: the scheduler name, its one-line description and the live
 * narration of the current step.
 *
 * @param {{
 *   title: string,
 *   description: string,
 *   phase: string,
 *   narration: string,
 *   formulaHint?: string,
 * }} props
 */
export default function SchedulingHeader({ title, description, phase, narration, formulaHint = '' }) {
  const t = useT('scheduling');

  return (
    <header className="sched-header">
      <div className="sched-header-title">
        <h2>{title}</h2>
        <span className="sched-header-desc">{description}</span>
      </div>

      <div className="sched-header-narration" aria-live="polite" aria-atomic="true">
        <span className={`sched-phase-pill sched-phase-pill--${phase}`}>
          {t(`phases.${phase}`)}
        </span>
        <span className="sched-narration-text">{narration}</span>
        {formulaHint && <code className="sched-formula-chip ltr-keep">{formulaHint}</code>}
      </div>
    </header>
  );
}
