// The narration strip explains the current step in one sentence. The sentence
// comes from the engine (`Snapshot.reason`) and therefore stays English; the
// surrounding chrome is translated and the rule id is shown so a future
// translation can key off it.

import { cn } from '../../../lib/utils';
import { useT } from '../../../hooks/useT';
import { useConcurrencyStore } from '../store/concurrencyStore';
import { CARD_CLASS, NOTE_CLASS, VERDICT_CHIP_CLASS } from './chipStyles';

export default function NarrationStrip() {
  const t = useT('concurrency');
  const { snapshots, stepIndex } = useConcurrencyStore();
  const snapshot = snapshots[stepIndex];

  if (!snapshot) {
    return (
      <section className={CARD_CLASS}>
        <p className={NOTE_CLASS}>{t('empty.body')}</p>
      </section>
    );
  }

  const { deadlock, resumed } = snapshot;

  return (
    <section className={CARD_CLASS} aria-live="polite">
      <header className="mb-2 flex flex-wrap items-center gap-2">
        <h2 className="font-head text-sm font-bold text-foreground">{t('narration.heading')}</h2>
        <span className="font-mono text-[11px] text-text-muted">
          {t('narration.step', { index: snapshot.step + 1, total: snapshots.length })}
        </span>
        <span
          className={cn(
            'rounded-full border px-2 py-0.5 text-[11px] font-semibold',
            VERDICT_CHIP_CLASS[snapshot.verdict],
          )}
        >
          {t(`verdict.${snapshot.verdict}`)}
        </span>
        <span className="ml-auto rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-text-subtle">
          {snapshot.rule}
        </span>
      </header>

      <p className="m-0 font-mono text-[13px] font-bold text-foreground">{snapshot.op.raw}</p>
      <p className="mt-1.5 text-[13px] leading-6 text-text-muted">{snapshot.reason}</p>

      {deadlock && (
        <p className="mt-2 text-[12px] font-semibold text-destructive">
          {t('narration.deadlock', {
            cycle: deadlock.cycle.map((tx) => `T${tx}`).join(' -> '),
            victim: deadlock.victim,
          })}
        </p>
      )}

      {resumed && resumed.length > 0 && (
        <p className="mt-2 text-[12px] font-semibold text-accent">
          {t('narration.released', { ops: resumed.map((op) => op.raw).join(', ') })}
        </p>
      )}
    </section>
  );
}
