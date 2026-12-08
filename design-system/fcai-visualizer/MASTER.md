# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/fcai-visualizer/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** FCAI Visualizer
**Palette:** Cool White / Charcoal / Lime / Ocean
**Source of truth:** `src/styles/tailwind.css` (`:root` and `[data-theme="dark"]`)
**Machine gate:** `src/styles/colorContracts.test.js`

> This file is a record of the shipping palette, not a generator input.
> The `ui-ux-pro-max` generator's suggested colors, fonts and component CSS were **not** adopted;
> the skill run was used only to check the role split and the contrast rules in `references/pro-rules.md`.
> Every value below is copied from the stylesheet; if they disagree, the stylesheet wins.

---

## Global Rules

### Palette swatches

| Swatch | Hex | RGB | Token use |
|---|---|---|---|
| Cool White | `#D7E8FA` | 215, 232, 250 | light `--bg`, dark `--text` |
| Charcoal | `#292B38` | 41, 43, 56 | light `--text`, dark bases |
| Lime Green | `#5DF9C0` | 93, 249, 192 | `--highlight`, dark `--accent3` |
| Ocean Blue | `#3B1EFF` | 59, 30, 255 | light `--accent`, `--focus-ring` |

The reference swatch card labels Charcoal `#76542C` (a brown), which contradicts its own dark slate
fill; the pixel value `#292B38` is the one used here.

Strict role split — do not cross the roles:

- **Ocean = primary.** Primary actions, active fills, links, focus rings (light theme).
- **Lime = highlight and success.** Fill-only on light surfaces; the lime fill always pairs with `--highlight-ink`.
- **Charcoal = text and dark-theme base.** Never a brand fill.
- Deep pine (`--accent3` light) carries "success text" so the 4.5:1 contract holds where bright lime cannot
  (lime is 1.33:1 against white).

### Light theme tokens

| Role | Hex | CSS variable |
|------|-----|--------------|
| Page background | `#D7E8FA` | `--bg` |
| Surface | `#FFFFFF` | `--surface` |
| Surface 2 | `#E4EFFC` | `--surface2` |
| Surface 3 | `#BBD5F3` | `--surface3` |
| Border | `#B9CFEA` | `--border` |
| Text | `#292B38` | `--text` |
| Text muted | `#4C5364` | `--text-muted` |
| Text subtle | `#5B6273` | `--text-subtle` |
| Accent (ocean) | `#3B1EFF` | `--accent` |
| Accent hover | `#2E10D6` | `--accent-hover` |
| Accent ink (on accent) | `#FFFFFF` | `--accent-ink` |
| Accent 2 (danger) | `#94102A` | `--accent2` |
| Accent 3 (success text) | `#04543E` | `--accent3` |
| Accent 4 (brand secondary) | `#5A3BFF` | `--accent4` |
| Highlight (lime) | `#5DF9C0` | `--highlight` |
| Highlight ink | `#292B38` | `--highlight-ink` |
| Destructive text | `#94102A` | `--destructive-text` |
| Destructive ink | `#FFFFFF` | `--destructive-ink` |
| Warning text | `#5F3E00` | `--warning-text` |
| Info | `#4C5364` | `--info` |
| Link | `#2E10D6` | `--link-color` |
| Focus ring | `#3B1EFF` | `--focus-ring` |
| Input border | `#7E92B2` | `--input-border` |
| Input background | `#FFFFFF` | `--input-bg` |
| Secondary button | `#E4EFFC` | `--button-secondary` |
| Secondary button hover | `#D5E7FA` | `--button-secondary-hover` |
| Sidebar background | `#EAF2FD` | `--sidebar-bg` |
| Accent glow | `rgba(59, 30, 255, 0.12)` | `--accent-glow` |
| Accent border | `#B9CFEA` | `--accent-border` |

Chart ramp: `--chart-1 #3B1EFF`, `--chart-2 #00B383`, `--chart-3 #4C5364`, `--chart-4 #5DF9C0`, `--chart-5 #7A7BFF`, `--chart-6 #0A6B52`, `--chart-7 #94102A`, `--chart-8 #7E92B2`.

### Dark theme tokens

