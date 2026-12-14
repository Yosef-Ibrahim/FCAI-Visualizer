// readTS / writeTS per data item. Values that just changed are remounted, which
// replays the short pulse, so the eye lands on the update instead of diffing
// two numbers.

import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../../../lib/utils';
import { useT } from '../../../../hooks/useT';
import { useConcurrencyStore } from '../../store/concurrencyStore';
import { CARD_CLASS, NOTE_CLASS } from '../chipStyles';

interface StampProps {
  value: number;
  /** The value at the previous step, to mark this cell as fresh. */
  before: number | undefined;
}

function Stamp({ value, before }: StampProps) {
  const reduceMotion = useReducedMotion();
  const changed = before !== undefined && before !== value;

  return (
    <motion.span
      key={`${value}`}
      initial={changed && !reduceMotion ? { opacity: 0.35, scale: 1.18 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.25 }}
      className={cn('inline-block min-w-6 tabular-nums', value === 0 ? 'text-text-subtle' : 'font-bold text-foreground')}
    >
      {value}
    </motion.span>
  );
}

export default function TimestampTablePanel() {
  const t = useT('concurrency');
  const reduceMotion = useReducedMotion();
  const { snapshots, stepIndex } = useConcurrencyStore();
  const snapshot = snapshots[stepIndex];
  const previous = stepIndex > 0 ? snapshots[stepIndex - 1] : undefined;

  const rows = Object.entries(snapshot?.ts ?? {}).sort(([left], [right]) => left.localeCompare(right));

  return (
    <section className={CARD_CLASS}>
      <header className="mb-2 flex items-baseline justify-between gap-2">
        <h2 className="font-head text-sm font-bold text-foreground">{t('panels.timestamps')}</h2>
        <span className={NOTE_CLASS}>{t('panels.timestampsHint')}</span>
      </header>

      {rows.length === 0 ? (
        <p className={NOTE_CLASS}>{t('panels.timestampsEmpty')}</p>
      ) : (
        <>
          <div className="flex items-center gap-2 border-b border-border pb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-text-subtle">
            <span className="w-12 shrink-0">{t('panels.item')}</span>
            <span className="flex-1">{t('panels.readTs')}</span>
            <span className="flex-1">{t('panels.writeTs')}</span>
          </div>
          <ul className="m-0 flex list-none flex-col p-0">
            {rows.map(([item, entry]) => (
              <motion.li
                layout={!reduceMotion}
                key={item}
                className={cn(
                  'flex items-center gap-2 border-b border-border/60 py-1.5 text-xs last:border-b-0',
                  item === snapshot?.op.item && 'bg-accent/8',
                )}
              >
                <span className="w-12 shrink-0 font-mono font-bold text-foreground">{item}</span>
                <span className="flex-1">
                  <Stamp value={entry.readTS} before={previous?.ts[item]?.readTS} />
                </span>
                <span className="flex-1">
                  <Stamp value={entry.writeTS} before={previous?.ts[item]?.writeTS} />
                </span>
              </motion.li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
