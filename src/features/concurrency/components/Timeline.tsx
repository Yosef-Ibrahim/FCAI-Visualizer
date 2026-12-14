// The grid itself: one row per transaction, one column per step, a chip in the
// column of its own step. It is prop-driven rather than store-driven so the same
// picture can be drawn twice — once for the live run and once for the compared
// protocol — which is the whole point of comparing timelines.

import { Fragment, useState } from 'react';
import { cn } from '../../../lib/utils';
import { useT } from '../../../hooks/useT';
import { getProtocol } from '../engine/protocols';
import type { ProtocolId, Snapshot } from '../engine/types';
import OperationChip from './OperationChip';
import { NOTE_CLASS, PHASE_BAND_CLASS } from './chipStyles';

const LANE_MIN_WIDTH = 148;
const COLUMN_MIN_WIDTH = 56;

interface TimelineProps {
  snapshots: readonly Snapshot[];
  transactions: readonly number[];
  timestamps: Readonly<Record<number, number>>;
  stepIndex: number;
  protocol: ProtocolId;
  /** Shown instead of the grid when the schedule produced no steps. */
  empty: string;
}

export default function Timeline({
  snapshots,
  transactions,
  timestamps,
  stepIndex,
  protocol,
  empty,
}: TimelineProps) {
  const t = useT('concurrency');
  const [focus, setFocus] = useState<readonly number[]>([]);

  const columns = Math.max(snapshots.length, 1);
  const template = `minmax(${LANE_MIN_WIDTH}px, 180px) repeat(${columns}, minmax(${COLUMN_MIN_WIDTH}px, 1fr))`;
  // Only the 2PL family enforces growing/shrinking, so only it gets the bands.
  const showPhases = getProtocol(protocol).family === 'two-phase';
  const currentStates = snapshots[stepIndex]?.txState ?? {};

  // An operation the engine released on a later step keeps the verdict it had
  // when it ran (usually `waiting`), so it is marked here rather than looking
  // stale next to a lock table that has already moved on.
  const releasedOps = new Set<number>();
  for (const snapshot of snapshots) {
    for (const op of snapshot.resumed ?? []) releasedOps.add(op.pos);
  }

  /** The hovered operation plus every transaction it is waiting for. */
  const focusOf = (tx: number, waitingFor: readonly number[]): readonly number[] => [tx, ...waitingFor];

  if (snapshots.length === 0) {
    return <p className={cn(NOTE_CLASS, 'py-6 text-center')}>{empty}</p>;
  }

  return (
    <div className="overflow-x-auto pb-1">
      <div className="grid min-w-max items-stretch gap-1" style={{ gridTemplateColumns: template }}>
        <div aria-hidden="true" />
        {snapshots.map((snapshot) => (
          <div
            key={`head-${snapshot.step}`}
            className={cn(
              'text-center text-[10px] font-semibold tabular-nums',
              snapshot.step === stepIndex ? 'text-accent' : 'text-text-subtle',
            )}
          >
            {snapshot.step + 1}
          </div>
        ))}

        {transactions.map((tx) => {
          const state = currentStates[tx] ?? 'active';
          const partners = focus.length > 1 && focus[0] !== tx && focus.includes(tx);

          return (
            <Fragment key={`lane-${tx}`}>
              <div
                className={cn(
                  'flex flex-col justify-center gap-0.5 rounded-md bg-surface-2 px-2 py-1.5',
                  partners && 'ring-2 ring-accent/60',
                )}
              >
                <span className="font-mono text-sm font-bold text-foreground">T{tx}</span>
                <span className="text-[10px] text-text-muted">
                  {t('lane.timestamp', { value: timestamps[tx] ?? tx })}
                </span>
                <span className="text-[10px] font-semibold text-text-subtle">{t(`phase.${state}`)}</span>
              </div>

              {snapshots.map((snapshot) => {
                const waitingFor = snapshot.waitFor
                  .filter((edge) => edge.from === snapshot.op.tx)
                  .map((edge) => edge.to);

                return (
                  <div
                    key={`cell-${snapshot.step}`}
                    className="flex min-h-[52px] items-center justify-center"
                    onMouseEnter={() => setFocus(focusOf(snapshot.op.tx, waitingFor))}
                    onMouseLeave={() => setFocus([])}
                  >
                    {snapshot.op.tx === tx && (
                      <OperationChip
                        snapshot={snapshot}
                        current={snapshot.step === stepIndex}
                        future={snapshot.step > stepIndex}
                        highlighted={partners}
                        released={releasedOps.has(snapshot.op.pos)}
                      />
                    )}
                  </div>
                );
              })}

              {showPhases && <div aria-hidden="true" />}
              {showPhases && snapshots.map((snapshot) => (
                <div
                  key={`band-${snapshot.step}`}
                  className="flex items-center"
                  title={t(`phase.${snapshot.txState[tx] ?? 'active'}`)}
                >
                  <div className={cn('h-1.5 w-full rounded-full', PHASE_BAND_CLASS[snapshot.txState[tx] ?? 'active'])} />
                </div>
              ))}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
