// @ts-check

/**
 * Practice studio class tokens.
 *
 * Every entry is a complete literal class string: variants keep one utility per
 * property so `cn` never has to merge a conflict, and the tone tables hold the
 * light palette as the base with the dark palette riding the `dark` variant.
 * The values mirror the computed cascade the old `.practice-*` block produced,
 * including the unlayered pressed-state overrides (`is-active:` == aria-pressed).
 */

const PAGE_BASE = [
  'mx-auto w-full animate-[fadeIn_0.28s_ease_both] motion-reduce:animate-none',
  'p-[clamp(20px,3vw,38px)] pb-[clamp(72px,8vw,96px)] max-sm:p-[18px_14px]',
].join(' ');

export const PAGE_CLASS = `${PAGE_BASE} max-w-[1220px]`;
export const PAGE_NARROW_CLASS = `${PAGE_BASE} max-w-[900px]`;

export const EYEBROW_CLASS = [
  'inline-flex items-center gap-[7px] text-[10px] font-[800] uppercase tracking-[0.13em] text-accent',
].join(' ');

/* ── Hub hero ─────────────────────────────────────────────────────────────── */

export const HERO_CLASS = [
  'flex items-center justify-between gap-[26px] rounded-[22px] border border-border',
  'p-[clamp(24px,3.4vw,44px)]',
  '[background-image:radial-gradient(ellipse_at_88%_20%,color-mix(in_srgb,var(--accent)_10%,transparent),transparent_46%),linear-gradient(140deg,var(--surface),color-mix(in_srgb,var(--accent)_4%,var(--surface)))]',
  'max-sm:flex-col max-sm:items-stretch max-sm:rounded-[18px] max-sm:p-[22px_18px]',
].join(' ');

export const HERO_TITLE_CLASS = [
  'mt-3 mb-2.5 text-foreground tracking-[-0.02em]',
  '[font:800_clamp(28px,3.6vw,42px)/1.12_var(--font-head)] max-sm:text-[30px]',
].join(' ');

export const HERO_COPY_CLASS = 'm-0 max-w-[560px] text-sm leading-[1.7] text-muted-foreground max-sm:text-xs';

export const STATS_CLASS = 'mt-6 grid grid-cols-4 gap-2.5 max-[900px]:grid-cols-2';

export const STAT_CLASS = [
  'flex flex-col gap-[3px] rounded-[13px] border border-border px-3.5 py-[11px]',
  'bg-[color-mix(in_srgb,var(--surface)_82%,transparent)]',
].join(' ');

export const STAT_VALUE_CLASS = 'text-foreground tracking-[-0.02em] [font:750_19px/1.1_var(--font-head)]';
export const STAT_LABEL_CLASS = 'text-[10px] font-[650] text-muted-foreground';

/* ── Exam-paper illustration ──────────────────────────────────────────────── */

const NO_MOTION = 'motion-reduce:animate-none';

export const EXAM_VISUAL_CLASS = [
  'group relative isolate grid min-h-[208px] w-[246px] flex-[0_0_246px] place-items-center text-foreground',
  'before:absolute before:inset-[14%_5%] before:-z-[1] before:rounded-full before:content-[""]',
  'before:bg-[radial-gradient(ellipse,color-mix(in_srgb,var(--accent)_12%,transparent),transparent_70%)]',
  'before:animate-[practice-exam-halo_5s_ease-in-out_infinite_alternate] motion-reduce:before:animate-none',
  'max-[900px]:w-[212px] max-[900px]:flex-[0_0_212px]',
  'max-sm:min-h-[186px] max-sm:w-[246px] max-sm:flex-[0_0_186px] max-sm:self-center',
].join(' ');

export const EXAM_PAPER_CLASS = [
  'w-[192px] rounded-[14px] px-3.5 pt-[13px] pb-3',
  'border border-[color-mix(in_srgb,var(--accent)_28%,var(--border))]',
  'bg-[color-mix(in_srgb,var(--surface)_96%,var(--accent))]',
  'shadow-[0_12px_30px_rgba(41,43,56,0.1),0_2px_6px_rgba(41,43,56,0.05)]',
  '[transform:rotate(-3deg)] transition-[transform,box-shadow] duration-[250ms] ease-in-out',
  `animate-[practice-exam-float_5.2s_ease-in-out_infinite] ${NO_MOTION}`,
  'motion-reduce:[transform:rotate(-2deg)]',
  'group-hover:[transform:rotate(-1deg)_translateY(-4px)]',
  'group-hover:shadow-[0_16px_34px_rgba(41,43,56,0.13),0_0_18px_var(--accent-glow)]',
  'motion-reduce:group-hover:[transform:rotate(-2deg)]',
].join(' ');

