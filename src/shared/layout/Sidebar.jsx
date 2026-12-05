import { Link, NavLink } from 'react-router-dom';
import { BookOpen, ChevronLeft, ChevronRight, Sparkles, Trophy } from 'lucide-react';
import { useT } from '../../hooks/useT';
import { COURSES } from '../../data/courses';
import { courseHomeRoute, navRoutes } from '../../app/routes.js';
import Logo from './Logo';

const NAV = navRoutes();
const WORKSPACE_LINKS = NAV.filter((route) => route.nav.group === 'workspace');
const TOOL_LINKS = NAV.filter((route) => route.nav.group === 'tools');

const COURSE_SECTIONS = COURSES.map((course) => ({
  course,
  heading: courseHomeRoute(course.id),
  topics: NAV.filter((route) => route.nav.course === course.id && !route.nav.heading),
}));

function SidebarLink({ to, label, icon: Icon, onNavigate, end = false }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      title={label}
      aria-label={label}
      className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
    >
      <Icon size={17} aria-hidden="true" />
      <span>{label}</span>
    </NavLink>
  );
}

export default function Sidebar({ collapsed, onToggle }) {
  const t = useT();
  const handleNavigate = () => {
    if (window.matchMedia('(max-width: 1199px)').matches) onToggle();
  };

  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}`} aria-label={t('nav.mainNavigation')}>
      <Link
        to="/"
        className="sidebar-brand"
        onClick={handleNavigate}
        title={t('nav.home')}
        aria-label={t('nav.homeLink')}
      >
        <Logo className="sidebar-brand-logo" />
        <span className="sidebar-brand-copy">
          <strong>FCAI-CU</strong>
          <small>{t('nav.brandTagline')}</small>
        </span>
      </Link>
      <button
        type="button"
        className="sidebar-toggle"
        onClick={onToggle}
        title={collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
        aria-label={collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
        aria-expanded={!collapsed}
      >
        {collapsed ? <ChevronRight size={17} className="rtl-flip" /> : <ChevronLeft size={17} className="rtl-flip" />}
      </button>

      <nav className="sidebar-nav">
        <p className="sidebar-section-title">{t('nav.workspace')}</p>
        {WORKSPACE_LINKS.map((route) => (
          <SidebarLink
            key={route.id}
            to={route.path}
            label={t(route.nav.labelKey)}
            icon={route.nav.icon}
            onNavigate={handleNavigate}
            end={route.path === '/'}
          />
        ))}

        <p className="sidebar-section-title">{t('nav.courses')}</p>
        {COURSE_SECTIONS.map(({ course, heading, topics }) => {
          if (!heading) return null;
          const HeadingIcon = heading.nav.icon;
          return (
            <section className="sidebar-course" key={course.id}>
              <Link
                to={heading.path}
                className="sidebar-course-heading"
                onClick={handleNavigate}
                title={t(heading.nav.labelKey)}
                aria-label={t(heading.nav.labelKey)}
              >
                <HeadingIcon size={17} aria-hidden="true" />
                <span>{t(heading.nav.labelKey)}</span>
              </Link>
              <div className="sidebar-course-topics">
                {topics.map((route) => (
                  <SidebarLink
                    key={route.id}
                    to={route.path}
                    icon={route.nav.icon}
                    label={t(route.nav.labelKey)}
                    onNavigate={handleNavigate}
                  />
                ))}
              </div>
            </section>
          );
        })}

        <p className="sidebar-section-title">{t('nav.learningTools')}</p>
        {TOOL_LINKS.map((route) => (
          <SidebarLink
            key={route.id}
            to={route.path}
            icon={route.nav.icon}
            label={t(route.nav.labelKey)}
            onNavigate={handleNavigate}
          />
        ))}

        <div className="sidebar-support-card">
          <div className="sidebar-support-icon"><Sparkles size={16} /></div>
          <strong>{t('sidebar.supportTitle')}</strong>
          <span>{t('sidebar.supportBody')}</span>
          <Link to="/practice" onClick={handleNavigate}>
            {t('sidebar.supportLink')} <Trophy size={14} />
          </Link>
        </div>
      </nav>

      <div className="sidebar-footer">
        <span className="sidebar-footer-mark"><BookOpen size={15} /></span>
        <span>{t('sidebar.faculty')}<br /><b>{t('sidebar.university')}</b></span>
        <span className="sidebar-footer-cu">CU</span>
      </div>
    </aside>
  );
}
