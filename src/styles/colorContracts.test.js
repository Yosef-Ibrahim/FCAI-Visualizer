import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const stylesheet = readFileSync(new URL('./tailwind.css', import.meta.url), 'utf8');
const appStyles = stylesheet.slice(stylesheet.indexOf('@layer app {'));

function themeBlock(selector) {
  const selectorIndex = appStyles.indexOf(`${selector} {`);
  if (selectorIndex < 0) throw new Error(`Missing theme selector: ${selector}`);

  const openBrace = appStyles.indexOf('{', selectorIndex);
  const closeBrace = appStyles.indexOf('}', openBrace);
  return appStyles.slice(openBrace + 1, closeBrace);
}

function color(block, name) {
  const declaration = block.match(
    new RegExp(`(?:^|\\n)\\s*--${name}:\\s*(#[\\da-f]{6})\\b`, 'i'),
  );
  if (!declaration) throw new Error(`Missing color token: --${name}`);
  return declaration[1];
}

function luminance(hex) {
  const channels = hex.slice(1).match(/.{2}/g).map((channel) => parseInt(channel, 16) / 255);
  const linear = channels.map((channel) => (
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  ));
  return linear.reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
}

function contrast(foreground, background) {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function expectContrast(foreground, background, minimum) {
  expect(contrast(foreground, background)).toBeGreaterThanOrEqual(minimum);
}

const light = themeBlock(':root');
const dark = themeBlock('[data-theme="dark"]');

describe('theme color contracts', () => {
  it('maps shadcn utilities to distinct semantic roles', () => {
    expect(stylesheet).toMatch(/--primary-foreground:\s*var\(--accent-ink\)/);
    expect(stylesheet).toMatch(/--destructive-foreground:\s*var\(--destructive-ink\)/);
    expect(stylesheet).toMatch(/--color-primary-foreground:\s*var\(--primary-foreground\)/);
    expect(stylesheet).toMatch(/--color-destructive:\s*var\(--destructive-text\)/);
    expect(stylesheet).toMatch(/--color-destructive-foreground:\s*var\(--destructive-foreground\)/);
    expect(stylesheet).toMatch(/--color-warning:\s*var\(--warning-text\)/);
    expect(stylesheet).toMatch(/--color-input:\s*var\(--input\)/);
    expect(stylesheet).toMatch(/--input:\s*var\(--input-border\)/);
    expect(stylesheet).toMatch(/--color-input-background:\s*var\(--input-bg\)/);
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

  // The language menu overrides the focused row to a tinted fill, but shadcn's
  // `focus:**:text-accent-foreground` variant keeps forcing the primary ink on
  // the row's descendants, which is white in the light theme.
  it('resets the language menu row ink so it never lands white on the tint', () => {
    expect(stylesheet).toMatch(
      /\.lang-switcher-content \[data-slot="select-item"\]:focus:not\(\[data-state="checked"\]\) \*\s*\{\s*color: var\(--text\);/,
    );
  });
});
