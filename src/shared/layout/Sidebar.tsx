import { Link, NavLink } from 'react-router';
import { BookOpen, Sparkles, Trophy, Video } from 'lucide-react';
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
import { courseHomeRoute, navRoutes } from '../../app/routes';
import { SIDEBAR_MEDIA_QUERY } from './layoutStore';
import Logo from './Logo';
import { YOUTUBE_CHANNEL_URL } from '../../../content/videos';

const NAV = navRoutes();
const WORKSPACE_LINKS = NAV.filter((route) => route.nav.group === 'workspace');
const TOOL_LINKS = NAV.filter((route) => route.nav.group === 'tools');

const COURSE_SECTIONS = COURSES.map((course) => ({
  course,
  heading: courseHomeRoute(course.id),
  topics: NAV.filter((route) => route.nav.course === course.id && !route.nav.heading),
}));

// A row in the nav rail. The icon ink and the active treatment are shared by
// links and course headings, so both read the same in either theme.
const ROW_CLASS = [
  'flex items-center gap-2.5 rounded-[10px] px-[11px] text-xs font-semibold text-text-muted',
  'transition-[color,background-color] duration-[.16s] hover:bg-surface-2 hover:text-foreground',
  '[&_svg]:shrink-0 [&_svg]:text-[color-mix(in_srgb,var(--text-muted)_78%,var(--text))] [&:hover_svg]:text-accent',
  '[&[data-active=true]]:bg-[color-mix(in_srgb,var(--accent)_10%,var(--surface))]',
  '[&[data-active=true]]:font-extrabold [&[data-active=true]]:text-accent',
  '[&[data-active=true]_svg]:text-accent',
  'dark:[&[data-active=true]]:border-s-2 dark:[&[data-active=true]]:border-accent',
  'dark:[&[data-active=true]]:bg-[linear-gradient(90deg,var(--accent-glow),transparent_82%)]',
  'dark:[&[data-active=true]]:text-link',
  'dark:[&[data-active=true]]:shadow-[inset_0_0_18px_color-mix(in_srgb,var(--accent)_5%,transparent)]',
  // Collapsed to the icon rail: centre the glyph and drop the label.
  'group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0',
  'group-data-[collapsible=icon]:px-0',
].join(' ');

// Line height follows the active font's metrics so Arabic descenders never get
// cut; long labels truncate with an ellipsis, and the row carries a title.
const ROW_LABEL_CLASS = 'min-w-0 leading-[normal] group-data-[collapsible=icon]:hidden';

// Board (course) rows sit above their topic list and keep a taller hit area.
const HEADING_CLASS = `${ROW_CLASS} min-h-10`;

// Topic rows are indented behind a hairline rule and run one step smaller.
const TOPIC_ROW_CLASS = 'min-h-[33px] ps-[9px] text-[11px] [&_svg]:size-[13px]';

const SECTION_TITLE_CLASS = [
  'mx-2.5 mt-4 mb-[7px] text-[9px] font-[850] uppercase tracking-[.13em]',
  'text-[color-mix(in_srgb,var(--text-muted)_82%,var(--text))] first:mt-[5px]',
].join(' ');

interface SidebarLinkProps {
  to: string;
  label: string;
  icon: import('react').ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  onNavigate: () => void;
  end?: boolean;
  topic?: boolean;
}

