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
import TopicVideosOutlet from '../../features/videos/components/TopicVideosOutlet';

// Overlay that dims the content while the pinned sidebar is open on narrow
// viewports. The sidebar collapses under `1199px`, which is where this shows.
const OVERLAY_CLASS = [
  'hidden max-[1199px]:fixed max-[1199px]:inset-0 max-[1199px]:z-[90] max-[1199px]:block',
  'max-[1199px]:cursor-pointer max-[1199px]:border-0 max-[1199px]:p-0',
  'max-[1199px]:bg-[rgba(17,24,39,.42)] max-[1199px]:backdrop-blur-[2px]',
  'dark:max-[1199px]:bg-[rgba(0,0,0,.68)]',
].join(' ');

// The dotted accent field behind the light theme's content pane. `app-content`
// stays as the scope hook the theme-refinement layer still keys off; that layer
// is retired with the last feature conversion.
const CONTENT_CLASS = [
  'app-content relative min-h-0 flex-1 overflow-auto scrollbar-app max-[640px]:pb-[72px]',
  'theme-light:[background-color:var(--bg)]',
  'theme-light:[background-image:radial-gradient(color-mix(in_srgb,var(--accent)_14%,transparent)_.65px,transparent_.65px)]',
  'theme-light:[background-size:24px_24px]',
].join(' ');

interface LayoutFrameProps {
  locale: string;
  isRTL: boolean;
  theme: string;
  toggleTheme: () => void;
  sidebarCollapsed: boolean;
}

function LayoutFrame({ locale, isRTL, theme, toggleTheme, sidebarCollapsed }: LayoutFrameProps) {
  const { isMobile, setOpen } = useSidebar();
  const t = useT();

  return (
    <div className="flex h-full w-full overflow-hidden" dir={isRTL ? 'rtl' : 'ltr'}>
      <Sidebar />
      {!isMobile && !sidebarCollapsed && (
        <button
          type="button"
          className={OVERLAY_CLASS}
          aria-label={t('nav.closeOverlay')}
          onClick={() => setOpen(false)}
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header theme={theme} onToggleTheme={toggleTheme} />
        {/* key={locale} remounts route content on language switch so any
            imperative visualizers and page state reinitialize in-context. */}
        <main className={CONTENT_CLASS} key={locale}>
          <Outlet />
          <TopicVideosOutlet />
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
        className="h-full"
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
