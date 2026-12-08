import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The stylesheet is a contract, and this suite is the contract's enforcement.
// Styling belongs in markup as literal Tailwind utilities; the CSS partials may
// only hold what markup cannot reach (tokens, variants, base defaults and the
// handful of `@utility` entries that need pseudo-elements).
const ENTRY = 'tailwind.css';
const PARTIALS = ['theme.css', 'variants.css', 'utilities.css', 'base.css'];

// Files allowed to carry raw values: `theme.css` owns every literal colour and
// `color-mix()`. Files allowed to key a rule off the theme: `theme.css` (token
// blocks) and `variants.css` (variant definitions plus the theme-wide element
// defaults that markup cannot reach).
const VALUE_FILES = new Set(['theme.css']);
const SELECTOR_FILES = new Set(['theme.css', 'variants.css']);

const sources = new Map(
  [ENTRY, ...PARTIALS].map((name) => [
    name,
    readFileSync(new URL(`./${name}`, import.meta.url), 'utf8'),
  ]),
);

// Comments may name a banned construct while explaining it.
const code = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

const utilities = (css: string) =>
  [...css.matchAll(/@utility\s+([\w-]+)/g)].map((match) => match[1]);

const SELECTOR_CLASS = /\.([a-zA-Z_][\w-]*)/g;

describe('stylesheet contract', () => {
  it('keeps the entry as imports plus the cascade-layer order', () => {
    const entry = sources.get(ENTRY) ?? '';
    expect(entry).toContain('@import "tailwindcss";');
    expect(entry).toContain('@import "tw-animate-css";');
    expect(entry).toContain('@import "shadcn/tailwind.css";');
    expect(entry).toMatch(/@layer\s+theme,\s*base,\s*components,\s*utilities;/);
    for (const partial of PARTIALS) {
      expect(entry).toContain(`@import "./${partial}";`);
    }
    // No block may survive in the entry; every rule lives in a partial.
    expect(code(entry)).not.toContain('{');
  });

  it('retires the app layer and the escapes it needed', () => {
    for (const [name, css] of sources) {
      const body = code(css);
      expect(body, `${name} declares @layer app`).not.toMatch(/@layer\s+app\b/);
      expect(body, `${name} uses !important`).not.toMatch(/!\s*important/);
      expect(body, `${name} uses @apply`).not.toMatch(/@apply\b/);
    }
  });

  it('keeps theme selectors and raw values in their owning files', () => {
    for (const [name, css] of sources) {
      const body = code(css);
      if (!SELECTOR_FILES.has(name)) {
        expect(body, `${name} targets the dark theme`).not.toContain('[data-theme="dark"]');
      }
      if (!VALUE_FILES.has(name)) {
        expect(body, `${name} hardcodes a hex colour`).not.toMatch(/#[\da-f]{3,8}\b/i);
        expect(body, `${name} mixes colours by hand`).not.toContain('color-mix(');
      }
    }
  });

  it('allows no class selectors beyond the registered utilities', () => {
    const registered = new Set(utilities(code(sources.get('utilities.css') ?? '')));
    expect([...registered].sort()).toEqual(['ltr-keep', 'rtl-flip', 'scrollbar-app']);

    for (const [name, css] of sources) {
      const body = code(css);
      const selectorLines = body
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.endsWith('{'));
      for (const line of selectorLines) {
        for (const [, className] of line.matchAll(SELECTOR_CLASS)) {
          expect(registered.has(className), `${name} keeps .${className}`).toBe(true);
        }
      }
    }
  });

  it('stays small enough to stay reviewable', () => {
    const total = [...sources.values()].reduce(
      (sum, css) => sum + css.trimEnd().split('\n').length,
      0,
    );
    expect(total).toBeLessThan(900);
  });
});
