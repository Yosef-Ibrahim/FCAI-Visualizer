import {
  ArrowRight,
  Brain,
  GitCompareArrows,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import CourseCard from './CourseCard';
import HomeHeroAnimation from './HomeHeroAnimation';
import { COURSES } from '../../data/courses';
import { courseRoute, toolRoute } from '../../app/routes.js';
import { useT } from '../../hooks/useT';

const TOOLS = [
  { id: 'practice', icon: Brain, color: 'violet' },
  { id: 'compare', icon: GitCompareArrows, color: 'green' },
];

function LearningToolCard({ tool }) {
  const t = useT();
  const Icon = tool.icon;

  return (
    <Link to={toolRoute(tool.id)} className={`learning-tool-card learning-tool-card--${tool.color}`}>
      <span className="learning-tool-icon"><Icon size={21} /></span>
      <span className="learning-tool-copy">
        <strong>{t(`catalog:tool.${tool.id}.title`)}</strong>
        <span>{t(`catalog:tool.${tool.id}.description`)}</span>
      </span>
      <span className="learning-tool-action">
        {t(`catalog:tool.${tool.id}.action`)} <ArrowRight size={14} className="rtl-flip" />
      </span>
    </Link>
  );
}

export default function Home() {
  const t = useT();

  return (
    <div className="home-page page animate-in">
      <section className="home-hero">
        <div className="home-hero-copy">
          <span className="home-kicker"><Sparkles size={14} /> {t('home:hero.kicker')}</span>
          <h1>{t('home:hero.titleLine1')}<br /><span>{t('home:hero.titleLine2')}</span></h1>
          <p>{t('home:hero.subtitle')}</p>
          <Link className="home-primary-link" to={courseRoute('data-structure')}>
            {t('home:hero.cta')} <ArrowRight size={17} className="rtl-flip" />
          </Link>
          <div className="home-proof-points">
            <span><i /> {t('home:hero.proof1')}</span>
            <span><i /> {t('home:hero.proof2')}</span>
          </div>
        </div>

        <HomeHeroAnimation />
      </section>

      <section className="home-courses" aria-labelledby="home-courses-title">
        <div className="home-section-heading">
          <div>
            <span className="section-eyebrow">{t('home:courses.eyebrow')}</span>
            <h2 id="home-courses-title">{t('home:courses.title')}</h2>
          </div>
          <p>{t('home:courses.subtitle')}</p>
        </div>
        <div className="course-card-grid">
          {COURSES.map((course) => (
            <CourseCard key={course.id} course={course} to={courseRoute(course.id)} />
          ))}
        </div>
      </section>

      <section className="home-tools" aria-labelledby="home-tools-title">
        <div className="home-section-heading home-section-heading--compact">
          <div>
            <span className="section-eyebrow">{t('home:tools.eyebrow')}</span>
            <h2 id="home-tools-title">{t('home:tools.title')}</h2>
          </div>
        </div>
        <div className="learning-tools-grid">
          {TOOLS.map((tool) => <LearningToolCard key={tool.id} tool={tool} />)}
        </div>
      </section>

      <footer className="home-footer">
        <span>FCAI-CU</span>
        <span>{t('home:footer.faculty')}</span>
        <Link className="home-footer-link" to="/about">{t('home:footer.about')}</Link>
      </footer>
    </div>
  );
}
