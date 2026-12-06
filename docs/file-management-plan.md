# File Management & Processing (IS321) — Implementation Plan

Full engineering plan for adding the **File Management & Processing (IS321)** course and interactive visualizers to **AlgoVs (FCAI-Visualizer)**, incorporating the unified **File Storage + AVAIL LIST** model and scoped **Microsoft Fluent UI React v9 (`@fluentui/react-components`)** integration.

> **Status:** Planning document only — no application code is modified by this file.

---

## 1. Scope & Pedagogical Design

Based on the IS321 course lectures and the unified linked-canvas layout, the feature presents **all interconnected file structures on one synchronized interactive page** under a new standalone course (`file-management`) at `/courses/file-management/workbench` (plus `/courses/file-management` course home):

### Unified Linked File Management Workbench (`/courses/file-management/workbench`)
**All 4 file structures + raw physical bytes live together in one canvas driven by one unified interaction panel**, so every Insert, Delete, Update, Search, or Compaction step animates across every affected table and pointer chain simultaneously:

1. **Left Column — Data File + Inline `*` AVAIL LIST + Physical Byte Tape (Lectures 1–4):**
   - **AVAIL List Header Box:** Positioned above the Data File (`-1` when empty, or head offset/RRN), connected by curved SVG arrows into the `*` column of deleted rows.
   - **Data File Table:** Entry-sequenced records (`* AVAIL`, `Offset`, `Size`, `PK`, `Secondary Key`, `Title`, `Status`). Deleting a record writes `*prev|size|` directly into the row and its bytes.
   - **Physical Byte Tape:** Renders every byte of the file with its byte-offset ruler underneath, color-coded by token role (`prefix`, `data`, `delim`, `pad`, `tombstone` `*`). Switching field encoding (`Delimiter |`, `Length Prefix`, `Fixed Width`, `Key=Value`) recalculates the byte tape and updates all index byte offsets live.
   - **Space Reclamation & Compaction:** `Insert` walks the `*` AVAIL chain (`First-Fit`, `Best-Fit`, `Worst-Fit`), reclaims a hole (showing `Internal Fragmentation` `-` padding or `External Fragmentation` remainder split `*next|rem|`), or appends to EOF. `Sequential Scan` skips `*` deleted records; `Compact File` removes all holes and rebuilds offsets across all indexes.
2. **Right Column (Stacked & SVG-Linked) — Indexes (Lecture 5 / Ch 7):**
   - **Top-Right — Primary Index (Sorted):** `(PrimaryKey, ByteOffset)` with an **Intra-File Sync Flag** (`SYNCED` / `DIRTY`) and SVG arrows pointing to Data File rows.
   - **Middle-Right — Secondary Index:** `(SecondaryKey, HeadPtr)` (with optional toggle to `Flat` or `Inverted List` views) connected by right-side SVG loop arrows down into the Label ID List.
   - **Bottom-Right — Label ID List File (Linked List):** `(Idx, Ref, Next)` storing linked references per Secondary Key, pointing into the Primary Index (`Late Binding`, default — protects against stale deletes) or directly to Data File offsets (`Early/Tight Binding`).

---

## 2. Feature Boundaries & Directory Layout

All feature logic, state, UI, and tests live inside `src/features/file-management/`:

```text
src/features/file-management/
  routes.js                          # Route under /courses/file-management/workbench
  fileManagementStore.js             # Zustand store owning unified file/index state, drafts, steps, playback, speed, code lang
  fileManagementStore.test.js        # Store action, validation, playback, and reset tests
  FileManagementPage.jsx             # Thin route shell wrapping <FluentProvider> and forwarding store state/actions
  hooks/
    useFileManagement.js             # PlaybackDock timer (respects reduced motion), unmount reset
  engine/
    presets.js                       # FCAI IS321 lecture preset (Data File + Primary + Secondary + Label ID List)
    listings.js                      # Synchronized C++ (fstream) & pseudocode listings + line index constants
    encoding.js                      # Pure field/record byte encoding (Delimiter |, Length Prefix, Fixed Width, Key=Value)
    unifiedFileEngine.js             # Pure command engine: Insert (AVAIL First/Best/Worst-Fit), Delete (* tombstone),
                                     #   Search PK, Search Secondary -> Label ID List, Seq Scan (skip *), Compact File
    index.js                         # Barrel export
    fileManagement.test.js           # Vitest suite covering encoding, AVAIL *, indexing, binding, and codeLine bounds
  components/
    FluentThemeBridge.jsx            # Custom Fluent v9 light/dark + RTL provider bridged to AlgoVs tokens
    FluentControlPrimitives.jsx      # Custom forwardRef + makeStyles + mergeClasses + canUseDOM wrappers
    FileManagementHeader.jsx         # Fluent Toolbar + metrics Badges + Code drawer toggle + Reset preset
    FileManagementRail.jsx           # ONE unified Fluent control panel (encoding, fit, binding, insert, delete, search, compact)
    UnifiedFileStage.jsx             # Single linked canvas: AVAIL Header -> Data File (* column) + Physical Byte Tape
                                     #   on left; Primary Index -> Secondary Index -> Label ID List on right + SVG arrows
```