| Role | Hex | CSS variable |
|------|-----|--------------|
| Page background | `#14161F` | `--bg` |
| Surface | `#1B1E29` | `--surface` |
| Surface 2 | `#191C26` | `--surface2` |
| Surface 3 | `#262A38` | `--surface3` |
| Border | `#343A4C` | `--border` |
| Text | `#D7E8FA` | `--text` |
| Text muted | `#A9B8CE` | `--text-muted` |
| Text subtle | `#93A2B8` | `--text-subtle` |
| Accent | `#8B7BFF` | `--accent` |
| Accent hover | `#A79BFF` | `--accent-hover` |
| Accent ink (on accent) | `#14161F` | `--accent-ink` |
| Accent 2 (danger) | `#E5808C` | `--accent2` |
| Accent 3 (success) | `#5DF9C0` | `--accent3` |
| Accent 4 | `#8DFFE0` | `--accent4` |
| Highlight (lime) | `#5DF9C0` | `--highlight` |
| Highlight ink | `#14161F` | `--highlight-ink` |
| Destructive text | `#E5808C` | `--destructive-text` |
| Destructive ink | `#14161F` | `--destructive-ink` |
| Warning text | `#F2C078` | `--warning-text` |
| Info | `#A9B8CE` | `--info` |
| Link | `#A9A0FF` | `--link-color` |
| Focus ring | `#5DF9C0` | `--focus-ring` |
| Input border | `#6E7A95` | `--input-border` |
| Input background | `#171A23` | `--input-bg` |
| Secondary button | `#262A38` | `--button-secondary` |
| Secondary button hover | `#2E3342` | `--button-secondary-hover` |
| Sidebar background | `#10121A` | `--sidebar-bg` |
| Accent glow | `rgba(139, 123, 255, 0.16)` | `--accent-glow` |
| Accent border | `rgba(139, 123, 255, 0.30)` | `--accent-border` |

Chart ramp: `--chart-1 #8B7BFF`, `--chart-2 #5DF9C0`, `--chart-3 #A9B8CE`, `--chart-4 #C2C9FF`, `--chart-5 #E5808C`, `--chart-6 #0A6B52`, `--chart-7 #4C5364`, `--chart-8 #7E92B2`.

### Measured contrast (WCAG 2.1, sRGB)

Light:

| Pair | Ratio | Minimum |
|---|---|---|
| text on bg | 11.23 | 4.5 |
| text on surface | 14.03 | 4.5 |
| text on surface2 | 12.06 | 4.5 |
| text-muted on surface | 7.70 | 4.5 |
| text-subtle on surface | 6.11 | 4.5 |
| text-subtle on surface2 | 5.25 | 4.5 |
| accent on surface | 7.46 | 4.5 |
| accent on surface2 | 6.41 | 4.5 |
| accent-ink on accent | 7.46 | 4.5 |
| accent-ink on accent-hover | 9.72 | 4.5 |
| accent3 on surface | 8.96 | 4.5 |
| link-color on surface | 9.72 | 4.5 |
| warning-text on surface | 9.65 | 4.5 |
| destructive-text on surface | 8.87 | 4.5 |
| focus-ring on surface | 7.46 | 3 |
| input-border on input-bg | 3.16 | 3 |
| highlight-ink on highlight | 10.54 | 4.5 |
| highlight on surface | 1.33 | must stay < 3 |

Dark:

| Pair | Ratio | Minimum |
|---|---|---|
| text on bg | 14.44 | 4.5 |
| text on surface | 13.30 | 4.5 |
| text on surface2 | 13.61 | 4.5 |
| text-muted on surface | 8.25 | 4.5 |
| text-subtle on surface | 6.41 | 4.5 |
| text-subtle on surface2 | 6.56 | 4.5 |
| accent on surface | 5.04 | 4.5 |
| accent on surface2 | 5.16 | 4.5 |
| accent-ink on accent | 5.48 | 4.5 |
| accent-ink on accent-hover | 7.54 | 4.5 |
| accent3 on surface | 12.48 | 4.5 |
| link-color on surface | 7.24 | 4.5 |
| warning-text on surface | 9.96 | 4.5 |
| destructive-text on surface | 6.17 | 4.5 |
| focus-ring on surface | 12.48 | 3 |
| input-border on input-bg | 4.04 | 3 |
| highlight-ink on highlight | 13.55 | 4.5 |
| highlight on surface | 12.48 | 4.5 |

### Typography

| Role | Stack | CSS variable |
|---|---|---|
| Headings | Manrope, Segoe UI, sans-serif | `--font-head` |
| Body | Inter, Segoe UI, sans-serif | `--font-body` |
| Code / data | JetBrains Mono, Consolas, monospace | `--font-mono` |

Locale overrides arrive through `--font-locale`, set inline on `<html>` by `LocaleProvider`.

### Spacing and shape