export const EXAM_PAPER_HEAD_CLASS = [
  'mb-[11px] flex items-center justify-between text-muted-foreground',
  '[font:800_8px/1_var(--font-mono)] tracking-[0.08em]',
  '[&>span:first-child]:tracking-[0.12em] [&>span:first-child]:text-link',
].join(' ');

export const EXAM_LINE_CLASS = [
  'mb-[5px] h-1 w-[58%] rounded-[99px]',
  'bg-[color-mix(in_srgb,var(--text-muted)_24%,var(--surface))]',
].join(' ');

export const EXAM_LINE_LONG_CLASS = 'w-[84%]';

/* One paper row. The default and the highlighted row are exclusive states, so
 * each one owns its border, background and letter colours outright. */
const EXAM_ANSWER_ROW = [
  'mt-1.5 flex h-[23px] items-center gap-[7px] rounded-[7px] border px-[7px]',
  'opacity-80',
  '[font-style:normal] [&>i]:grid [&>i]:size-3 [&>i]:flex-[0_0_12px] [&>i]:place-items-center',
  '[&>i]:rounded-full [&>i]:border [&>i]:text-[7px] [&>i]:font-[700] [&>i]:leading-none [&>i]:not-italic',
  '[&>span]:h-[3px] [&>span]:w-[54%] [&>span]:rounded-[99px]',
  '[&>span]:bg-[color-mix(in_srgb,var(--text-muted)_22%,var(--surface))]',
  '[&>svg]:ms-auto [&>svg]:text-accent [&>svg]:[stroke-dasharray:20] [&>svg]:[stroke-dashoffset:0]',
  '[&>svg]:animate-[practice-exam-checkmark_6.8s_ease-in-out_infinite] motion-reduce:[&>svg]:animate-none',
  'motion-reduce:opacity-100 motion-reduce:[&>svg]:opacity-100',
  'animate-[practice-exam-reveal_6.8s_ease-in-out_infinite] motion-reduce:animate-none',
].join(' ');

export const EXAM_ANSWER_CLASS = [
  EXAM_ANSWER_ROW,
  'border-border bg-surface',
  '[&>i]:border-border [&>i]:text-muted-foreground',
].join(' ');

export const EXAM_ANSWER_TWO_CLASS = `${EXAM_ANSWER_CLASS} [animation-delay:0.65s]`;
export const EXAM_ANSWER_THREE_CLASS = `${EXAM_ANSWER_CLASS} [animation-delay:1.3s]`;

export const EXAM_ANSWER_CORRECT_CLASS = [
  EXAM_ANSWER_ROW,
  'border-[color-mix(in_srgb,var(--accent)_48%,var(--border))]',
  'bg-[color-mix(in_srgb,var(--accent)_9%,var(--surface))]',
  '[&>i]:border-accent [&>i]:bg-accent [&>i]:text-accent-ink',
].join(' ');

export const EXAM_PROGRESS_CLASS = 'mt-3 h-1 overflow-hidden rounded-[99px] bg-surface-2';

export const EXAM_PROGRESS_BAR_CLASS = [
  'block h-full w-full origin-left rounded-[inherit]',
  'bg-[linear-gradient(90deg,var(--accent),var(--accent-hover))]',
  `animate-[practice-exam-progress_6.8s_ease-in-out_infinite_alternate] ${NO_MOTION}`,
].join(' ');

export const EXAM_TIMER_CLASS = [
  'absolute top-1 end-1 grid size-[46px] place-items-center rounded-full',
  'border border-border bg-surface shadow-[var(--shadow-sm)]',
  `animate-[practice-exam-timer-float_4s_ease-in-out_infinite_alternate] ${NO_MOTION}`,
].join(' ');