---

## 3. Architecture & Data Flow

Follows AlgoVs's strict decoupling rule (no algorithm logic inside React components):

1. **Pure Functional Engine (`engine/unifiedFileEngine.js` + `engine/encoding.js`):**
   - Signatures follow `(state, operationPayload) => { state, steps, error? }`.
   - Never mutate input state; deep-clone snapshots placed inside each `Step`.
   - Every `Step` emits:
     - `codeLine` (0-based index into `listings.js`)
     - `msgKey` (under `fileManagement:steps.*`) and `msgParams` (verified by `src/application/stepKeys.test.js`)
     - `tagKey` (short badge label)
     - Unified snapshot fields (`availHeader`, `slots`, `tape`, `primaryIndex`, `secIndexRows`, `labelList`, `ramBuffer`, `syncOk`, `hlSlotOffsets`, `hlPks`, `hlSecKeys`, `hlLabelIdxs`, `arrows`).
2. **Zustand Store (`fileManagementStore.js`):**
   - Persists code language preference via `fcai_visualizer_lang` (matching `hashingStore.js` / `compressionStore.js`).
   - Holds unified `fileState`, `draft`, `steps`, `stepIdx`, `playing`, `speed`, `lang`, `codeOpen`, and `errorKey`.
3. **Playback Hook (`hooks/useFileManagement.js`):**
   - Drives `setTimeout` playback using shared `SPEED_DELAYS`, collapses delay to `0` under `prefers-reduced-motion: reduce`, and resets store state on unmount.
4. **Shared AlgoVs Components (Untouched):**
   - `PlaybackDock` (`src/components/shared/PlaybackDock.jsx`) with `namespace="fileManagement:visualizer"`.
   - `CodePanel` (`src/components/shared/CodePanel.jsx`) consuming `codeByLang` + `activeLine`.
   - `SvgCameraViewport` (`src/shared/components/SvgCameraViewport.jsx`) optional for panning/zooming wide linked layouts.

---

## 4. Fluent UI React v9 (`@fluentui/react-components`) Usage Specification

### 4.1 Package Installation & Bundle Isolation
Add to `package.json` dependencies:
- `@fluentui/react-components` (includes `@fluentui/react-theme`, `@fluentui/react-utilities`, `@griffel/react`)
- `@fluentui/react-icons` (used only inside `src/features/file-management/` where Fluent toolbar/grid icons are needed; navigation/course icons in `routes.js` & `courses.js` stay on `lucide-react` per `Sidebar.jsx` conventions)

Update `vite.config.js` `manualChunks` (if configured) so `@fluentui/*` and `@griffel/*` load lazily **only** when a `/courses/file-management/*` route is visited via `React.lazy()` in `src/App.jsx`. Zero impact on initial bundle size for Home or other courses.