| Token | Value | Usage |
|---|---|---|
| `--radius-sm` | `10px` | Chips, tags, small controls |
| `--radius` | `14px` | Inputs, buttons, panels |
| `--radius-lg` | `20px` | Cards, stage wrappers |
| `--sidebar-w` | `276px` | Sidebar |
| `--header-h` | `72px` | Header |
| `--transition-speed` | `0.25s` | Hover and focus transitions |

### Shadow depths

| Theme | Token | Value |
|---|---|---|
| light | `--shadow` | `0 12px 30px rgba(41, 43, 56, 0.08)` |
| light | `--shadow-sm` | `0 2px 8px rgba(41, 43, 56, 0.05)` |
| dark | `--shadow` | `0 18px 48px rgba(0, 0, 0, 0.42)` |
| dark | `--shadow-sm` | `0 4px 14px rgba(0, 0, 0, 0.28)` |

---

## Usage Rules

1. **Never hard-code a palette hex.** Use the CSS variable; warm literals (`#b58938`, `#d4af72`, `#80601f`, `#090909`, …) were swept out of the stylesheet and must not come back. `theme.css` is the only file allowed to carry a literal colour; `cssGuard.test.ts` fails the build if one appears elsewhere.
2. **Tailwind utilities map to these tokens** through `@theme inline` (`bg-surface`, `text-text-subtle`, `border-border`, `text-highlight`, …), and utilities are the styling mechanism: every feature writes literal class strings in markup, collected in a `<feature>Styles.ts` module when they repeat. There is no per-feature CSS and no scope prefix (`fmx-`, `sched-`, `cx-`, `tx-`, … are retired); `src/styles/` holds only `theme.css` (tokens), `variants.css` (dark/is-active/hocus + theme-wide element defaults), `utilities.css` (the three `@utility` entries) and `base.css` (element defaults).
3. **Active states fill with `--accent` and set `color: var(--accent-ink)`** through the `is-active:` variant (`aria-pressed`, `aria-selected`, `data-state="on"`, `data-active`). No rule may be written unlayered; utilities in the last layer already win over `base`/`components`, so unlayered and `!important` overrides are forbidden.
4. **Lime never becomes text on a light surface.** Use `--highlight` as a fill with `--highlight-ink`, or `--accent3` (deep pine) when it must read as text.
5. **When a rule swaps a shadcn focus fill for a tint, reset the descendant ink too.** `focus:text-accent-foreground` and the `focus:**:text-accent-foreground` variant paint every child, so a tinted row keeps the white primary ink unless the rule also sets `color` on `*` — this is the language-menu bug the contract test now guards.
6. **Translucent variants use `color-mix` or the opacity syntax** against the token (`bg-accent/16`, or `bg-[color-mix(in_srgb,var(--accent)_16%,transparent)]` inside a class string when the percentage needs to survive `tailwind-merge`) instead of new rgba literals.
7. **Chart and 3D colors** currently keep their own hex constants in `src/utils/*EchartsMapper.ts` and `src/features/scheduling/components/scene3d/*`; align them to this palette when touching those files.

---

## Anti-Patterns (Do NOT Use)

- Inconsistent styling — one token set, one accent role.
- Poor contrast ratios — the contract test decides, not the eye.
- White primary ink on a tinted (not solid accent) fill.
- Emojis as icons — use SVG icons (Heroicons, Lucide).
- Missing `cursor: pointer` on clickable elements.
- Layout-shifting hover transforms.
- Instant state changes — transition in the 150–300ms band.
- Invisible focus states — `--focus-ring` must stay ≥ 3:1 against its surface.
- Lime text on white or cool-white surfaces (1.33:1).

---

## Pre-Delivery Checklist

Before delivering any UI code, verify:

- [ ] All colors come from `var(--…)` tokens; no palette hex literals added
- [ ] Both themes checked: light and `[data-theme="dark"]`
- [ ] `npx vitest run src/styles` passes (`colorContracts` + `cssGuard`)
- [ ] No feature CSS, scope prefix, `@apply`, unlayered rule or `!important` added
- [ ] Contrast 4.5:1 for text, 3:1 for focus rings and input borders
- [ ] Lime is used only as a fill (with `--highlight-ink`) or as dark-theme text
- [ ] Focus and hover rows keep a readable ink on tinted fills
- [ ] Focus states visible for keyboard navigation
- [ ] `prefers-reduced-motion` respected
- [ ] RTL (`/ar`) checked — spacing uses logical properties
- [ ] No emojis used as icons
- [ ] No content hidden behind the fixed header or dock
- [ ] No horizontal scroll at 375px
