// @ts-check

import { useEffect } from 'react';
import { applyTheme, useLayoutStore } from './layoutStore';

/** Active theme plus the toggle; keeps <html data-theme> in sync. */
export function useTheme() {
  const theme = useLayoutStore((state) => state.theme);
  const toggleTheme = useLayoutStore((state) => state.toggleTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  return { theme, toggleTheme };
}

export default useTheme;