### 4.2 Scoped `<FluentProvider>` & Theme/RTL Bridging (`FluentThemeBridge.jsx`)
- **Do not** wrap the whole app in `<FluentProvider>`; scope it strictly inside `FileManagementPage.jsx` so Tailwind v4 `@layer base` and existing shadcn/Radix pages remain untouched.
- Read `theme` (`'light' | 'dark'`) from `useTheme()` (`src/shared/layout/useTheme.js`) and `isRTL` from `useLocale()` (`src/hooks/useLocale.js`).
- Build custom AlgoVs-aligned Fluent themes using `createLightTheme` / `createDarkTheme` from `@fluentui/react-components` with a 16-stop `BrandVariants` ramp centered on AlgoVs's gold accent (`#b58938` light / `#d4af72` dark), and override `colorNeutralBackground1` / `colorNeutralStroke1` tokens to match `--surface` and `--border`.
- Pass `dir={isRTL ? 'rtl' : 'ltr'}` to `<FluentProvider applyStylesToPortals={true}>` so Griffel logical CSS properties and portal popups (Dropdown/Menu/Tooltip) flip cleanly in Arabic (`ar`).

### 4.3 Mandatory Patterns from `.agents/skills/fluentui/SKILL.md`
Any custom component or wrapper authored for the Fluent UI layer (`FluentControlPrimitives.jsx` and Fluent-styled UI components) **must** follow these rules from `.agents/skills/fluentui/SKILL.md`:
1. **`React.forwardRef` (`ForwardRefComponent`):** Never use `React.FC`. Every custom Fluent component wraps its render with `React.forwardRef((props, ref) => ...)` and sets `.displayName`.
2. **Design Tokens Only (`@fluentui/react-theme` + `@griffel/react`):** Define styles with `makeStyles()` referencing `tokens.*` (e.g., `tokens.colorNeutralBackground2`, `tokens.colorPaletteRedBackground2`, `tokens.spacingHorizontalM`, `tokens.borderRadiusMedium`, `tokens.fontFamilyMonospace`). Never hardcode hex colors, pixel font sizes, or raw spacing inside Griffel styles.
3. **`mergeClasses()` Argument Order:** Always pass the consumer's `className` as the **last** argument:
   ```jsx
   className={mergeClasses(styles.root, isActive && styles.active, props.className)}
   ```
4. **SSR / Non-DOM Safety (`canUseDOM`):** Guard any `window` / `document` / `ResizeObserver` access inside Fluent UI components or SVG measurement hooks with `canUseDOM()` from `@fluentui/react-utilities`.
5. **Component Architecture Separation:** Keep style hooks (`use*Styles`), state/logic hooks, and render views cleanly separated, with zero algorithm logic inside UI components.

### 4.4 Fluent UI v9 Component Mapping
| UI Element | Fluent UI v9 Component | Purpose |
|---|---|---|
| Topic & Format Switchers | `TabList` + `Tab` | Switch Field Structure (`Fixed`, `Length`, `Delimiter`, `Key=Value`), Record Mode, Fit Strategy, Secondary Mode |
| Top Action & Metric Strip | `Toolbar`, `ToolbarButton`, `Badge` | Reset preset, Code drawer toggle, Live byte/frag/I/O counters |
| Control Rail Forms | `Field`, `Input`, `Dropdown` + `Option`, `Switch`, `Button` | Append record fields, Search key, RRN seek, Remainder policy switch (`Internal` vs `External`), Coalesce/Compact |
| Logical Records / Offset / Index Tables | `DataGrid`, `DataGridHeader`, `DataGridRow`, `DataGridCell` (or `Table`) | Accessible keyboard-navigable tables for Logical Records, Byte-Offset Index, Primary Index, and Secondary Index |
| Sync & Validation Feedback | `MessageBar` / `Badge` | Intra-file Sync status (`SYNCED` / `OUT_OF_SYNC`) and inline validation notices |

*(Custom visual elements not provided by Fluent UI — specifically the **Physical Byte Tape** character/offset cells and **SVG Pointer Overlays** for the `*` AVAIL LIST chain and Cross-Table Index arrows — use semantic SVG/HTML styled with `fmx-*` classes in `src/styles/tailwind.css` using AlgoVs CSS variables.)*

---

## 5. Routes, Catalog, Styling & i18n Integration

### 5.1 Catalog & Home Integration
1. **`src/data/courses.js`:**
   - Export `fileManagementCourse` (`id: 'file-management'`, `heroArt: 'file-management'`, `color: 'blue'` or new `'teal'` token, `lessonCount: 1`) with topic:
     - `workbench` (Unified File Storage, `*` AVAIL LIST & Linked Indexes)
   - Append `fileManagementCourse` to `COURSES`.