export const EXAM_TIMER_SVG_CLASS =
  'h-[30px] w-[30px] overflow-visible [&>circle]:fill-none [&>circle]:[stroke-width:2.5]';

export const EXAM_TIMER_TRACK_CLASS = '[stroke:var(--surface2)]';

export const EXAM_TIMER_SWEEP_CLASS = [
  '[stroke:var(--accent)] [stroke-dasharray:107] [stroke-dashoffset:32] [stroke-linecap:round]',
  'origin-center [transform:rotate(-90deg)]',
  'animate-[practice-exam-countdown_8s_linear_infinite] motion-reduce:animate-none',
].join(' ');

export const EXAM_TIMER_HAND_CLASS = 'absolute h-[9px] w-[3px] rounded-[3px] bg-[var(--text-muted)] -translate-y-[3px]';

export const EXAM_CHECK_CLASS = [
  'absolute right-3 bottom-[5px] grid size-[34px] place-items-center rounded-[11px]',
  'border border-[color-mix(in_srgb,var(--accent)_45%,var(--border))] bg-surface text-accent shadow-[var(--shadow-sm)]',
  `animate-[practice-exam-badge_2.8s_ease-in-out_infinite] ${NO_MOTION}`,
].join(' ');

/* ── Toolbar + topic grid ─────────────────────────────────────────────────── */

export const TOOLBAR_CLASS = 'mt-[26px] mb-4 flex flex-wrap items-center justify-between gap-3.5 max-sm:items-start';
export const TOOLBAR_ACTIONS_CLASS = 'flex flex-wrap items-center gap-2';
export const FILTERS_CLASS = 'flex flex-wrap gap-[7px] max-sm:gap-[5px]';

export const CHIP_CLASS = [
  'min-h-[34px] rounded-full border border-border bg-surface px-[13px] text-[11px] font-[700] text-muted-foreground',
  'transition-[background-color,color,border-color] duration-[160ms]',
  'hover:border-[color-mix(in_srgb,var(--accent)_40%,var(--border))] hover:text-foreground',
  'is-active:border-accent is-active:bg-accent is-active:text-accent-ink',
  'is-active:hover:border-accent is-active:hover:bg-[color-mix(in_srgb,var(--accent)_88%,var(--text))]',
  'is-active:hover:text-accent-ink',
  'max-sm:min-h-[32px] max-sm:px-2.5 max-sm:text-[10px]',
].join(' ');

export const RESET_CLASS = [
  'inline-flex min-h-[34px] items-center gap-1.5 rounded-[9px] border border-transparent bg-transparent px-3',
  'text-[10px] font-[700] text-muted-foreground',
  'hover:border-border hover:bg-surface-2 hover:text-accent-2',
].join(' ');

export const SAVED_COUNT_CLASS = [
  'inline-grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-[5px]',
  'text-[9px] font-[800] leading-none text-surface',
].join(' ');

export const GRID_CLASS = 'grid grid-cols-[repeat(auto-fill,minmax(268px,1fr))] gap-3.5 max-sm:grid-cols-1';

const TOPIC_BASE = [
  'flex flex-col gap-2 rounded-[17px] border border-border p-[18px]',
  'text-start text-foreground transition-[border-color,box-shadow,transform] duration-[160ms]',
  'hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--topic-color)_36%,var(--border))]',
  'hover:shadow-panel motion-reduce:hover:translate-y-0',
].join(' ');

/** Topic tone pair: one accent per course, the same accent-9% tint in light. */
const topicTone = (darkColor: string) => [
  `[--topic-color:var(--accent)] [--topic-tint:color-mix(in_srgb,var(--accent)_9%,var(--surface))]`,
  `dark:[--topic-color:${darkColor}] dark:[--topic-tint:var(--button-secondary)]`,
].join(' ');

export const TOPIC_TONES = {
  'data-structure': topicTone('var(--accent)'),
  'advanced-data-structure': topicTone('var(--accent4)'),
  algorithms: topicTone('var(--accent3)'),
  'operating-systems': topicTone('var(--info)'),
  'information-theory-compression': topicTone('var(--link-color)'),
};

export const TOPIC_CLASS = `${TOPIC_BASE} min-h-[218px] bg-surface`;