function SidebarLink({ to, label, icon: Icon, onNavigate, end = false, topic = false }: SidebarLinkProps) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild className={topic ? `${ROW_CLASS} ${TOPIC_ROW_CLASS}` : `${ROW_CLASS} min-h-[39px]`}>
        <NavLink to={to} end={end} onClick={onNavigate} title={label} aria-label={label}>
          <Icon size={17} aria-hidden="true" />
          <span className={ROW_LABEL_CLASS}>{label}</span>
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
      className="z-[100] border-e border-border bg-surface max-[1199px]:shadow-[12px_0_38px_rgba(17,39,60,.16)] dark:bg-sidebar"
    >
      <SidebarHeader className="relative gap-0 p-0">
        <Link
          to="/"
          className={[
            'flex w-full min-h-[84px] items-center gap-[11px] py-[13px] ps-[18px] pe-[54px]',
            'border-b border-border text-inherit no-underline',
            'group-data-[collapsible=icon]:min-h-[110px] group-data-[collapsible=icon]:justify-center',
            'group-data-[collapsible=icon]:px-1 group-data-[collapsible=icon]:pt-[52px] group-data-[collapsible=icon]:pb-2.5',
            'max-[640px]:min-h-[70px]',
          ].join(' ')}
          onClick={handleNavigate}
          title={t('nav.home')}
          aria-label={t('nav.homeLink')}
        >
          <Logo className="size-[46px] shrink-0 transition-[width,height] duration-[280ms] group-data-[collapsible=icon]:size-[38px]" />
          <span className="flex min-w-0 flex-col gap-[3px] group-data-[collapsible=icon]:hidden">
            <strong className="font-display text-[18px] font-extrabold leading-none tracking-[-.03em] text-foreground">FCAI-CU</strong>
            <small className="text-[10px] font-[650] text-text-muted">{t('nav.brandTagline')}</small>
          </span>
        </Link>
        <SidebarTrigger
          className={[
            'absolute top-6 end-3 z-[1] size-8 min-h-8 rounded-[9px]',
            'max-[1199px]:hidden',
            'group-data-[collapsible=icon]:top-2.5 group-data-[collapsible=icon]:end-1',
          ].join(' ')}
          title={state === 'collapsed' ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
          aria-label={state === 'collapsed' ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
        />
      </SidebarHeader>

      <SidebarContent className="min-h-0 overflow-hidden p-0">
        <nav
          className="flex min-h-0 flex-1 flex-col overflow-y-auto scrollbar-app px-3 pt-3 pb-[18px] group-data-[collapsible=icon]:px-1.5"
          aria-label={t('nav.mainNavigation')}
        >
          <SidebarGroup className="gap-0 p-0">
            <SidebarGroupLabel className={SECTION_TITLE_CLASS}>{t('nav.workspace')}</SidebarGroupLabel>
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

          <SidebarGroup className="gap-0 p-0">
            <SidebarGroupLabel className={SECTION_TITLE_CLASS}>{t('nav.courses')}</SidebarGroupLabel>
            <SidebarGroupContent>
              {COURSE_SECTIONS.map(({ course, heading, topics }) => {
                if (!heading?.nav) return null;
                const HeadingIcon = heading.nav.icon;
                return (
                  <div className="my-1 mb-2" key={course.id}>
                    <SidebarMenu>
                      <SidebarMenuItem>
                        <SidebarMenuButton asChild className={HEADING_CLASS}>
                          <Link
                            to={heading.path}
                            onClick={handleNavigate}
                            title={t(heading.nav.labelKey)}
                            aria-label={t(heading.nav.labelKey)}
                          >
                            <HeadingIcon size={17} aria-hidden="true" />
                            <span className={ROW_LABEL_CLASS}>{t(heading.nav.labelKey)}</span>
                          </Link>
                        </SidebarMenuButton>
                        {topics.length > 0 && (
                          <SidebarMenu className="mt-px ms-[19px] ps-[9px] border-s border-border group-data-[collapsible=icon]:hidden">
                            {topics.map((route) => (
                              <SidebarLink
                                key={route.id}
                                to={route.path}
                                icon={route.nav.icon}
                                label={t(route.nav.labelKey)}
                                onNavigate={handleNavigate}
                                topic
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

          <SidebarGroup className="gap-0 p-0">
            <SidebarGroupLabel className={SECTION_TITLE_CLASS}>{t('nav.learningTools')}</SidebarGroupLabel>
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

          <div
            className={[
              'mx-[3px] mt-[19px] mb-2.5 flex flex-col items-start gap-[7px] rounded-[14px] p-3.5',
              'border border-border bg-surface-2',
              'dark:border-accent-border dark:bg-[linear-gradient(145deg,color-mix(in_srgb,var(--accent)_6%,transparent),var(--surface)_76%)]',
              'group-data-[collapsible=icon]:mx-0 group-data-[collapsible=icon]:items-center',
              'group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:bg-transparent',
              'group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-2',
            ].join(' ')}
          >
            <div className="grid size-[29px] place-items-center rounded-[9px] bg-[color-mix(in_srgb,var(--accent)_12%,var(--surface))] text-accent dark:bg-[color-mix(in_srgb,var(--accent)_10%,transparent)]">
              <Sparkles size={16} />
            </div>
            <strong className="text-xs group-data-[collapsible=icon]:hidden">{t('sidebar.supportTitle')}</strong>
            <span className="text-[10px] leading-[1.5] text-text-muted group-data-[collapsible=icon]:hidden">
              {t('sidebar.supportBody')}
            </span>
            <Link
              to="/practice"
              onClick={handleNavigate}
              className="mt-0.5 inline-flex items-center gap-1.5 text-[10px] font-extrabold text-link group-data-[collapsible=icon]:hidden"
            >
              {t('sidebar.supportLink')} <Trophy size={14} />
            </Link>
          </div>
        </nav>
      </SidebarContent>

      <SidebarFooter
        className={[
          'flex flex-row min-h-[67px] items-center gap-[9px] border-t border-border px-4 py-3',
          'text-[9px] leading-[1.55] text-text-muted',
          'group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0',
        ].join(' ')}
      >
        <span className="grid size-[30px] shrink-0 place-items-center rounded-[9px] bg-surface-2 text-accent dark:bg-[color-mix(in_srgb,var(--accent)_10%,transparent)]">
          <BookOpen size={15} />
        </span>
        <span className="group-data-[collapsible=icon]:hidden">
          {t('sidebar.faculty')}
          <br />
          <b className="text-[10px] text-foreground">{t('sidebar.university')}</b>
        </span>
        <span className="ms-auto grid size-7 shrink-0 place-items-center rounded-[8px] border border-border text-[9px] font-black tracking-[.05em] text-link group-data-[collapsible=icon]:hidden">
          CU
        </span>
        <a
          href={YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          title={t('videos:channelLink')}
          aria-label={t('videos:channelLink')}
          className="grid size-7 shrink-0 place-items-center rounded-[8px] border border-border text-text-muted transition-colors hover:text-accent focus-visible:[outline:2px_solid_var(--accent)] focus-visible:[outline-offset:2px]"
        >
          <Video size={14} aria-hidden="true" />
        </a>
      </SidebarFooter>
    </SidebarPrimitive>
  );
}
