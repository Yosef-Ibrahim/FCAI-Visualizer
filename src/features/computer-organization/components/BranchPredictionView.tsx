import { useT } from '@/hooks/useT';
import {
  BRANCH_SCHEMES,
  type PredictionRow,
  type PredictorMode,
} from '../engine/controlHazards';
import {
  CO_ACCURACY_CLASS,
  CO_CHIP_OFF_CLASS,
  CO_CHIP_ON_CLASS,
  CO_OUTCOME_CHIP_ACTIVE_CLASS,
  CO_OUTCOME_CHIP_CLASS,
  CO_OUTCOME_ROW_CLASS,
  CO_PANEL_CLASS,
  CO_PANEL_HEAD_CLASS,
  CO_PANEL_TEXT_CLASS,
  CO_PANEL_TITLE_CLASS,
  CO_PREDICTOR_GRID_CLASS,
  CO_SCHEME_GRID_CLASS,
  CO_SECTION_CLASS,
  CO_STATE_BOX_ACTIVE_CLASS,
  CO_STATE_BOX_CLASS,
  CO_STATE_CODE_CLASS,
  CO_STATE_ROW_CLASS,
} from '../computerOrganizationStyles';

const MODE_STATES: Record<PredictorMode, readonly string[]> = {
  1: ['0', '1'],
  2: ['00', '01', '10', '11'],
};

interface BranchPredictionViewProps {
  rows: PredictionRow[];
  /** Index of the outcome the playback dock is showing. */
  index: number;
}

/** §4.8: branch penalty by resolution stage, then the 1-bit and 2-bit predictors. */
export default function BranchPredictionView({ rows, index }: BranchPredictionViewProps) {
  const t = useT('computerOrganization');
  const current = rows[index];
  if (!current) return null;

  const cards: Array<{ mode: PredictorMode; name: 'one' | 'two'; step: PredictionRow['oneBit'] }> = [
    { mode: 1, name: 'one', step: current.oneBit },
    { mode: 2, name: 'two', step: current.twoBit },
  ];

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <span className={CO_SECTION_CLASS}>{t('branchPrediction.penaltyTitle')}</span>
      <div className={CO_SCHEME_GRID_CLASS}>
        {BRANCH_SCHEMES.map((scheme) => (
          <article key={scheme.id} className={CO_PANEL_CLASS}>
            <h3 className={CO_PANEL_TITLE_CLASS}>{t(`branchPrediction.scheme.${scheme.id}.title`)}</h3>
            <span className={CO_ACCURACY_CLASS}>
              {t('branchPrediction.penalty', { cycles: scheme.penalty })}
            </span>
            <p className={CO_PANEL_TEXT_CLASS}>{t(`branchPrediction.scheme.${scheme.id}.what`)}</p>
            <div className={CO_STATE_ROW_CLASS}>
              <span className={CO_SECTION_CLASS}>{t('branchPrediction.flushed')}</span>
              {scheme.flushed.map((stage) => (
                <span key={stage} className={CO_CHIP_OFF_CLASS} dir="ltr">
                  {stage}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>

      <span className={CO_SECTION_CLASS}>{t('branchPrediction.predictorTitle')}</span>
      <div className={CO_OUTCOME_ROW_CLASS} title={t('branchPrediction.outcomesLabel')}>
        {rows.map((row, position) => (
          <span
            key={row.index}
            title={`${row.index}: ${t(`branchPrediction.outcome.${row.outcome}`)}`}
            className={position === index ? CO_OUTCOME_CHIP_ACTIVE_CLASS : CO_OUTCOME_CHIP_CLASS}
            dir="ltr"
          >
            {row.outcome === 'taken' ? 'T' : 'NT'}
          </span>
        ))}
      </div>

      <div className={CO_PREDICTOR_GRID_CLASS}>
        {cards.map(({ mode, name, step }) => (
          <article key={mode} className={CO_PANEL_CLASS}>
            <div className={CO_PANEL_HEAD_CLASS}>
              <h3 className={CO_PANEL_TITLE_CLASS}>{t(`branchPrediction.mode.${name}.title`)}</h3>
              <span className={step.hit ? CO_CHIP_ON_CLASS : CO_CHIP_OFF_CLASS}>
                {t(step.hit ? 'branchPrediction.result.hit' : 'branchPrediction.result.miss')}
              </span>
            </div>
            <p className={CO_PANEL_TEXT_CLASS}>{t(`branchPrediction.mode.${name}.what`)}</p>
            <div className={CO_STATE_ROW_CLASS}>
              {MODE_STATES[mode].map((state) => {
                const active = step.stateAfter === state;
                const key = mode === 1 ? `one${state}` : `two${state}`;
                return (
                  <span key={state} className={active ? CO_STATE_BOX_ACTIVE_CLASS : CO_STATE_BOX_CLASS}>
                    <span className={CO_STATE_CODE_CLASS} dir="ltr">
                      {state}
                    </span>
                    <span>{t(`branchPrediction.state.${key}`)}</span>
                  </span>
                );
              })}
            </div>
            <p className={CO_PANEL_TEXT_CLASS}>
              {t('branchPrediction.current', {
                predicted: t(`branchPrediction.outcome.${step.predicted}`),
                before: step.stateBefore,
                after: step.stateAfter,
              })}
            </p>
            <span className={CO_ACCURACY_CLASS}>
              {t('branchPrediction.accuracy', {
                hits: step.hits,
                total: step.total,
                percent: Math.round(step.accuracy * 100),
              })}
            </span>
          </article>
        ))}
      </div>
      <p className={CO_PANEL_TEXT_CLASS}>{t('branchPrediction.note')}</p>
    </div>
  );
}
