import type { CourseTopic } from '../../data/courses';
import { ArrowUpRight, CheckCircle2, Clock3 } from 'lucide-react';
import { Link } from 'react-router';
import { useT } from '../../hooks/useT';

const TOPIC_CARD_CLASS = [
  'flex min-h-[196px] flex-col rounded-2xl border border-border bg-surface p-5 shadow-sm',
  'transition duration-200 hover:-translate-y-1.5 hover:shadow-xl',
  'animate-[fadeIn_0.35s_both] motion-reduce:animate-none',
  '[animation-delay:var(--topic-delay,0ms)]',
  'hover:border-[color-mix(in_srgb,var(--accent)_44%,var(--border))]',
  'dark:hover:border-[var(--accent-border)]',
].join(' ');

const ICON_CLASS = [
  'grid size-10 shrink-0 place-items-center rounded-[12px]',
  'bg-[color-mix(in_srgb,var(--accent)_9%,var(--surface))] text-accent',
].join(' ');

const STATUS_CLASS = [
  'inline-flex items-center gap-1 rounded-full px-[7px] py-[5px]',
  'bg-[color-mix(in_srgb,var(--accent3)_12%,var(--surface))]',
  'text-[8px] font-[800] text-accent-3',
].join(' ');

const TITLE_CLASS = [
  'mx-0 mt-[15px] mb-1.5 text-[14px] leading-[1.35] font-[750] tracking-[-0.02em] text-foreground',
  '[font-family:var(--font-head)]',
].join(' ');

const TAG_CLASS = [
  'rounded-[6px] bg-surface-2 px-[7px] py-1 text-[9px] font-[650] text-muted-foreground',
].join(' ');

export interface TopicCardProps {
  topic: CourseTopic & { route: string; comingSoon?: boolean };
  index?: number;
}

export default function TopicCard({ topic, index = 0 }: TopicCardProps) {
  const t = useT();
  const Icon = topic.icon;
  const StatusIcon = topic.comingSoon ? Clock3 : CheckCircle2;

  return (
    <Link
      to={topic.route}
      className={TOPIC_CARD_CLASS}
      style={{ '--topic-delay': `${Math.min(index, 8) * 45}ms` }}
    >
      <div className="flex items-center justify-between gap-[7px]">
        <span className={ICON_CLASS}><Icon size={21} strokeWidth={1.9} /></span>
        <span className={STATUS_CLASS}>
          <StatusIcon size={13} />
          {topic.comingSoon ? t('catalog:compression.comingSoon') : t('catalog:card.status')}
        </span>
      </div>
      <h3 className={TITLE_CLASS}>{t(`catalog:topic.${topic.id}.title`)}</h3>
      <p className="m-0 text-[10px] leading-[1.65] text-muted-foreground">
        {t(`catalog:topic.${topic.id}.description`)}
      </p>
      <div className="mt-3 mb-[11px] flex flex-wrap gap-[5px]">
        {(t(`catalog:topic.${topic.id}.tags`, { returnObjects: true }) as unknown as string[]).map((tag) => (
          <span key={tag} className={TAG_CLASS}>{tag}</span>
        ))}
      </div>
      <span className="mt-auto inline-flex items-center gap-[5px] text-[10px] font-[750] text-accent dark:text-link">
        {t('catalog:card.openTopic')} <ArrowUpRight size={15} />
      </span>
    </Link>
  );
}
