// @ts-check

import { cn } from 'cn';

const CARD_CLASS = [
  'flex min-w-0 flex-col gap-3 rounded-[16px] border border-border bg-surface p-[14px]',
].join(' ');

const TOP_CLASS = 'flex flex-wrap items-center justify-between gap-2';

const LABEL_CLASS = 'text-[11px] font-bold tracking-[0.12em] uppercase text-text-subtle';

const SCENE_CLASS = 'h-[clamp(320px,52vh,560px)] min-h-[300px]';

const NARRATION_CLASS = 'm-0 min-h-5 text-[13px] leading-[1.5] text-foreground';

const RAIL_CLASS = 'flex flex-wrap items-center gap-x-4 gap-y-1.5';

const RAIL_ITEM_CLASS = 'flex items-center gap-1.5 text-[11px] text-text-subtle';

/**
 * The card that wraps every visualizer canvas: a label row with actions, the
 * scene slot, an optional narration line and an optional legend rail.
 *
 * @param {{
 *   label?: React.ReactNode,
 *   actions?: React.ReactNode,
 *   narration?: React.ReactNode,
 *   rail?: React.ReactNode,
 *   children?: React.ReactNode,
 *   className?: string,
 *   sceneClassName?: string,
 *   labelClassName?: string,
 *   as?: 'section' | 'div',
 * } & Omit<React.ComponentPropsWithoutRef<'section'>, 'children'>} props
 */
export interface StageCardProps {
  as?: import('react').ElementType;
  eyebrow?: import('react').ReactNode;
  title?: import('react').ReactNode;
  subtitle?: import('react').ReactNode;
  description?: import('react').ReactNode;
  label?: import('react').ReactNode;
  heading?: import('react').ReactNode;
  headerExtra?: import('react').ReactNode;
  narration?: import('react').ReactNode;
  rail?: import('react').ReactNode;
  actions?: import('react').ReactNode;
  status?: import('react').ReactNode;
  headerRight?: import('react').ReactNode;
  children?: import('react').ReactNode;
  className?: string;
  sceneClassName?: string;
  labelClassName?: string;
  [key: string]: unknown;
}
export default function StageCard({
  label,
  actions,
  narration,
  rail,
  children,
  className,
  sceneClassName,
  labelClassName,
  as: Tag = 'section',
  ...props
}: StageCardProps) {
  return (
    <Tag className={cn(CARD_CLASS, className)} {...props}>
      {(label || actions) && (
        <div className={TOP_CLASS}>
          {label ? <span className={cn(LABEL_CLASS, labelClassName)}>{label}</span> : <span />}
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={cn(SCENE_CLASS, sceneClassName)}>{children}</div>
      {narration ? <p className={NARRATION_CLASS}>{narration}</p> : null}
      {rail ? <div className={RAIL_CLASS}>{rail}</div> : null}
    </Tag>
  );
}

export interface StageLegendItemProps {
  tone?: string;
  children: import('react').ReactNode;
}

/**
 * One legend entry in a {StageCard} rail.
 */
export function StageLegendItem({ tone = 'bg-accent', children }: StageLegendItemProps) {
  return (
    <span className={RAIL_ITEM_CLASS}>
      <span aria-hidden="true" className={cn('size-2 rounded-full', tone)} />
      {children}
    </span>
  );
}
