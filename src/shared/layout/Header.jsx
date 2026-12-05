import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { Moon, Sun } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { SidebarTrigger } from '../../components/ui/sidebar';
import { useT } from '../../hooks/useT';
import { matchRoute, resolveRouteTitleKey } from '../../app/routes.js';
import LanguageSwitcher from './LanguageSwitcher';

/** Localized page title from the route table; falls back to the 404 title. */
function resolveTitle(pathname, t) {
  const { route, params } = matchRoute(pathname);
  const key = resolveRouteTitleKey(route, params);
  return t(key ?? 'notFound.title');
}

export default function Header({ theme, onToggleTheme }) {
  const location = useLocation();
  const t = useT();
  const title = resolveTitle(location.pathname, t);

  // Keep the browser tab aligned with the localized header title.
  useEffect(() => {
    document.title = `${title} · FCAI-Visualizer`;
  }, [title]);

  return (
    <header className="app-header">
      <SidebarTrigger
        className="icon-button mobile-menu-button"
        title={t('header.toggleNav')}
        aria-label={t('header.toggleNav')}
      />

      <div className="header-title-group">
        <p className="header-eyebrow">{t('header.eyebrow')}</p>
        <div className="header-title">{title}</div>
      </div>

      <LanguageSwitcher />

      <Button
        type="button"
        variant="outline"
        className="theme-toggle"
        onClick={onToggleTheme}
        aria-label={t('header.switchTheme', {
          mode: t(theme === 'dark' ? 'theme.light' : 'theme.dark'),
        })}
      >
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        <span>{t('theme.modeLabel', { name: t(theme === 'dark' ? 'theme.light' : 'theme.dark') })}</span>
      </Button>
      <Button asChild size="lg" className="header-help-link">
        <Link to="/practice">{t('header.startLearning')}</Link>
      </Button>
    </header>
  );
}
