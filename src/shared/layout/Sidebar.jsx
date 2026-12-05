import { Link, NavLink } from 'react-router';
import { BookOpen, Sparkles, Trophy } from 'lucide-react';
import {
  Sidebar as SidebarPrimitive,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from '../../components/ui/sidebar';
import { useT } from '../../hooks/useT';
import { useLocale } from '../../hooks/useLocale';
import { COURSES } from '../../data/courses';
import { courseHomeRoute, navRoutes } from '../../app/routes.js';
import { SIDEBAR_MEDIA_QUERY } from './layoutStore';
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
    <SidebarMenuItem>
      <SidebarMenuButton asChild className="sidebar-link">
        <NavLink to={to} end={end} onClick={onNavigate} title={label} aria-label={label}>
          <Icon size={17} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export default function Sidebar() {
  const { isMobile, setOpen, setOpenMobile, state } = useSidebar();
  const { isRTL } = useLocale();
  const t = useT();
  const handleNavigate = () => {
    if (isMobile) {
      setOpenMobile(false);
    } else if (window.matchMedia(SIDEBAR_MEDIA_QUERY).matches) {
      setOpen(false);
    }
  };

  return (
    <SidebarPrimitive
      side={isRTL ? 'right' : 'left'}
      dir={isRTL ? 'rtl' : 'ltr'}
      collapsible="icon"
      className="app-sidebar"
    >
      <SidebarHeader className="sidebar-header">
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
        <SidebarTrigger
          className="sidebar-collapse-trigger"
          title={state === 'collapsed' ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
          aria-label={state === 'collapsed' ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
        />
      </SidebarHeader>

      <SidebarContent className="sidebar-content">
        <nav className="sidebar-nav" aria-label={t('nav.mainNavigation')}>
          <SidebarGroup>
            <SidebarGroupLabel className="sidebar-section-title">{t('nav.workspace')}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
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
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel className="sidebar-section-title">{t('nav.courses')}</SidebarGroupLabel>
            <SidebarGroupContent>
              {COURSE_SECTIONS.map(({ course, heading, topics }) => {
                if (!heading) return null;
                const HeadingIcon = heading.nav.icon;
                return (
                  <div className="sidebar-course" key={course.id}>
                    <SidebarMenu>
                      <SidebarMenuItem>
                        <SidebarMenuButton
                          asChild
                          className="sidebar-course-heading"
                        >
                          <Link
                            to={heading.path}
                            onClick={handleNavigate}
                            title={t(heading.nav.labelKey)}
                            aria-label={t(heading.nav.labelKey)}
                          >
                            <HeadingIcon size={17} aria-hidden="true" />
                            <span>{t(heading.nav.labelKey)}</span>
                          </Link>
                        </SidebarMenuButton>
                        {topics.length > 0 && (
                          <SidebarMenu className="sidebar-course-topics">
                            {topics.map((route) => (
                              <SidebarLink
                                key={route.id}
                                to={route.path}
                                icon={route.nav.icon}
                                label={t(route.nav.labelKey)}
                                onNavigate={handleNavigate}
                              />
                            ))}
                          </SidebarMenu>
                        )}
                      </SidebarMenuItem>
                    </SidebarMenu>
                  </div>
                );
              })}
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel className="sidebar-section-title">{t('nav.learningTools')}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {TOOL_LINKS.map((route) => (
                  <SidebarLink
                    key={route.id}
                    to={route.path}
                    icon={route.nav.icon}
                    label={t(route.nav.labelKey)}
                    onNavigate={handleNavigate}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <div className="sidebar-support-card">
            <div className="sidebar-support-icon"><Sparkles size={16} /></div>
            <strong>{t('sidebar.supportTitle')}</strong>
            <span>{t('sidebar.supportBody')}</span>
            <Link to="/practice" onClick={handleNavigate}>
              {t('sidebar.supportLink')} <Trophy size={14} />
            </Link>
          </div>
        </nav>
      </SidebarContent>

      <SidebarFooter className="sidebar-footer">
        <span className="sidebar-footer-mark"><BookOpen size={15} /></span>
        <span>{t('sidebar.faculty')}<br /><b>{t('sidebar.university')}</b></span>
        <span className="sidebar-footer-cu">CU</span>
      </SidebarFooter>
    </SidebarPrimitive>
  );
}