export const TOPIC_MIXED_CLASS = [
  TOPIC_BASE,
  'col-span-full min-h-[168px]',
  '[--topic-color:#6b58b8] [--topic-tint:#efecf9]',
  '[background-image:linear-gradient(120deg,color-mix(in_srgb,var(--topic-color)_10%,var(--surface)),var(--surface)_62%)]',
  'dark:[--topic-color:var(--link-color)] dark:[--topic-tint:var(--button-secondary)]',
  'dark:[background-image:linear-gradient(120deg,color-mix(in_srgb,var(--topic-color)_16%,var(--surface)),var(--surface)_62%)]',
  '[&>*:last-child]:mt-auto',
].join(' ');

export const TOPIC_TOP_CLASS = 'flex items-start justify-between gap-2.5';

export const TOPIC_ICON_CLASS =
  'grid size-[42px] place-items-center rounded-[12px] bg-[var(--topic-tint)] text-[var(--topic-color)]';

export const TOPIC_COUNT_CLASS = 'text-[9px] font-[700] tracking-[0.02em] text-muted-foreground';

export const TOPIC_TITLE_CLASS = 'mt-1 text-foreground tracking-[-0.015em] [font:750_16px/1.35_var(--font-head)]';

export const TOPIC_DESCRIPTION_CLASS = 'line-clamp-2 overflow-hidden text-[11px] leading-[1.6] text-muted-foreground';

export const TOPIC_PROGRESS_CLASS = 'mt-auto h-[5px] overflow-hidden rounded-full bg-surface-2';

export const TOPIC_PROGRESS_BAR_CLASS =
  'block h-full rounded-[inherit] bg-[var(--topic-color)] transition-[width] duration-300 ease-in-out';

export const TOPIC_FOOTER_CLASS = 'flex items-center justify-between gap-2 text-[10px] font-[650] text-muted-foreground';

export const TOPIC_GO_CLASS = 'inline-flex items-center gap-[5px] font-[800] text-[var(--topic-color)]';

/* ── Shared controls ──────────────────────────────────────────────────────── */

const BACK_BASE = [
  'inline-flex items-center gap-1.5 rounded-[10px] border border-border bg-surface px-[11px] py-2',
  'text-[11px] font-[700] text-muted-foreground',
  'hover:border-[var(--focus-ring)] hover:text-link',
].join(' ');

export const BACK_CLASS = `${BACK_BASE} mb-[18px]`;
export const BACK_INLINE_CLASS = BACK_BASE;

const BTN_BASE = [
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-[11px] px-5',
  'text-[12px] font-[800] transition-[filter,border-color,background-color] duration-[160ms]',
].join(' ');

export const BTN_PRIMARY_CLASS = [
  BTN_BASE,
  'border border-primary bg-primary text-primary-foreground',
  'hover:brightness-[1.06] disabled:cursor-not-allowed disabled:opacity-[0.5]',
  'dark:hover:border-[var(--focus-ring)] dark:hover:bg-[var(--accent-hover)] dark:hover:brightness-100',
].join(' ');

export const BTN_SECONDARY_CLASS = [
  BTN_BASE,
  'border border-border bg-surface text-foreground hover:border-[var(--focus-ring)] hover:text-link',
].join(' ');

export const SPIN_CLASS = 'animate-[practiceSpin_0.9s_linear_infinite]';

/* ── Setup ────────────────────────────────────────────────────────────────── */

export const SETUP_CLASS = 'rounded-[20px] border border-border bg-surface p-[clamp(22px,3vw,34px)]';
export const SETUP_HEAD_CLASS = 'flex items-start gap-4';

export const SETUP_TITLE_CLASS = [
  'my-1.5 text-foreground tracking-[-0.02em]',
  '[font:780_clamp(24px,3vw,32px)/1.15_var(--font-head)]',
].join(' ');

export const SETUP_COPY_CLASS = 'm-0 text-xs leading-[1.6] text-muted-foreground';

export const SETUP_META_CLASS = [
  'mt-5 mb-1.5 flex flex-wrap gap-4 text-[11px] font-[650] text-muted-foreground',
  '[&>span]:inline-flex [&>span]:items-center [&>span]:gap-1.5 [&_svg]:text-accent',
].join(' ');

