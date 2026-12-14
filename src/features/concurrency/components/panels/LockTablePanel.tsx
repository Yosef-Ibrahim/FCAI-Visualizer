// The lock table for the current step: who holds each item and who is queued
// behind it. Rows are keyed by item so `layout` animates a row into place when
// an item gains its first lock instead of remounting the whole table.

import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../../../lib/utils';
import { useT } from '../../../../hooks/useT';
import { useConcurrencyStore } from '../../store/concurrencyStore';
import { CARD_CLASS, NOTE_CLASS } from '../chipStyles';

export default function LockTablePanel() {
  const t = useT('concurrency');
  const reduceMotion = useReducedMotion();
  const { snapshots, stepIndex } = useConcurrencyStore();
  const snapshot = snapshots[stepIndex];

  const rows = Object.entries(snapshot?.locks ?? {}).sort(([left], [right]) => left.localeCompare(right));
  const activeItem = snapshot?.op.item;

  return (
    <section className={CARD_CLASS}>
      <header className="mb-2 flex items-baseline justify-between gap-2">
        <h2 className="font-head text-sm font-bold text-foreground">{t('panels.locks')}</h2>
        <span className={NOTE_CLASS}>{t('panels.holders')}</span>
      </header>

      {rows.length === 0 ? (
        <p className={NOTE_CLASS}>{t('panels.locksEmpty')}</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-0 p-0">
          {rows.map(([item, slot]) => (
            <motion.li
              layout={!reduceMotion}
              key={item}
              className={cn(
                'flex items-center gap-2 border-t border-border py-1.5 text-xs',
                item === activeItem && 'bg-accent/8',
              )}
            >
              <span className="w-12 shrink-0 font-mono font-bold text-foreground">{item}</span>

              <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
                {slot.holders.length === 0 ? (
                  <span className="text-text-subtle">{t('panels.free')}</span>
                ) : (
                  slot.holders.map((tx) => (
                    <span
                      key={tx}
                      title={slot.mode === 'X' ? t('panels.exclusive') : t('panels.shared')}
                      className={cn(
                        'rounded border px-1 font-mono text-[11px] font-bold',
                        slot.mode === 'X'
                          ? 'border-destructive/50 bg-destructive/10 text-destructive'
                          : 'border-success/50 bg-success/10 text-success',
                      )}
                    >
                      {slot.mode}
                      {tx}
                    </span>
                  ))
                )}
              </span>

              <span className="flex shrink-0 items-center gap-1 font-mono text-[11px] text-warning">
                {slot.queue.length === 0 ? (
                  <span className="text-text-subtle">{t('panels.queueEmpty')}</span>
                ) : (
                  slot.queue.map((tx) => <span key={tx}>{t('panels.queueEntry', { tx })}</span>)
                )}
              </span>
            </motion.li>
          ))}
        </ul>
      )}
    </section>
  );
}
