import {
  ArrowRight,
  Brain,
  ExternalLink,
  GitCompareArrows,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router';
import CourseCard from './CourseCard';
import HomeHeroAnimation from './HomeHeroAnimation';
import { COURSES } from '../../data/courses';
import { courseRoute, toolRoute } from '../../app/routes';
import { useT } from '../../hooks/useT';
import { YOUTUBE_CHANNEL_URL } from '../../../content/videos';
import {
  SECTION_EYEBROW_CLASS,
  SECTION_HEADING_CLASS,
  SECTION_SUBTITLE_CLASS,
  SECTION_TITLE_CLASS,
  TOOL_TONES,
} from './homeStyles';

const TOOLS = [
  { id: 'practice', icon: Brain, color: 'violet' },
  { id: 'compare', icon: GitCompareArrows, color: 'green' },
];

/** One rising element inside the hero copy; delays are applied per child. */
const HERO_RISE_CLASS = 'animate-[heroRise_0.6s_cubic-bezier(0.22,0.7,0.3,1)_backwards] motion-reduce:animate-none';

const HERO_CLASS = [
  'group relative grid min-h-[500px] items-center overflow-hidden rounded-[28px]',
  'grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-[clamp(24px,4vw,52px)]',
  'border border-[color-mix(in_srgb,var(--accent)_18%,var(--border))] p-[clamp(30px,4.2vw,58px)] shadow-panel',
  'bg-[radial-gradient(ellipse_at_82%_18%,color-mix(in_srgb,var(--accent)_11%,transparent),transparent_39%),linear-gradient(118deg,var(--surface)_8%,color-mix(in_srgb,var(--accent)_5%,var(--surface))_100%)]',
  'before:pointer-events-none before:absolute before:inset-y-0 before:right-0 before:left-[45%]',
  'before:opacity-[0.24] before:content-[""]',
  'before:bg-[radial-gradient(color-mix(in_srgb,var(--accent)_19%,transparent)_0.8px,transparent_0.8px)]',
  'before:[background-position:center] before:[background-size:23px_23px]',
  'before:[mask-image:linear-gradient(90deg,transparent,#000_34%,#000)]',
  'max-[900px]:gap-6 max-[900px]:p-[34px]',
  'max-[820px]:grid-cols-1 max-[820px]:px-[30px] max-[820px]:pt-[34px] max-[820px]:pb-7',
  'max-[640px]:px-[18px] max-[420px]:px-[15px]',
  'max-sm:min-h-0 max-sm:rounded-[19px] max-sm:pt-[25px] max-sm:pb-5',
].join(' ');

const KICKER_CLASS = [
  'inline-flex items-center gap-[7px] text-link',
  'text-[10px] font-[800] uppercase tracking-[0.12em]',
].join(' ');

const HERO_TITLE_CLASS = [
  'mx-0 mt-[19px] mb-[14px] text-foreground',
  'text-[clamp(38px,5vw,64px)] leading-[1.02] font-[850] tracking-[-0.02em]',
  '[font-family:var(--font-head)]',
  'max-sm:text-[clamp(37px,10vw,48px)]',
].join(' ');

const HERO_SUBTITLE_CLASS = [
  'm-0 max-w-[485px] text-sm leading-[1.8] text-muted-foreground max-sm:text-xs',
].join(' ');

const PRIMARY_LINK_CLASS = [
  'mt-6 inline-flex min-h-[46px] items-center gap-[11px] rounded-xl bg-primary px-[18px]',
  'text-xs font-[800] text-primary-foreground',
  'transition-[transform,background-color,box-shadow] duration-[180ms]',
  'hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-soft',
].join(' ');

const PROOF_CLASS = [
  'mt-[21px] flex flex-wrap gap-x-[18px] gap-y-[18px] text-[10px] font-bold text-muted-foreground',
  'max-sm:gap-x-[15px] max-sm:gap-y-[9px] max-sm:text-[9px]',
].join(' ');

const TOOL_CARD_CLASS = [
  'flex min-h-[89px] items-center gap-[13px] rounded-md border border-border bg-surface px-[17px] py-[15px]',
  'transition-[transform,border-color,box-shadow] duration-200',
  'hover:-translate-y-px hover:border-[color-mix(in_srgb,var(--tool-color)_32%,var(--border))]',
  'hover:shadow-soft',
  'max-sm:flex-wrap max-sm:items-start',
].join(' ');

const TOOL_ICON_CLASS = [
  'grid size-[43px] shrink-0 place-items-center rounded-[13px]',
  'bg-[var(--tool-tint)] text-[var(--tool-color)]',
].join(' ');

const TOOL_COPY_CLASS = 'flex min-w-0 flex-1 flex-col gap-[5px]';

const TOOL_ACTION_CLASS = [
  'inline-flex shrink-0 items-center gap-[5px] text-[9px] font-[800] text-[var(--tool-color)]',
  'max-sm:ml-14 max-sm:w-[calc(100%-56px)]',
].join(' ');

const FOOTER_CLASS = [
  'mt-[30px] flex items-center gap-2.5 border-t border-border py-[17px]',
  'text-[9px] text-muted-foreground',
  'max-sm:flex-wrap max-sm:gap-x-2.5 max-sm:gap-y-[5px] max-sm:leading-[1.6]',
].join(' ');

interface LearningToolCardProps {
  tool: { id: string; color: string; icon: import('react').ComponentType<{ size?: number }> };
}

function LearningToolCard({ tool }: LearningToolCardProps) {
  const t = useT();
  const Icon = tool.icon;

  return (
    <Link to={toolRoute(tool.id)} className={`${TOOL_CARD_CLASS} ${TOOL_TONES[tool.color as keyof typeof TOOL_TONES] ?? ''}`}>
      <span className={TOOL_ICON_CLASS}><Icon size={21} /></span>
      <span className={TOOL_COPY_CLASS}>
        <strong className="text-xs text-foreground">{t(`catalog:tool.${tool.id}.title`)}</strong>
        <span className="text-[10px] leading-[1.55] text-muted-foreground">
          {t(`catalog:tool.${tool.id}.description`)}
        </span>
      </span>
      <span className={TOOL_ACTION_CLASS}>
        {t(`catalog:tool.${tool.id}.action`)} <ArrowRight size={14} className="rtl-flip" />
      </span>
    </Link>
  );
}

export default function Home() {
  const t = useT();

  return (
    <div className="mx-auto w-[min(100%,1480px)] min-h-full p-[clamp(20px,3vw,40px)] max-[640px]:px-4 animate-in pt-[30px] pb-16 max-sm:pt-[17px]">
      <section className={HERO_CLASS}>
        <div className="relative z-[2] max-w-[620px] max-[820px]:max-w-none">
          <span className={`${KICKER_CLASS} ${HERO_RISE_CLASS}`}>
            <Sparkles size={14} /> {t('home:hero.kicker')}
          </span>
          <h1 className={`${HERO_TITLE_CLASS} ${HERO_RISE_CLASS} [animation-delay:0.05s]`}>
            {t('home:hero.titleLine1')}<br />
            <span className="text-link">{t('home:hero.titleLine2')}</span>
          </h1>
          <p className={`${HERO_SUBTITLE_CLASS} ${HERO_RISE_CLASS} [animation-delay:0.11s]`}>
            {t('home:hero.subtitle')}
          </p>
          <Link
            className={`${PRIMARY_LINK_CLASS} ${HERO_RISE_CLASS} [animation-delay:0.17s]`}
            to={courseRoute('data-structure')}
          >
            {t('home:hero.cta')} <ArrowRight size={17} className="rtl-flip" />
          </Link>
          <div className={`${PROOF_CLASS} ${HERO_RISE_CLASS} [animation-delay:0.23s]`}>
            <span className="inline-flex items-center gap-[7px]">
              <i className="size-1.5 rounded-full bg-accent-4" /> {t('home:hero.proof1')}
            </span>
            <span className="inline-flex items-center gap-[7px]">
              <i className="size-1.5 rounded-full bg-accent-4" /> {t('home:hero.proof2')}
            </span>
          </div>
        </div>

        <HomeHeroAnimation />
      </section>

      <section className="mt-[35px] max-sm:mt-[27px]" aria-labelledby="home-courses-title">
        <div className={SECTION_HEADING_CLASS}>
          <div>
            <span className={SECTION_EYEBROW_CLASS}>{t('home:courses.eyebrow')}</span>
            <h2 id="home-courses-title" className={SECTION_TITLE_CLASS}>{t('home:courses.title')}</h2>
          </div>
          <p className={SECTION_SUBTITLE_CLASS}>{t('home:courses.subtitle')}</p>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(290px,1fr))] gap-[17px] max-[900px]:grid-cols-2 max-sm:grid-cols-1">
          {COURSES.map((course) => (
            <CourseCard key={course.id} course={course} to={courseRoute(course.id)} />
          ))}
        </div>
      </section>

      <section className="mt-[30px] max-sm:mt-[27px]" aria-labelledby="home-tools-title">
        <div className={`${SECTION_HEADING_CLASS} mb-[13px]`}>
          <div>
            <span className={SECTION_EYEBROW_CLASS}>{t('home:tools.eyebrow')}</span>
            <h2 id="home-tools-title" className={SECTION_TITLE_CLASS}>{t('home:tools.title')}</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3.5 max-sm:grid-cols-1">
          {TOOLS.map((tool) => <LearningToolCard key={tool.id} tool={tool} />)}
        </div>
      </section>

      <footer className={FOOTER_CLASS}>
        <span className="font-[900] tracking-[0.1em] text-link">FCAI-CU</span>
        <span>{t('home:footer.faculty')}</span>
        <Link className="text-link" to="/about">{t('home:footer.about')}</Link>
        <a
          className="inline-flex items-center gap-1 text-link hover:underline focus-visible:[outline:2px_solid_var(--accent)] focus-visible:[outline-offset:2px]"
          href={YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('videos:channelLink')} <ExternalLink size={12} aria-hidden="true" />
        </a>
      </footer>
    </div>
  );
}