export const FIELD_CLASS = 'm-0 mt-[22px] border-0 p-0';

export const FIELD_LEGEND_CLASS =
  'mb-[9px] text-[11px] font-[800] uppercase tracking-[0.04em] text-foreground';

export const SEGMENTED_CLASS = 'flex flex-wrap gap-1.5 rounded-[12px] border border-border bg-surface-2 p-[5px]';

export const SEGMENTED_BTN_CLASS = [
  'min-h-9 flex-[1_1_84px] rounded-[9px] border border-transparent bg-transparent px-3',
  'text-[11px] font-[700] text-muted-foreground hover:text-foreground',
  'is-active:border-accent is-active:bg-accent is-active:text-accent-ink is-active:shadow-none',
  'is-active:hover:border-accent is-active:hover:bg-[color-mix(in_srgb,var(--accent)_88%,var(--text))]',
  'is-active:hover:text-accent-ink',
  'max-sm:flex-[1_1_70px]',
].join(' ');

export const NOTE_CLASS = [
  'mt-5 mb-0 flex items-center gap-[7px] text-[11px] text-muted-foreground [&>svg]:text-accent-3',
].join(' ');

/* ── Session ──────────────────────────────────────────────────────────────── */

export const SESSION_BAR_CLASS = 'mb-3 flex items-center justify-between gap-3.5 max-sm:flex-wrap';

export const SESSION_TOPIC_CLASS = [
  'flex min-w-0 flex-col items-center gap-0.5 text-center',
  'max-sm:order-3 max-sm:w-full max-sm:items-start max-sm:text-start',
].join(' ');

export const SESSION_TOPIC_NAME_CLASS =
  'overflow-hidden text-ellipsis whitespace-nowrap text-[13px] text-foreground';

export const SESSION_STEP_CLASS = 'text-[10px] text-muted-foreground';

export const SESSION_SCORE_CLASS = [
  'flex flex-col items-end gap-0.5',
  '[&>span]:text-[9px] [&>span]:uppercase [&>span]:tracking-[0.08em] [&>span]:text-muted-foreground',
  '[&>strong]:text-[13px] [&>strong]:text-link',
].join(' ');

export const PROGRESS_CLASS = 'mb-4 h-1.5 overflow-hidden rounded-full bg-surface-2';

export const PROGRESS_BAR_CLASS = 'block h-full rounded-[inherit] bg-accent transition-[width] duration-[280ms] ease-in-out';

export const CARD_CLASS = [
  'rounded-[20px] border border-border bg-surface p-[clamp(20px,3vw,32px)]',
  'max-sm:rounded-[16px] max-sm:px-[15px] max-sm:py-[18px]',
].join(' ');

export const CARD_META_CLASS = 'mb-3.5 flex flex-wrap gap-1.5';

const PILL_BASE =
  'inline-flex items-center rounded-full px-[9px] py-1 text-[9px] font-[800]';

const LEVEL_PILL = `${PILL_BASE} tracking-[0.04em] capitalize`;

export const LEVEL_CLASS = `${LEVEL_PILL} bg-surface-2 text-muted-foreground`;

/** Difficulty pills: the same opaque pill, one accent per level. */
export const LEVEL_TONES = {
  easy: `${LEVEL_PILL} bg-[color-mix(in_srgb,var(--accent3)_14%,var(--surface))] text-accent-3`,
  medium: `${LEVEL_PILL} bg-[color-mix(in_srgb,var(--accent4)_16%,var(--surface))] text-[var(--warning-text)]`,
  hard: `${LEVEL_PILL} bg-[color-mix(in_srgb,var(--accent2)_14%,var(--surface))] text-[var(--destructive-text)]`,
};

export const TAG_CLASS = `${PILL_BASE} bg-surface-2 tracking-[0.01em] text-muted-foreground`;

export const QUESTION_CLASS = [
  'mt-0 mb-5 text-foreground tracking-[-0.02em]',
  '[font:650_clamp(17px,2.1vw,21px)/1.55_var(--font-head)]',
].join(' ');

export const OPTIONS_CLASS = 'grid gap-2';

