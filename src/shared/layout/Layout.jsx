import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useLocale } from '../../hooks/useLocale';
import { useT } from '../../hooks/useT';
import { useTheme } from './useTheme';
import { useSidebarMediaQuery } from './useSidebarMediaQuery';
import { useLayoutStore } from './layoutStore';

export default function Layout() {
  const { locale } = useLocale();
  const t = useT();
  const { theme, toggleTheme } = useTheme();
  const sidebarCollapsed = useLayoutStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useLayoutStore((state) => state.toggleSidebar);

  useSidebarMediaQuery();

  return (
    <div className="app-layout">
      {!sidebarCollapsed && (
        <div
          className="sidebar-overlay visible"
          role="button"
          tabIndex={0}
          aria-label={t('nav.closeOverlay')}
          onClick={toggleSidebar}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') toggleSidebar();
          }}
        />
      )}
      <Sidebar collapsed={sidebarCollapsed} onToggle={toggleSidebar} />
      <div className="app-main">
        <Header
          onToggleSidebar={toggleSidebar}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
        {/* key={locale} remounts route content on language switch so any
            imperative visualizers and page state reinitialize in-context. */}
        <main className="app-content" key={locale}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
