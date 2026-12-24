// One cell of the timeline: the operation letter, the data item, the
// transaction and the verdict word. The verdict is always spelled out because
// the colour alone is not an accessible label.

import { cn } from '../../../lib/utils';
import { useT } from '../../../hooks/useT';
import type { Snapshot } from '../engine/types';
import { OP_LETTER, VERDICT_CHIP_CLASS } from './chipStyles';

interface OperationChipProps {
  snapshot: Snapshot;
  /** The step the page is currently showing. */
  current: boolean;
  /** Still ahead of the playhead: shown, but muted. */
  future: boolean;
  /** A conflict partner of the hovered operation. */
  highlighted: boolean;
  /** The verdict above held at this step, but a later step released it. */
  released: boolean;
}

export default function OperationChip({ snapshot, current, future, highlighted, released }: OperationChipProps) {
  const t = useT('concurrency');
  const { op, verdict, reason, rule } = snapshot;
  const violation = rule === 'phase-violation';

  return (
    <div
      title={reason}
      data-verdict={verdict}
      data-released={released || undefined}
      className={cn(
        'flex w-full min-w-0 flex-col gap-0.5 rounded-md border px-1.5 py-1 leading-[normal] transition-[opacity,box-shadow]',
        VERDICT_CHIP_CLASS[verdict],
        future && 'opacity-45',
        released && 'border-dashed',
        current && 'ring-2 ring-accent ring-offset-2 ring-offset-surface',
        violation && 'border-destructive border-dashed',
        highlighted && 'outline-2 outline-dashed outline-offset-2 outline-accent',
      )}
    >
      <span className="flex min-w-0 items-baseline gap-1">
        <span className="font-mono text-[12px] font-bold">{OP_LETTER[op.kind]}</span>
        {op.item && <span className="truncate font-mono text-[10px] opacity-80">{op.item}</span>}
        <span className="ml-auto shrink-0 font-mono text-[10px] opacity-70">T{op.tx}</span>
      </span>
      <span className="truncate text-[10px] font-semibold">{t(`verdict.${verdict}`)}</span>
    </div>
  );
}
