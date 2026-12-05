// @ts-check

// One number formatter for the whole scheduling feature. The engine uses the
// bare value; the UI uses the display variant that renders an em dash for a
// metric that has no value yet.

/**
 * @param {unknown} value
 * @returns {string}
 */
export function formatMetric(value) {
  if (value === null || value === undefined) return '0';
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  const rounded = Math.round(num * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0$/, '');
}

/**
 * Display variant: em dash until the metric exists, at most two decimals.
 * @param {unknown} value
 * @param {string} [suffix]
 */
export function formatDisplayMetric(value, suffix = '') {
  if (value === null || value === undefined) return '—';
  const num = Number(value);
  if (!Number.isFinite(num)) return '—';
  return `${formatMetric(num)}${suffix}`;
}