const OPTION_BASE = [
  'flex min-h-[52px] items-center gap-3 rounded-[12px] border px-3.5 py-[11px]',
  'text-start text-[13px] leading-[1.5]',
  'transition-[border-color,background-color] duration-150',
  '[&>span:nth-child(2)]:flex-1',
  'max-sm:min-h-[50px] max-sm:text-[12px]',
].join(' ');

const LETTER_BASE = [
  '[&>span:first-child]:grid [&>span:first-child]:size-7 [&>span:first-child]:flex-[0_0_auto]',
  '[&>span:first-child]:place-items-center [&>span:first-child]:rounded-[8px]',
  '[&>span:first-child]:text-[11px] [&>span:first-child]:font-[800]',
].join(' ');

/** Option states stay exclusive, so each one is a single full class string. */
export const OPTION_STATES = {
  idle: [
    OPTION_BASE, LETTER_BASE,
    'border-border bg-surface text-foreground',
    '[&>span:first-child]:bg-surface-2 [&>span:first-child]:text-muted-foreground',
    'hover:not-disabled:border-[var(--focus-ring)]',
  ].join(' '),
  selected: [
    OPTION_BASE, LETTER_BASE,
    'border-accent bg-accent text-accent-ink',
    '[&>span:first-child]:bg-[color-mix(in_srgb,var(--accent-ink)_18%,transparent)]',
    '[&>span:first-child]:text-accent-ink',
    'hover:border-accent hover:bg-[color-mix(in_srgb,var(--accent)_88%,var(--text))]',
  ].join(' '),
  correct: [
    OPTION_BASE, LETTER_BASE,
    'border-[color-mix(in_srgb,var(--accent3)_55%,var(--border))]',
    'bg-[color-mix(in_srgb,var(--accent3)_9%,var(--surface))] text-foreground',
    '[&>span:first-child]:bg-accent-3 [&>span:first-child]:text-white',
    'dark:[&>span:first-child]:text-primary-foreground',
    '[&>svg]:text-accent-3',
  ].join(' '),
  wrong: [
    OPTION_BASE, LETTER_BASE,
    'border-[color-mix(in_srgb,var(--accent2)_55%,var(--border))]',
    'bg-[color-mix(in_srgb,var(--accent2)_8%,var(--surface))] text-foreground',
    '[&>span:first-child]:bg-accent-2 [&>span:first-child]:text-white',
    'dark:[&>span:first-child]:text-primary-foreground',
    '[&>svg]:text-[var(--destructive-text)]',
  ].join(' '),
};

export const CARD_ACTIONS_CLASS = [
  'mt-5 flex flex-wrap items-center justify-between gap-3',
  'max-sm:flex-col max-sm:items-stretch max-sm:[&>button]:w-full',
].join(' ');

export const KEYBOARD_HINT_CLASS = 'text-[10px] text-muted-foreground max-sm:hidden';

export const FEEDBACK_WRAP_CLASS = '[&:empty]:hidden';

export const FEEDBACK_CLASS = [
  'mt-4 rounded-[12px] border px-4 py-3.5',
  '[&_strong]:inline-flex [&_strong]:items-center [&_strong]:gap-1.5 [&_strong]:text-[12px]',
  '[&_p]:mt-1.5 [&_p]:mb-0 [&_p]:text-xs [&_p]:leading-[1.65] [&_p]:text-muted-foreground',
].join(' ');

export const FEEDBACK_TONES = {
  correct: [
    'border-[color-mix(in_srgb,var(--accent3)_32%,var(--border))]',
    'bg-[color-mix(in_srgb,var(--accent3)_7%,var(--surface))] [&_strong]:text-accent-3',
  ].join(' '),
  wrong: [
    'border-[color-mix(in_srgb,var(--accent2)_32%,var(--border))]',
    'bg-[color-mix(in_srgb,var(--accent2)_6%,var(--surface))] [&_strong]:text-[var(--destructive-text)]',
  ].join(' '),
  neutral: 'border-border bg-surface-2',
};

export const LOADING_CLASS = 'text-center text-[13px] text-muted-foreground';

/* ── Saved + results ──────────────────────────────────────────────────────── */

