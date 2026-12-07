/**
 * Course catalog class tokens and per-course tone values.
 *
 * Tones are custom properties set by utilities rather than modifier classes, so
 * the palette lives in one place and no `.card--blue` selector has to exist.
 * Every value is a full literal; the light palette is the base and the dark
 * palette rides on the `dark` custom variant.
 */

/** Catalog card accent pair: one accent in light, one hue per course in dark. */
const COURSE_LIGHT = [
  '[--course-color:var(--accent)]',
  '[--course-tint:color-mix(in_srgb,var(--accent)_9%,var(--surface))]',
].join(' ');

/** @param {string} darkColor Accent used for this course in the dark theme. */
const courseTone = (darkColor) => [
  COURSE_LIGHT,
  `dark:[--course-color:${darkColor}]`,
  'dark:[--course-tint:var(--button-secondary)]',
].join(' ');

export const COURSE_TONES = {
  blue: courseTone('var(--accent)'),
  gold: courseTone('var(--accent4)'),
  violet: courseTone('var(--link-color)'),
  emerald: courseTone('var(--accent3)'),
  coral: courseTone('var(--accent2)'),
  teal: courseTone('#5ec7c4'),
};

/** Course overview hero accent; the hero surface itself stays neutral. */
const OVERVIEW_LIGHT = '[--overview-color:var(--accent)]';

export const OVERVIEW_TONES = {
  blue: OVERVIEW_LIGHT,
  gold: `${OVERVIEW_LIGHT} dark:[--overview-color:var(--accent4)]`,
  violet: `${OVERVIEW_LIGHT} dark:[--overview-color:var(--link-color)]`,
  emerald: `${OVERVIEW_LIGHT} dark:[--overview-color:var(--accent3)]`,
  coral: `${OVERVIEW_LIGHT} dark:[--overview-color:var(--accent2)]`,
  teal: `${OVERVIEW_LIGHT} dark:[--overview-color:#5ec7c4]`,
};

/** Learning-tool card accent pair. */
export const TOOL_TONES = {
  violet: [
    '[--tool-color:var(--accent)]',
    '[--tool-tint:color-mix(in_srgb,var(--accent)_10%,var(--surface))]',
  ].join(' '),
  green: [
    '[--tool-color:var(--accent)]',
    '[--tool-tint:color-mix(in_srgb,var(--accent)_9%,var(--surface))]',
    'dark:[--tool-color:var(--accent3)]',
    'dark:[--tool-tint:color-mix(in_srgb,var(--accent3)_10%,var(--surface))]',
  ].join(' '),
};

/** Section heading used by the home page and every course overview. */
export const SECTION_HEADING_CLASS = [
  'flex items-end justify-between gap-5 mb-4',
  'max-sm:flex-col max-sm:items-start max-sm:gap-2',
].join(' ');

export const SECTION_EYEBROW_CLASS = [
  'text-muted-foreground text-[9px] font-[850] tracking-[0.15em]',
].join(' ');

export const SECTION_TITLE_CLASS = [
  'mt-[5px] mb-0 text-foreground [font:800_24px/1.2_var(--font-head)] tracking-[-0.02em]',
  'max-sm:text-[21px]',
].join(' ');

/** Course overview headings run one step smaller than the home page. */
export const SECTION_TITLE_COMPACT_CLASS = [
  'mt-[5px] mb-0 text-foreground [font:800_21px/1.2_var(--font-head)] tracking-[-0.02em]',
  'max-sm:text-[21px]',
].join(' ');

export const SECTION_SUBTITLE_CLASS = [
  'max-w-[380px] mb-0.5 text-muted-foreground text-[11px] leading-[1.6]',
].join(' ');

/** Topic grid + card. */
export const TOPIC_GRID_CLASS = [
  'grid grid-cols-3 gap-3.5',
  'max-[1100px]:grid-cols-2 max-sm:grid-cols-1',
].join(' ');
