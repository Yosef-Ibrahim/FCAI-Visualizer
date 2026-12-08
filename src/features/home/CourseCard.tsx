import type { Course } from '../../data/courses';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import { useT } from '../../hooks/useT';
import { COURSE_TONES } from './homeStyles';

const CARD_CLASS = [
  'group relative block min-h-[232px] overflow-hidden rounded-2xl',
  'border border-border bg-surface p-6 shadow-sm',
  'animate-[heroRise_0.5s_ease_backwards] motion-reduce:animate-none',
  'transition duration-200 hover:-translate-y-1.5 hover:shadow-xl',
  'hover:border-[color-mix(in_srgb,var(--accent)_44%,var(--border))]',
  'dark:hover:border-[var(--accent-border)]',
  '[&:nth-child(2)]:[animation-delay:0.06s] [&:nth-child(3)]:[animation-delay:0.12s]',
  '[&:nth-child(4)]:[animation-delay:0.18s] [&:nth-child(5)]:[animation-delay:0.24s]',
].join(' ');

const ICON_CLASS = [
  'grid size-[47px] place-items-center rounded-[12px]',
  'bg-[var(--course-tint)] text-[var(--course-color)]',
].join(' ');

const CTA_CLASS = [
  'grid size-[34px] place-items-center rounded-[11px] border border-border',
  'text-muted-foreground transition-[0.2s]',
  'group-hover:border-[var(--course-color)] group-hover:bg-[var(--course-color)]',
  'group-hover:text-white',
].join(' ');

const EYEBROW_CLASS = [
  'mt-[18px] text-[9px] font-[850] uppercase tracking-[0.12em] text-[var(--course-color)]',
].join(' ');

const TITLE_CLASS = [
  'mx-0 my-[7px] text-[20px] leading-[1.25] font-[750] tracking-[-0.03em] text-foreground',
  '[font-family:var(--font-head)]',
].join(' ');

const BODY_CLASS = 'm-0 mb-[17px] max-w-[510px] text-[11px] leading-[1.7] text-muted-foreground';

const FOOTER_CLASS = [
  'mt-auto flex items-center justify-between gap-2.5 border-t border-border pt-3',
  'text-[10px] text-muted-foreground',
].join(' ');

const FOOTER_LINK_CLASS = 'inline-flex items-center gap-[5px] font-[800] text-link';

const DECORATION_CLASS = [
  'pointer-events-none absolute -right-11 bottom-[25px] size-28 rounded-full opacity-[0.55]',
  'border border-[color-mix(in_srgb,var(--course-color)_9%,transparent)]',
  'before:absolute before:inset-[13px] before:rounded-full before:content-[""] before:[border:inherit]',
  'after:absolute after:inset-[27px] after:rounded-full after:content-[""] after:[border:inherit]',
].join(' ');

export interface CourseCardProps {
  course: Course;
  to: string;
}

export default function CourseCard({ course, to }: CourseCardProps) {
  const t = useT();
  const Icon = course.icon;

  return (
    <Link to={to} className={`${CARD_CLASS} ${COURSE_TONES[course.color as keyof typeof COURSE_TONES] ?? ''}`}>
      <div className="flex items-center justify-between">
        <span className={ICON_CLASS}><Icon size={25} strokeWidth={1.8} /></span>
        <span className={CTA_CLASS} aria-hidden="true"><ArrowUpRight size={19} /></span>
      </div>
      <span className={EYEBROW_CLASS}>{t(`catalog:course.${course.id}.eyebrow`)}</span>
      <h2 className={TITLE_CLASS}>{t(`catalog:course.${course.id}.title`)}</h2>
      <p className={BODY_CLASS}>{t(`catalog:course.${course.id}.description`)}</p>
      <div className={FOOTER_CLASS}>
        <span>
          <b className="text-foreground">{course.lessonCount}</b>{' '}
          {t('catalog:card.learningTopics', { count: course.lessonCount })}
        </span>
        <span className={FOOTER_LINK_CLASS}>
          {t('catalog:card.exploreCourse')} <ArrowUpRight size={15} />
        </span>
      </div>
      <span className={DECORATION_CLASS} aria-hidden="true" />
    </Link>
  );
}
