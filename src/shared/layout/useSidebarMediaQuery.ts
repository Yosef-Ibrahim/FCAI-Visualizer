// @ts-check

import { useEffect } from 'react';
import { SIDEBAR_MEDIA_QUERY, useLayoutStore } from './layoutStore';

/**
 * Keep the sidebar collapsed state in sync with the phone/tablet breakpoint.
 * The initial value is seeded by the store at module load.
 */
export function useSidebarMediaQuery() {
  const setSidebarCollapsed = useLayoutStore((state) => state.setSidebarCollapsed);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia(SIDEBAR_MEDIA_QUERY);
    const handleChange = (event: MediaQueryListEvent) => setSidebarCollapsed(event.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [setSidebarCollapsed]);
}

export default useSidebarMediaQuery;
