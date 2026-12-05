import { Outlet } from 'react-router';
import { DirectionProvider } from '../../components/ui/direction';
import { SidebarProvider, useSidebar } from '../../components/ui/sidebar';
import Sidebar from './Sidebar';
import Header from './Header';
import { useLocale } from '../../hooks/useLocale';
import { useT } from '../../hooks/useT';
import { useTheme } from './useTheme';
import { useSidebarMediaQuery } from './useSidebarMediaQuery';
import { useLayoutStore } from './layoutStore';

function LayoutFrame({ locale, isRTL, theme, toggleTheme, sidebarCollapsed }) {
  const { isMobile, setOpen } = useSidebar();
  const t = useT();

  return (
    <div className="app-layout" dir={isRTL ? 'rtl' : 'ltr'}>
      <Sidebar />
      {!isMobile && !sidebarCollapsed && (
        <button
          type="button"
          className="sidebar-overlay visible"
          aria-label={t('nav.closeOverlay')}
          onClick={() => setOpen(false)}
        />
      )}
      <div className="app-main">
        <Header theme={theme} onToggleTheme={toggleTheme} />
        {/* key={locale} remounts route content on language switch so any
            imperative visualizers and page state reinitialize in-context. */}
        <main className="app-content" key={locale}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function Layout() {
  const { locale, isRTL } = useLocale();
  const { theme, toggleTheme } = useTheme();
  const sidebarCollapsed = useLayoutStore((state) => state.sidebarCollapsed);
  const setSidebarCollapsed = useLayoutStore((state) => state.setSidebarCollapsed);

  useSidebarMediaQuery();

  return (
    <DirectionProvider direction={isRTL ? 'rtl' : 'ltr'}>
      <SidebarProvider
        className="app-sidebar-provider"
        open={!sidebarCollapsed}
        onOpenChange={(open) => setSidebarCollapsed(!open)}
      >
        <LayoutFrame
          locale={locale}
          isRTL={isRTL}
          theme={theme}
          toggleTheme={toggleTheme}
          sidebarCollapsed={sidebarCollapsed}
        />
      </SidebarProvider>
    </DirectionProvider>
  );
}
