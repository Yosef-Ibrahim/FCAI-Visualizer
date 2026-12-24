#!/usr/bin/env node
// Responsive layout smoke check.
//
// Serves the production build and loads every visualizer route at a phone and a
// tablet viewport, failing on the layout defects that unit tests cannot see:
//   1. the page scrolls horizontally,
//   2. an interactive control is clipped outside the viewport,
//   3. a control sits underneath the floating contact dock at maximum scroll,
//   4. a data-structure operation label or tab overflows its container,
//   5. a text box is smaller than its text, so glyphs get cut in either axis.
//
// Usage:
//   npm run build && npm run smoke:layout
//   SMOKE_ROUTES=sorting,dp npm run smoke:layout      # debug a subset
//   SMOKE_BASE_URL=http://127.0.0.1:5173 npm run smoke:layout   # use a running server

import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { createServer, preview } from 'vite';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.SMOKE_PORT || 4173);

// Derived from the single route table so a new page cannot be missed. Param
// routes contribute one sample (or their explicit extra URLs).
async function loadSmokeRoutes() {
  const loader = await createServer({
    root,
    logLevel: 'error',
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  try {
    const routesMod = await loader.ssrLoadModule('/src/app/routes.ts');
    return routesMod.smokeRouteList();
  } finally {
    await loader.close();
  }
}

const ROUTES = await loadSmokeRoutes();

const VIEWPORTS = [
  { name: 'phone', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 },
];

// Arabic glyphs are taller than Latin ones, so both locales are checked.
const LOCALES = ['en', 'ar'];

// Runs in the page. Returns layout defects for the current route/viewport.
function auditLayout() {
  const TOLERANCE = 1;
  const problems = [];

  const nameOf = (el) => {
    const cls = (el.getAttribute('class') || '').trim().split(/\s+/).slice(0, 2).join('.');
    return `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ''}`;
  };

  // The rect an element actually occupies after every clipping ancestor is
  // applied, or null when nothing of it is visible.
  const clippedRect = (el) => {
    let rect = el.getBoundingClientRect();
    for (let parent = el.parentElement; parent; parent = parent.parentElement) {
      const style = getComputedStyle(parent);
      const clipsX = style.overflowX !== 'visible';
      const clipsY = style.overflowY !== 'visible';
      if (!clipsX && !clipsY) continue;
      const box = parent.getBoundingClientRect();
      const left = box.left + parent.clientLeft;
      const top = box.top + parent.clientTop;
      if (clipsX) {
        rect = {
          ...rect,
          left: Math.max(rect.left, left),
          right: Math.min(rect.right, left + parent.clientWidth),
        };
      }
      if (clipsY) {
        rect = {
          ...rect,
          top: Math.max(rect.top, top),
          bottom: Math.min(rect.bottom, top + parent.clientHeight),
        };
      }
      if (rect.right - rect.left < 1 || rect.bottom - rect.top < 1) return null;
    }
    return rect;
  };

  const isVisible = (el) => {
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const rect = el.getBoundingClientRect();
    return rect.width >= 2 && rect.height >= 2;
  };

  // 1. Horizontal page overflow (the shell scrolls sideways).
  const content = document.querySelector('.app-content');
  if (content) {
    const overflow = content.scrollWidth - content.clientWidth;
    if (overflow > TOLERANCE) {
      problems.push({
        kind: 'page-overflow',
        detail: `.app-content scrollWidth ${content.scrollWidth} > clientWidth ${content.clientWidth} (${overflow}px)`,
      });
    }
  }
  const docOverflow = document.documentElement.scrollWidth - window.innerWidth;
  if (docOverflow > TOLERANCE) {
    problems.push({
      kind: 'page-overflow',
      detail: `document scrollWidth ${document.documentElement.scrollWidth} > viewport ${window.innerWidth} (${docOverflow}px)`,
    });
  }

  const controls = document.querySelectorAll(
    'button, a[href], input, select, textarea, summary, [role="tab"], [role="button"]',
  );

  // 2. A control clipped outside the viewport, unreachable at any scroll.
  for (const el of controls) {
    if (el.closest('.contact-dock-root') || !isVisible(el)) continue;
    const rect = clippedRect(el);
    if (!rect) continue;
    if (rect.right > window.innerWidth + TOLERANCE || rect.left < -TOLERANCE) {
      problems.push({
        kind: 'control-offscreen',
        detail: `${nameOf(el)} "${(el.textContent || '').trim().slice(0, 24)}" spans ${Math.round(rect.left)}–${Math.round(rect.right)}px`,
      });
    }
  }

  // 3. A control hidden under the floating contact dock at maximum scroll.
  const dock = document.querySelector('.contact-dock');
  if (dock) {
    content.scrollTop = content.scrollHeight;
    const treePage = document.querySelector('.tree-page');
    if (treePage && getComputedStyle(treePage).overflowY === 'auto') {
      treePage.scrollTop = treePage.scrollHeight;
    }
    const dockRect = dock.getBoundingClientRect();
    for (const el of controls) {
      if (el.closest('.contact-dock-root') || !isVisible(el)) continue;
      const rect = clippedRect(el);
      if (!rect) continue;
      const overlapX = Math.min(rect.right, dockRect.right) - Math.max(rect.left, dockRect.left);
      const overlapY = Math.min(rect.bottom, dockRect.bottom) - Math.max(rect.top, dockRect.top);
      if (overlapX > 4 && overlapY > 4) {
        problems.push({
          kind: 'control-under-dock',
          detail: `${nameOf(el)} "${(el.textContent || '').trim().slice(0, 24)}" overlaps the contact dock`,
        });
      }
    }
  }

  // Check the text separately because a tab can fit while its label overlaps a neighbor.
  const isOutside = (inner, outer) => (
    inner.left < outer.left - TOLERANCE || inner.right > outer.right + TOLERANCE
    || inner.top < outer.top - TOLERANCE || inner.bottom > outer.bottom + TOLERANCE
  );
  for (const list of document.querySelectorAll('[data-dsx-operation-tabs]')) {
    const listRect = list.getBoundingClientRect();
    for (const tab of list.querySelectorAll('[role="tab"]')) {
      const tabRect = tab.getBoundingClientRect();
      const label = document.createRange();
      label.selectNodeContents(tab);
      if (isOutside(tabRect, listRect) || isOutside(label.getBoundingClientRect(), tabRect)) {
        problems.push({
          kind: 'operation-tab-overflow',
          detail: `"${tab.textContent.trim()}" overflows its tab or tab list`,
        });
      }
    }
  }

  // 4. A text box smaller than its text: glyphs get cut in either direction.
  // Scroll boxes (overflow auto/scroll) and ellipsis truncation are exempt;
  // clipped text is not.
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('.contact-dock-root')) continue;
    const ownsText = [...el.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim());
    if (!ownsText) continue;
    if (el.getAttribute('aria-hidden') === 'true' || !isVisible(el)) continue;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const cls = el.getAttribute('class') || '';
    const clipsX = style.overflowX === 'hidden' || style.overflowX === 'clip';
    const clipsY = style.overflowY === 'hidden' || style.overflowY === 'clip';
    const ellipsis = /(^|\s)truncate(\s|$)|line-clamp|text-ellipsis/.test(cls)
      || style.textOverflow === 'ellipsis';
    // A deliberate line clamp hides whole lines behind an ellipsis; it is not
    // a sized box cutting glyphs.
    const clamped = Boolean(style.webkitLineClamp) && style.webkitLineClamp !== 'none';
    const cutX = clipsX && !ellipsis && el.scrollWidth - el.clientWidth > TOLERANCE;
    const cutY = clipsY && !clamped && el.scrollHeight - el.clientHeight > TOLERANCE;
    if (!cutX && !cutY) continue;
    const text = (el.textContent || '').trim().slice(0, 32);
    const parts = [];
    if (cutX) parts.push(`width ${el.clientWidth} < ${el.scrollWidth}`);
    if (cutY) parts.push(`height ${el.clientHeight} < ${el.scrollHeight}`);
    problems.push({
      kind: 'text-clipped',
      detail: `${nameOf(el)} "${text}" ${parts.join(', ')}`,
    });
  }

  return problems;
}

