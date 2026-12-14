// The same schedule under two protocols with one playhead. Both runs are one
// snapshot per operation, so a single slider moves them together and a
// difference shows up as two verdicts in the same column.

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import { Slider } from '../../../components/ui/slider';
import { cn } from '../../../lib/utils';
import { useT } from '../../../hooks/useT';
import { getProtocol, PROTOCOL_LIST } from '../engine/protocols';
import type { ProtocolId } from '../engine/types';
import { useConcurrencyStore } from '../store/concurrencyStore';
import Timeline from './Timeline';
import { CARD_CLASS, FIELD_CLASS, FIELD_LABEL_CLASS, NOTE_CLASS } from './chipStyles';

/** Sentinel for "no second protocol" — an empty string is not a valid id. */
const OFF = 'off';

export default function CompareTimelines() {
  const t = useT('concurrency');
  const {
    snapshots,
    compareSnapshots,
    compareProtocol,
    transactions,
    timestamps,
    stepIndex,
    protocol,
    seek,
    setCompareProtocol,
  } = useConcurrencyStore();

  const last = Math.max(0, snapshots.length - 1);
  const run = snapshots[stepIndex];
  const other = compareSnapshots[stepIndex];

  return (
    <section className={cn(CARD_CLASS, 'mt-4')}>
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-head text-sm font-bold text-foreground">{t('compare.heading')}</h2>
        <p className={NOTE_CLASS}>{t('compare.hint')}</p>
      </header>

      <div className={cn(FIELD_CLASS, 'mb-3 max-w-[320px]')}>
        <span className={FIELD_LABEL_CLASS}>{t('compare.against')}</span>
        <Select
          value={compareProtocol ?? OFF}
          onValueChange={(value) => setCompareProtocol(value === OFF ? null : (value as ProtocolId))}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={OFF}>{t('compare.off')}</SelectItem>
            {PROTOCOL_LIST.filter((entry) => entry.id !== protocol).map((entry) => (
              <SelectItem key={entry.id} value={entry.id}>
                {entry.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!compareProtocol || !other ? (
        <p className={cn(NOTE_CLASS, 'py-2')}>{t('compare.empty')}</p>
      ) : (
        <>
          <div className="mb-3 flex items-center gap-3">
            <div role="group" aria-label={t('compare.slider')} className="flex-1">
              <Slider
                min={0}
                max={last}
                step={1}
                value={[Math.min(stepIndex, last)]}
                onValueChange={(value) => seek(value[0] ?? 0)}
              />
            </div>
            <span className="shrink-0 text-[11px] font-semibold tabular-nums text-text-muted">
              {t('control.step', { index: stepIndex + 1, total: snapshots.length })}
            </span>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-surface-2/40 p-3">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-text-subtle">
                  {t('compare.current')}
                </span>
                <span className="font-head text-xs font-bold text-foreground">
                  {getProtocol(protocol).label}
                </span>
              </div>
              <Timeline
                snapshots={snapshots}
                transactions={transactions}
                timestamps={timestamps}
                stepIndex={stepIndex}
                protocol={protocol}
                empty={t('empty.body')}
              />
              <p className={NOTE_CLASS}>{run?.reason}</p>
            </div>

            <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-surface-2/40 p-3">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-text-subtle">
                  {t('compare.alternative')}
                </span>
                <span className="font-head text-xs font-bold text-foreground">
                  {getProtocol(compareProtocol).label}
                </span>
              </div>
              <Timeline
                snapshots={compareSnapshots}
                transactions={transactions}
                timestamps={timestamps}
                stepIndex={stepIndex}
                protocol={compareProtocol}
                empty={t('empty.body')}
              />
              <p className={NOTE_CLASS}>{other.reason}</p>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