2. **`src/pages/courses/FileManagement/FileManagementHome.jsx`:**
   - Thin wrapper rendering `<CourseOverview course={fileManagementCourse} />` (matching `InformationTheoryHome.jsx`).
3. **`src/features/home/CourseHeroIllustrations.jsx` & `courseHeroVisuals.js`:**
   - Add `FileManagementVisual` SVG illustration (showing record blocks, `*` AVAIL link, and index pointers) and register `'file-management': FileManagementVisual`.

### 5.2 Routing (`src/features/file-management/routes.js` & `src/app/routes.js`)
- Add `course-file-management` to `COURSE_HOME_ROUTES` in `src/app/routes.js` (`path: '/courses/file-management'`, `nav.order: 10`).
- Export `FILE_MANAGEMENT_ROUTES` from `src/features/file-management/routes.js`:
  - `file-management-workbench`: `courses/file-management/workbench` (`titleKey: 'catalog:topic.workbench.title'`)
- Merge `...FILE_MANAGEMENT_ROUTES` into `ROUTES` in `src/app/routes.js`. `Sidebar`, `Header`, `CourseOverview`, and `smokeRouteList()` consume `ROUTES` automatically.

### 5.3 Styling (`src/styles/tailwind.css`)
- Add scoped `fmx-*` selectors under `@layer app` for the byte tape, `*` tombstone highlights, and unified SVG pointer overlay. No separate CSS files.

### 5.4 Internationalization (`src/i18n/locales/{en,ar,ja,zh}/`)
- Create `fileManagement.json` in **all 4 locales** (`en`, `ar`, `ja`, `zh`) covering:
  - `visualizer.*` (required by `PlaybackDock` when `namespace="fileManagement:visualizer"`)
  - `controls.*`, `metrics.*`, `formats.*`, `errors.*`, and `steps.*` (every `msgKey` emitted by `unifiedFileEngine.js`).
- Add `course.file-management.*` and `topic.workbench.*` to `catalog.json` across all 4 locales.
- Add `routes.file-management` to `common.json` across all 4 locales.
- Keep `{{param}}` placeholders and plural suffixes (`_one` / `_other` — never nested plural objects) synchronized so `npm run i18n:check` passes.

---

## 6. Verification & Testing Plan

1. **Unit Tests (`src/features/file-management/engine/fileManagement.test.js`):**
   - Verify byte-tape compilation & exact byte offsets across all 4 field modes (`delimiter`, `length`, `fixed`, `keyword`), including remapping `*` AVAIL pointers on mode switch.
   - Verify `opSeqScan` skips `*`-marked deleted records and reports accurate I/O counts.
   - Verify `*` AVAIL LIST push/pop: `*prev|size|` tombstones written into tape, `AVAIL List Header` updates, `First-Fit` / `Best-Fit` / `Worst-Fit` hole selection, `Internal` vs `External` fragmentation remainder splitting, and full storage compaction (updating all index offsets).
   - Verify Primary Index + Secondary Index + Label ID List linked updates, `late` vs `early` binding deletion behavior, and `Intra-File Sync Flag`.
   - Verify every emitted step `codeLine` stays within bounds of `listings.js`.
2. **Store Tests (`src/features/file-management/fileManagementStore.test.js`):**
   - Verify action dispatching, invalid input errors (no state corruption), playback stepping (`next`, `prev`, `seek`, `resetPlayback`), and unmount reset.
3. **Contract & Locale Tests:**
   - Update `src/app/routes.test.js` (ensure `fileManagement` namespace is checked if needed and all new course/topic routes resolve).
   - Update `src/application/stepKeys.test.js` to load `'fileManagement'` namespace and assert every `msgKey` emitted by `unifiedFileEngine.js` resolves without raw keys or missing `{{param}}` interpolations.
4. **Full CI & Layout Smoke Gates:**
   - Run narrowest tests first: `.\npm.cmd run test -- src/features/file-management`
   - Run full verification: `.\npm.cmd run verify` (`eslint` + `tsc` + `i18n:check` + `vitest run` + `vite build`)
   - Run responsive Playwright layout smoke: `.\npm.cmd run smoke:layout` (verifies zero horizontal overflow and zero clipped controls on 390×844 phone and 768×1024 tablet viewports for `/courses/file-management` and `/courses/file-management/workbench`).