export const SAVED_CLASS = 'grid gap-4';
export const SAVED_TITLE_CLASS = 'm-0 text-foreground tracking-[-0.02em] [font:750_26px/1.2_var(--font-head)]';
export const SAVED_COPY_CLASS = 'm-0 max-w-[62ch] text-[12px] text-muted-foreground';
export const SAVED_LIST_CLASS = 'grid gap-3';

export const SAVE_BTN_CLASS = [
  'ms-auto grid size-8 cursor-pointer place-items-center rounded-[9px] border border-border bg-surface-2',
  'text-muted-foreground transition-[border-color,background-color,color] duration-[160ms]',
  'hover:border-accent hover:text-accent',
  'is-active:border-[color-mix(in_srgb,var(--accent)_45%,var(--border))]',
  'is-active:bg-[color-mix(in_srgb,var(--accent)_12%,var(--surface))] is-active:text-accent',
].join(' ');

export const RESULTS_CLASS = [
  'rounded-[20px] border border-border bg-surface p-[clamp(22px,3vw,34px)] text-center',
].join(' ');

export const RESULTS_TITLE_CLASS = [
  'mt-2.5 mb-1.5 text-foreground tracking-[-0.02em]',
  '[font:780_clamp(25px,3vw,34px)/1.15_var(--font-head)]',
].join(' ');

export const RESULTS_COPY_CLASS = 'm-0 text-[13px] text-muted-foreground';

export const SCORE_RING_CLASS = [
  'mx-auto mt-6 mb-5 grid size-32 place-items-center rounded-full',
  '[background:conic-gradient(var(--accent)_var(--score,0%),var(--surface2)_0)]',
  '[&>div]:flex [&>div]:size-[104px] [&>div]:flex-col [&>div]:items-center [&>div]:justify-center',
  '[&>div]:gap-0.5 [&>div]:rounded-full [&>div]:bg-surface',
  '[&_strong]:text-foreground [&_strong]:[font:750_24px/1_var(--font-head)]',
  '[&_span]:text-[9px] [&_span]:font-[700] [&_span]:text-muted-foreground',
].join(' ');

export const RESULT_STATS_CLASS = [
  'mx-auto grid max-w-[460px] grid-cols-3 gap-2.5',
  '[&>div]:flex [&>div]:flex-col [&>div]:gap-0.5 [&>div]:rounded-[12px]',
  '[&>div]:border [&>div]:border-border [&>div]:bg-surface-2 [&>div]:p-[11px]',
  '[&_strong]:text-foreground [&_strong]:[font:750_18px/1.1_var(--font-head)]',
  '[&_span]:text-[9px] [&_span]:font-[700] [&_span]:text-muted-foreground',
].join(' ');

export const RESULT_ACTIONS_CLASS = 'flex flex-wrap justify-center gap-2.5';

export const REVIEW_CLASS = 'mt-7 border-t border-border pt-[22px] text-start';

export const REVIEW_TITLE_CLASS =
  'mt-0 mb-3 text-foreground tracking-[-0.02em] [font:750_15px/1.3_var(--font-head)]';

export const REVIEW_EMPTY_CLASS = 'm-0 flex items-center gap-[7px] text-[12px] text-accent-3';

const REVIEW_ITEM_BASE = 'rounded-[12px] border border-border p-3.5 [&+article]:mt-2';

export const REVIEW_ITEM_CLASS = `${REVIEW_ITEM_BASE} bg-surface-2`;

/** Saved-question cards keep the lighter surface, with tighter meta spacing. */
export const SAVED_ITEM_CLASS = `${REVIEW_ITEM_BASE} bg-surface`;

export const SAVED_META_CLASS = 'mb-2.5 flex flex-wrap gap-1.5';

export const REVIEW_QUESTION_CLASS = 'mt-0 mb-2.5 text-xs font-[650] leading-[1.55] text-foreground';

export const REVIEW_ROW_CLASS = 'mt-0 mb-1 flex items-start gap-1.5 text-[11px] leading-[1.5]';

export const REVIEW_ROW_TONES = {
  wrong: 'text-[var(--destructive-text)]',
  right: 'text-accent-3',
};

export const REVIEW_EXPLANATION_CLASS = 'mt-2 mb-0 text-[11px] leading-[1.6] text-muted-foreground';
