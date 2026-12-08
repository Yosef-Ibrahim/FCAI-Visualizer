import type { Course } from '../../data/courses';
import { ArrowLeft, BookOpen, Sparkles } from 'lucide-react';
import { Link } from 'react-router';
import TopicCard from './TopicCard';
import CourseHeroVisual from './CourseHeroVisual';
import { topicRoute } from '../../app/routes';
import { useT } from '../../hooks/useT';
import {
  OVERVIEW_TONES,
  SECTION_EYEBROW_CLASS,
  SECTION_HEADING_CLASS,
  SECTION_SUBTITLE_CLASS,
  SECTION_TITLE_COMPACT_CLASS,
  TOPIC_GRID_CLASS,
} from './homeStyles';

const HERO_CLASS = [
  'group relative flex min-h-[200px] items-center justify-between overflow-hidden',
  'rounded-lg border border-border bg-surface p-[30px_clamp(22px,3.6vw,44px)]',
  '[background-image:radial-gradient(ellipse_at_86%_50%,color-mix(in_srgb,var(--overview-color)_8%,transparent),transparent_46%)]',
  'max-sm:flex-col max-sm:items-stretch',
].join(' ');

/** Art container: owns the `--art-*` tokens the illustrations read. */
const ART_CLASS = [
  'relative grid h-[170px] w-[230px] shrink-0 place-items-center',
  '[--art-accent:var(--accent)]',
  '[--art-accent-soft:color-mix(in_srgb,var(--accent)_54%,transparent)]',
  '[--art-line:color-mix(in_srgb,var(--text-muted)_24%,var(--border))]',
  '[--art-surface:color-mix(in_srgb,var(--surface)_88%,var(--surface2))]',
  'max-[900px]:w-[180px] max-[900px]:scale-[0.85]',
  'max-sm:relative max-sm:mt-3 max-sm:w-[min(230px,100%)] max-sm:self-center',
  'max-sm:scale-100',
].join(' ');

const EYEBROW_CLASS = [
  'inline-flex items-center gap-[7px] text-[10px] font-[800] uppercase tracking-[0.12em]',
  'text-[var(--overview-color)]',
].join(' ');

const TITLE_CLASS = [
  'mt-3 mb-2 text-[clamp(27px,3.6vw,38px)] leading-[1.1] font-[800] tracking-[-0.02em]',
  'text-foreground [font-family:var(--font-head)]',
].join(' ');

const META_CLASS = [
  'mt-[18px] flex flex-wrap gap-4 text-[10px] font-bold text-muted-foreground',
  '[&>span]:inline-flex [&>span]:items-center [&>span]:gap-1.5',
  '[&_svg]:text-[var(--overview-color)]',
].join(' ');

export interface CourseOverviewProps {
  course: Course;
  backTo?: string;
  backLabelKey?: string;
}

export default function CourseOverview({ course, backTo = '/', backLabelKey = 'catalog:back' }: CourseOverviewProps) {
  const t = useT();
  const Icon = course.icon;

  return (
    <div className={`mx-auto w-[min(100%,1480px)] min-h-full p-[clamp(20px,3vw,40px)] max-[640px]:px-4 animate-in pt-[23px] pb-16 max-sm:pt-[19px] ${OVERVIEW_TONES[course.color as keyof typeof OVERVIEW_TONES] ?? ''}`}>
      <Link
        className="mb-[18px] inline-flex items-center gap-[7px] text-[11px] font-[750] text-muted-foreground hover:text-link"
        to={backTo}
      >
        <ArrowLeft size={15} className="rtl-flip" /> {t(backLabelKey)}
      </Link>
      <section className={HERO_CLASS}>
        <div className="relative z-[2] max-w-[680px]">
          <span className={EYEBROW_CLASS}>
            <BookOpen size={14} /> {t(`catalog:course.${course.id}.eyebrow`)} · FCAI-CU
          </span>
          <h1 className={TITLE_CLASS}>{t(`catalog:course.${course.id}.title`)}</h1>
          <p className="m-0 max-w-[590px] text-xs leading-[1.7] text-muted-foreground">
            {t(`catalog:course.${course.id}.description`)}
          </p>
          <div className={META_CLASS}>
            <span>
              <Icon size={16} /> {t('catalog:overview.metaTopics', { count: course.lessonCount })}
            </span>
            <span><Sparkles size={15} /> {t('catalog:overview.interactiveLessons')}</span>
          </div>
        </div>
        <div className={ART_CLASS} aria-hidden="true">
          <CourseHeroVisual art={course.heroArt} />
        </div>
      </section>

      <div className={`${SECTION_HEADING_CLASS} mt-[31px] max-sm:mt-[25px]`}>
        <div>
          <span className={SECTION_EYEBROW_CLASS}>{t('catalog:overview.contentEyebrow')}</span>
          <h2 className={SECTION_TITLE_COMPACT_CLASS}>{t('catalog:overview.contentTitle')}</h2>
        </div>
        <p className={SECTION_SUBTITLE_CLASS}>{t('catalog:overview.contentSubtitle')}</p>
      </div>

      <div className={TOPIC_GRID_CLASS}>
        {course.topics.map((topic, index) => (
          <TopicCard
            key={topic.id}
            topic={{ ...topic, route: topicRoute(course.id, topic.id) }}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}
