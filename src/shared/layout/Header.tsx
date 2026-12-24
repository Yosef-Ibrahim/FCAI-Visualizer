import { useMemo } from 'react';
import { Link, useLocation } from 'react-router';
import { Moon, Sun } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { SidebarTrigger } from '../../components/ui/sidebar';
import { useT } from '../../hooks/useT';
import { matchRoute, resolveRouteTitleKey } from '../../app/routes';
import LanguageSwitcher from './LanguageSwitcher';
import { allVideosNewestFirst, videosForTopic } from '../../../content/videos';
import { useVideoMetadata } from '../../features/videos/hooks/useVideoMetadata';

// Shared skin for the header's two icon-ish controls: a quiet outlined pill
// that leans accent on hover, with one tint pair per theme.
const CONTROL_CLASS = [
  'min-h-[42px] rounded-[12px] border border-border bg-surface text-text-muted',
  'transition-[border-color,background-color,color,box-shadow]',
  'hover:border-[color-mix(in_srgb,var(--accent)_40%,var(--border))] hover:bg-surface-2 hover:text-accent',
  'theme-light:border-input theme-light:bg-secondary',
  'theme-light:hover:border-focus-ring theme-light:hover:bg-secondary-hover theme-light:hover:text-link',
  'theme-light:hover:shadow-[0_0_14px_var(--accent-glow)]',
  'dark:border-input dark:bg-secondary',
  'dark:hover:border-focus-ring dark:hover:bg-secondary-hover dark:hover:text-accent',
  'dark:hover:shadow-[0_0_18px_var(--accent-glow)]',
  'max-[640px]:min-h-10',
].join(' ');

export interface HeaderProps {
  theme: string;
  onToggleTheme: () => void;
}

export default function Header({ theme, onToggleTheme }: HeaderProps) {
  const location = useLocation();
  const t = useT();
  const { route, params } = matchRoute(location.pathname);
  const title = t(resolveRouteTitleKey(route, params) ?? 'notFound.title');
  const navCourse = route.nav?.course;
  const navTopic = route.nav?.topic;
  const isVideosPage = location.pathname === '/videos';
  // Videos for the current route: the topic's own videos, or all videos on
  // /videos. Kept in a memo so the metadata effect does not rerun each render.
  const pageVideos = useMemo(
    () => (isVideosPage ? allVideosNewestFirst() : videosForTopic(navCourse, navTopic)),
    [isVideosPage, navCourse, navTopic],
  );
  useVideoMetadata(title, pageVideos, isVideosPage ? null : (pageVideos[0] ?? null));

  return (
    <header className="z-20 flex min-h-[var(--header-h)] items-center gap-4 border-b border-border bg-[color-mix(in_srgb,var(--surface)_92%,transparent)] px-[30px] backdrop-blur-[10px] backdrop-saturate-120 max-[640px]:gap-2.5 max-[640px]:px-3.5 max-[1199px]:px-[22px] dark:bg-[color-mix(in_srgb,var(--surface)_94%,transparent)]">
      <SidebarTrigger
        className={`${CONTROL_CLASS} hidden size-[42px] shrink-0 place-items-center max-[1199px]:grid`}
        title={t('header.toggleNav')}
        aria-label={t('header.toggleNav')}
      />

      <div className="min-w-0 flex-1">
        <p className="mb-[3px] truncate text-[9px] font-extrabold uppercase leading-[normal] tracking-[.14em] text-text-muted">
          {t('header.eyebrow')}
        </p>
        <div className="truncate font-display text-[16px] font-[750] tracking-[-.02em] text-foreground">{title}</div>
      </div>

      <LanguageSwitcher />

      <Button
        type="button"
        variant="outline"
        className={`${CONTROL_CLASS} gap-2 px-[13px] text-xs font-bold has-[>svg]:px-[13px] max-[640px]:px-2.5 max-[640px]:has-[>svg]:px-2.5 max-[640px]:[&>span]:hidden`}
        onClick={onToggleTheme}
        aria-label={t('header.switchTheme', {
          mode: t(theme === 'dark' ? 'theme.light' : 'theme.dark'),
        })}
      >
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        <span>{t('theme.modeLabel', { name: t(theme === 'dark' ? 'theme.light' : 'theme.dark') })}</span>
      </Button>
      <Button
        asChild
        size="lg"
        className="min-h-[42px] rounded-[12px] bg-accent px-4 text-xs font-[750] text-primary-foreground transition-[filter] hover:brightness-105 max-[640px]:hidden"
      >
        <Link to="/practice">{t('header.startLearning')}</Link>
      </Button>
    </header>
  );
}
