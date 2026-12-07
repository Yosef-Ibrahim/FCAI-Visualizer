# Task Checklist: FCAI-Visualizer TypeScript Migration

## Phase 1: Tooling & Pure Foundations
- [ ] Task 1: Configure `tsconfig.json`, `eslint.config.js`, `src/vite-env.d.ts`, and missing `@types/*` in `package.json`
- [ ] Task 2: Migrate `src/domain/algorithms/`
- [ ] Task 3: Migrate `src/lib/`, `src/audio/`, and `src/shared/styles/`

### Checkpoint 1
- [ ] `npm run verify` passes; `.ts`/`.tsx` interop verified

## Phase 2: i18n, Data & Hooks
- [ ] Task 4: Migrate `src/i18n/` core (`config`, `exists`, `format`, `i18n`, `stepText`)
- [ ] Task 5: Migrate `src/i18n/LocaleContext` and `LocaleProvider`
- [ ] Task 6: Migrate `src/data/` core (`courses`, `courses.test`, `algorithmData`, `creators`, `listingFragments`)
- [ ] Task 7: Migrate `src/data/` specialized sets (`algorithmDesignData`, `schedulingData`, `advancedStructureCode`, `intervalTreeImplementation`, `treeImplementations`)
- [ ] Task 8: Migrate `src/hooks/` Batch 1 (`useLang`, `useLocale`, `useT`, `use-mobile`, `useViewportMode`)
- [ ] Task 9: Migrate `src/hooks/` Batch 2 (`use-highlighted-code`, `useSortingEngine`)

### Checkpoint 2
- [ ] `node scripts/i18n-check.mjs`, Vitest, and `npm run verify` pass

## Phase 3: Application Engines, Utils & Stores
- [ ] Task 10: Migrate `src/application/AlgorithmRegistry` and tests
- [ ] Task 11: Migrate `src/application/algorithms/` and `src/application/courses/`
- [ ] Task 12: Migrate legacy `src/algorithms/`
- [ ] Task 13: Migrate `src/utils/` ECharts mappers and helpers
- [ ] Task 14: Migrate `src/store/`

### Checkpoint 3
- [ ] All engine, mapper, and store tests + `npm run verify` pass

## Phase 4: UI Primitives & App Shell
- [ ] Task 15: Migrate `src/components/ui/` Batch 1 (Buttons & Inputs)
- [ ] Task 16: Migrate `src/components/ui/` Batch 2 (Form Controls)
- [ ] Task 17: Migrate `src/components/ui/` Batch 3 (Layout & Containers)
- [ ] Task 18: Migrate `src/components/ui/` Batch 4 (Navigation & Overlays)
- [ ] Task 19: Migrate `src/components/ui/` Batch 5 (Feedback & Display)
- [ ] Task 20: Migrate `src/components/ui/` Batch 6 (Data & Specialty)

### Checkpoint 4A
- [ ] All `src/components/ui/` files typed; `npm run verify` green

- [ ] Task 21: Migrate `src/components/shared/` Batch 1 (`classTokens`, `StageCard`, `PlaybackDock`, `IndexedTextStrip`)
- [ ] Task 22: Migrate `src/components/shared/` Batch 2 (`CodePanel`, `ComplexityPanel`, `AdvancedCodeWorkbench`, `EChartsPanelCanvas`) + `src/shared/components/SvgCameraViewport`
- [ ] Task 23: Migrate `src/shared/layout/` state & helpers
- [ ] Task 24: Migrate `src/shared/layout/` components
- [ ] Task 25: Migrate `src/app/`, `src/App.tsx`, `src/main.tsx`, and update `index.html`

### Checkpoint 4B
- [ ] `npm run verify` passes

## Phase 5: Feature Vertical Slices
- [ ] Task 26: Migrate `src/features/home/` + `src/pages/` (`About`, `courses`)
- [ ] Task 27: Migrate `src/features/sorting/` + `Sorting`
- [ ] Task 28: Migrate `src/features/searching/` + `Searching`
- [ ] Task 29: Migrate `src/features/compare/`
- [ ] Task 30: Migrate `src/features/data-structures/`
- [ ] Task 31: Migrate `src/features/graphs/`
- [ ] Task 32: Migrate `src/features/hashing/`

### Checkpoint 5A
- [ ] `npm run verify` passes

- [ ] Task 33: Migrate `src/features/trees/`
- [ ] Task 34: Migrate `src/features/suffix/`
- [ ] Task 35: Migrate `src/features/algorithm-design/`
- [ ] Task 36: Migrate `src/features/scheduling/` + `src/components/scheduling/`
- [ ] Task 37: Migrate `src/features/compression/`
- [ ] Task 38: Migrate `src/features/file-management/`
- [ ] Task 39: Migrate `src/features/practice/`

### Checkpoint 5B
- [ ] Zero `.js`/`.jsx` files remain under `src/`; `npm run verify` passes

## Phase 6: Strictness Lock-In
- [ ] Task 40: Audit and resolve `// TODO: Define strict type` markers and verify zero `any` usages in `src/`
- [ ] Task 41: Convert `src/styles/colorContracts.test.js` → `.ts`, lock `tsconfig.json` (`strict: true`, `allowJs: false`), and run full `npm run verify`
