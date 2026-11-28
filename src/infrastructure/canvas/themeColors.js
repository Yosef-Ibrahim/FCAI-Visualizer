export function getThemeColor(name, lightColor, darkFallback) {
  const root = document.documentElement;
  const theme = root.getAttribute('data-theme');

  if (theme !== 'light' && theme !== 'dark') return darkFallback;

  const token = getComputedStyle(root).getPropertyValue(name).trim();
  return token || (theme === 'light' ? lightColor : darkFallback);
}
