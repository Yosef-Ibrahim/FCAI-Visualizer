// The timeline region: the heading, the shared grid (see `Timeline`) and the
// legend. Hovering a blocked operation marks the transaction it waits for, which
// is the conflict the narration is talking about.

import { cn } from '../../../lib/utils';
import { useT } from '../../../hooks/useT';
import { useConcurrencyStore } from '../store/concurrencyStore';
import Timeline from './Timeline';
import {
  CARD_CLASS,
  NOTE_CLASS,
  PHASE_BAND_CLASS,
  PHASE_ORDER,
  VERDICT_DOT_CLASS,
  VERDICT_ORDER,
} from './chipStyles';
import { getProtocol } from '../engine/protocols';

export default function SwimLanes() {
  const t = useT('concurrency');
  const { snapshots, transactions, timestamps, stepIndex, protocol } = useConcurrencyStore();
  const showPhases = getProtocol(protocol).family === 'two-phase';

  return (
    <section className={CARD_CLASS}>
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-head text-sm font-bold text-foreground">{t('lane.heading')}</h2>
        <p className={NOTE_CLASS}>{t('lane.hint')}</p>
      </header>

      <Timeline
        snapshots={snapshots}
        transactions={transactions}
        timestamps={timestamps}
        stepIndex={stepIndex}
        protocol={protocol}
        empty={t('empty.body')}
      />

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border pt-3 text-[11px] text-text-muted">
        {VERDICT_ORDER.map((verdict) => (
          <span key={verdict} className="inline-flex items-center gap-1.5">
            <span className={cn('size-2 rounded-full', VERDICT_DOT_CLASS[verdict])} aria-hidden="true" />
            {t(`verdict.${verdict}`)}
          </span>
        ))}
        {showPhases && PHASE_ORDER.map((phase) => (
          <span key={phase} className="inline-flex items-center gap-1.5">
            <span className={cn('h-1.5 w-4 rounded-full', PHASE_BAND_CLASS[phase])} aria-hidden="true" />
            {t(`phase.${phase}`)}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">
          <span
            className="size-3 rounded border border-dashed border-text-subtle"
            aria-hidden="true"
          />
          {t('lane.released')}
        </span>
      </div>
    </section>
  );
}
