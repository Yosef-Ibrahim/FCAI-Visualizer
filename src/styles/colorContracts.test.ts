import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// `theme.css` owns the token map and the runtime palettes; `tailwind.css` is the
// entry that composes the partials and keeps the remaining app styles.
const tokens = readFileSync(new URL('./theme.css', import.meta.url), 'utf8');
const languageSwitcher = readFileSync(
  new URL('../shared/layout/LanguageSwitcher.tsx', import.meta.url),
  'utf8',
);

// `theme.css` declares `:root` more than once: the shadcn token map, the runtime
// palette every contrast check reads, and the compact-header override. Pick the
// block that actually declares the palette.
function themeBlock(selector: string, marker?: string) {
  const needle = `${selector} {`;
  let selectorIndex = tokens.indexOf(needle);
  while (selectorIndex >= 0) {
    const openBrace = selectorIndex + needle.length - 1;
    const closeBrace = tokens.indexOf('}', openBrace);
    const body = tokens.slice(openBrace + 1, closeBrace);
    if (!marker || body.includes(marker)) return body;
    selectorIndex = tokens.indexOf(needle, openBrace);
  }
  throw new Error(`Missing theme selector: ${selector}`);
}

function color(block: string, name: string): string {
  const declaration = block.match(
    new RegExp(`(?:^|\\n)\\s*--${name}:\\s*(#[\\da-f]{6})\\b`, 'i'),
  );
  if (!declaration) throw new Error(`Missing color token: --${name}`);
  return declaration[1];
}

function luminance(hex: string): number {
  const channels = (hex.slice(1).match(/.{2}/g) ?? []).map((channel) => parseInt(channel, 16) / 255);
  const linear = channels.map((channel) => (
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  ));
  return linear.reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
}

function contrast(foreground: string, background: string): number {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function expectContrast(foreground: string, background: string, minimum: number): void {
  expect(contrast(foreground, background)).toBeGreaterThanOrEqual(minimum);
}

const light = themeBlock(':root', '--bg:');
const dark = themeBlock('[data-theme="dark"]', '--bg:');

describe('theme color contracts', () => {
  it('maps shadcn utilities to distinct semantic roles', () => {
    expect(tokens).toMatch(/--primary-foreground:\s*var\(--accent-ink\)/);
    expect(tokens).toMatch(/--destructive-foreground:\s*var\(--destructive-ink\)/);
    expect(tokens).toMatch(/--color-primary-foreground:\s*var\(--primary-foreground\)/);
    expect(tokens).toMatch(/--color-destructive:\s*var\(--destructive-text\)/);
    expect(tokens).toMatch(/--color-destructive-foreground:\s*var\(--destructive-foreground\)/);
    expect(tokens).toMatch(/--color-warning:\s*var\(--warning-text\)/);
    expect(tokens).toMatch(/--color-input:\s*var\(--input\)/);
    expect(tokens).toMatch(/--input:\s*var\(--input-border\)/);
    expect(tokens).toMatch(/--color-input-background:\s*var\(--input-bg\)/);
  });

  it('keeps subtle text readable on app surfaces in both themes', () => {
    for (const surface of ['surface', 'surface2']) {
      expectContrast(color(light, 'text-subtle'), color(light, surface), 4.5);
      expectContrast(color(dark, 'text-subtle'), color(dark, surface), 4.5);
    }
  });

  it('keeps links, warnings, and focus indicators distinguishable', () => {
    for (const theme of [light, dark]) {
      for (const surface of ['surface', 'surface2']) {
        expectContrast(color(theme, 'link-color'), color(theme, surface), 4.5);
        expectContrast(color(theme, 'warning-text'), color(theme, surface), 4.5);
        expectContrast(color(theme, 'destructive-text'), color(theme, surface), 4.5);
        expectContrast(color(theme, 'focus-ring'), color(theme, surface), 3);
      }
      expectContrast(color(theme, 'accent3'), color(theme, 'surface'), 4.5);
    }
  });

  it('pairs filled primary and destructive controls with accessible foregrounds', () => {
    for (const theme of [light, dark]) {
      expectContrast(color(theme, 'accent-ink'), color(theme, 'accent'), 4.5);
      expectContrast(color(theme, 'accent-ink'), color(theme, 'accent-hover'), 4.5);
      expectContrast(color(theme, 'destructive-ink'), color(theme, 'destructive-text'), 4.5);
    }
  });

  it('keeps the primary accent readable as text on app surfaces', () => {
    for (const theme of [light, dark]) {
      for (const surface of ['surface', 'surface2']) {
        expectContrast(color(theme, 'accent'), color(theme, surface), 4.5);
      }
    }
  });

  it('reserves the lime highlight for fills and dark-theme text', () => {
    for (const theme of [light, dark]) {
      expectContrast(color(theme, 'highlight-ink'), color(theme, 'highlight'), 4.5);
    }
    for (const theme of ['surface', 'surface2']) {
      expectContrast(color(dark, 'highlight'), color(dark, theme), 4.5);
    }
    for (const theme of ['surface', 'surface2']) {
      expect(contrast(color(light, 'highlight'), color(light, theme))).toBeLessThan(3);
    }
  });

  it('keeps control borders visible against their input fills', () => {
    for (const theme of [light, dark]) {
      expectContrast(color(theme, 'input-border'), color(theme, 'input-bg'), 3);
    }
  });

  // The language menu tints the focused row, but shadcn's
  // `focus:**:text-accent-foreground` variant keeps forcing the primary ink on
  // the row's descendants, which is white in the light theme.
  it('resets the language menu row ink so it never lands white on the tint', () => {
    expect(languageSwitcher).toContain(
      '[&:is(:hover,:focus):not([data-state=checked])_*]:text-foreground',
    );
  });
});