const selectedRoutes = process.env.SMOKE_ROUTES
  ? ROUTES.filter((route) => process.env.SMOKE_ROUTES.split(',').some((needle) => route.includes(needle.trim())))
  : ROUTES;

if (!selectedRoutes.length) {
  console.error(`SMOKE_ROUTES matched no route. Known routes:\n  ${ROUTES.join('\n  ')}`);
  process.exit(1);
}

let server = null;
let baseUrl = process.env.SMOKE_BASE_URL;
if (!baseUrl) {
  if (!existsSync(join(root, 'dist', 'index.html'))) {
    console.error('dist/index.html is missing — run `npm run build` before `npm run smoke:layout`.');
    process.exit(1);
  }
  server = await preview({
    root,
    logLevel: 'error',
    preview: { host: '127.0.0.1', port, strictPort: true },
  });
  baseUrl = `http://127.0.0.1:${port}`;
}

const failures = [];
let checks = 0;
let browser = null;

try {
  try {
    browser = await chromium.launch();
  } catch (error) {
    console.error('Could not launch Chromium — install it with `npx playwright install chromium`.');
    throw error;
  }
  // Warm the preview server once so the parallel lanes do not race a cold start.
  const warm = await browser.newPage();
  await warm.goto(baseUrl, { waitUntil: 'load' });
  await warm.close();

  // One context per viewport/locale lane; lanes run together so the full matrix
  // stays fast enough for CI.
  const lanes = VIEWPORTS.flatMap((viewport) => LOCALES.map((lang) => ({ viewport, lang })));
  await Promise.all(lanes.map(async ({ viewport, lang }) => {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
    });
    const page = await context.newPage();
    page.setDefaultTimeout(20_000);
    const laneFailures = [];
    for (const route of selectedRoutes) {
      checks += 1;
      const url = `${baseUrl}${route}${route.includes('?') ? '&' : '?'}lang=${lang}`;
      try {
        await page.goto(url, { waitUntil: 'load' });
        await page.waitForSelector('.app-content', { state: 'attached' });
        await page.waitForLoadState('networkidle');
        await page.evaluate(() => (document.fonts ? document.fonts.ready.then(() => true) : true));
        await page.evaluate(
          () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true)))),
        );
        const problems = await page.evaluate(auditLayout);
        for (const problem of problems) {
          laneFailures.push({ viewport, route, lang, ...problem });
        }
      } catch (error) {
        laneFailures.push({
          viewport,
          route,
          lang,
          kind: 'page-error',
          detail: error instanceof Error ? error.message.split('\n')[0] : String(error),
        });
      }
    }
    failures.push(...laneFailures);
    const prefix = `  ${viewport.name} ${viewport.width}×${viewport.height} ${lang}`;
    console.log(`${prefix}: ${selectedRoutes.length} routes`);
    await context.close();
  }));
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((done) => server.httpServer.close(done));
}

if (failures.length) {
  console.error(`\nLayout smoke failed: ${failures.length} problem(s) across ${checks} route/viewport loads.\n`);
  for (const failure of failures) {
    console.error(`  ✗ ${failure.viewport.name} ${failure.viewport.width}px ${failure.lang}  ${failure.route}`);
    console.error(`      ${failure.kind}: ${failure.detail}`);
  }
  process.exit(1);
}

console.log(`\n✓ Layout smoke passed — ${checks} route/viewport loads, no horizontal overflow, no clipped controls, no dock overlap, no clipped text.`);
