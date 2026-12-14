// The five textbook properties of the finished schedule. Each badge is a
// two-state chip plus a tooltip that names the offending pair of operations,
// because "not strict" on its own teaches nothing.

import { Check, X } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { Badge } from '../../../components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../../components/ui/tooltip';
import { useT } from '../../../hooks/useT';
import type { ScheduleBadge } from '../engine/types';
import { useConcurrencyStore } from '../store/concurrencyStore';
import { CARD_CLASS, NOTE_CLASS } from './chipStyles';

/** Display order: the properties a student is asked about, then the anomaly. */
const BADGES: readonly ScheduleBadge[] = [
  'serializable',
  'recoverable',
  'cascadeless',
  'strict',
  'deadlock',
];

export default function ResultBadges() {
  const t = useT('concurrency');
  const { snapshots } = useConcurrencyStore();
  const summary = snapshots[snapshots.length - 1]?.summary;

  return (
    <section className={cn(CARD_CLASS, 'mb-4')}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className="font-head text-sm font-bold text-foreground">{t('badges.heading')}</h2>

        {!summary ? (
          <p className={NOTE_CLASS}>{t('badges.empty')}</p>
        ) : (
          <TooltipProvider>
            <ul className="m-0 flex list-none flex-wrap items-center gap-2 p-0">
              {BADGES.map((badge) => {
                // A deadlock is the one badge where "true" is the bad outcome.
                const ok = badge === 'deadlock' ? !summary.deadlock : summary[badge];
                const note = summary.notes[badge];

                return (
                  <li key={badge}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Badge
                          tabIndex={0}
                          variant={ok ? 'secondary' : 'destructive'}
                          className={cn(
                            'gap-1 border outline-none focus-visible:ring-2 focus-visible:ring-accent',
                            'focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
                            ok
                              ? 'border-success/50 bg-success/10 text-success'
                              : 'border-destructive/50 bg-destructive/10 text-destructive',
                          )}
                        >
                          {ok ? <Check aria-hidden="true" /> : <X aria-hidden="true" />}
                          {t(`badges.${badge}`)}
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[320px]">
                        {note ?? t('badges.holds')}
                      </TooltipContent>
                    </Tooltip>
                  </li>
                );
              })}
            </ul>
          </TooltipProvider>
        )}
      </div>

      {summary && summary.blocked.length > 0 && (
        <p className="mt-2 text-[12px] font-semibold text-warning">
          {t('badges.blocked', { txs: summary.blocked.map((tx) => `T${tx}`).join(', ') })}
        </p>
      )}
    </section>
  );
}
