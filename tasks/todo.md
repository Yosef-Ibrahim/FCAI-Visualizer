# Task Checklist: FCAI-Visualizer TypeScript Migration

## Phase 1: Tooling & Pure Foundations
- [x] Task 1: Configure `tsconfig.json`, `eslint.config.js`, `src/vite-env.d.ts`, and missing `@types/*` in `package.json`
- [x] Task 2: Migrate `src/domain/algorithms/`
- [x] Task 3: Migrate `src/lib/`, `src/audio/`, and `src/shared/styles/`

### Checkpoint 1
- [x] `npm run verify` passes; `.ts`/`.tsx` interop verified

## Phase 2: i18n, Data & Hooks
- [x] Task 4: Migrate `src/i18n/` core (`config`, `exists`, `format`, `i18n`, `stepText`)
- [x] Task 5: Migrate `src/i18n/LocaleContext` and `LocaleProvider`
- [x] Task 6: Migrate `src/data/` core (`courses`, `courses.test`, `algorithmData`, `creators`, `listingFragments`)
- [x] Task 7: Migrate `src/data/` specialized sets (`algorithmDesignData`, `schedulingData`, `advancedStructureCode`, `intervalTreeImplementation`, `treeImplementations`)
- [x] Task 8: Migrate `src/hooks/` Batch 1 (`useLang`, `useLocale`, `useT`, `use-mobile`, `useViewportMode`)
- [x] Task 9: Migrate `src/hooks/` Batch 2 (`use-highlighted-code`, `useSortingEngine`)

### Checkpoint 2
- [x] `node scripts/i18n-check.mjs`, Vitest, and `npm run verify` pass

## Phase 3: Application Engines, Utils & Stores
- [x] Task 10: Migrate `src/application/AlgorithmRegistry` and tests
- [x] Task 11: Migrate `src/application/algorithms/` and `src/application/courses/`
- [x] Task 12: Migrate legacy `src/algorithms/`
- [x] Task 13: Migrate `src/utils/` ECharts mappers and helpers
- [x] Task 14: Migrate `src/store/`

### Checkpoint 3
- [x] All engine, mapper, and store tests + `npm run verify` pass

## Phase 4: UI Primitives & App Shell
- [x] Task 15: Migrate `src/components/ui/` Batch 1 (Buttons & Inputs)
- [x] Task 16: Migrate `src/components/ui/` Batch 2 (Form Controls)
- [x] Task 17: Migrate `src/components/ui/` Batch 3 (Layout & Containers)
- [x] Task 18: Migrate `src/components/ui/` Batch 4 (Navigation & Overlays)
- [x] Task 19: Migrate `src/components/ui/` Batch 5 (Feedback & Display)
- [x] Task 20: Migrate `src/components/ui/` Batch 6 (Data & Specialty)

### Checkpoint 4A
- [x] All `src/components/ui/` files typed; `npm run verify` green

- [x] Task 21: Migrate `src/components/shared/` Batch 1 (`classTokens`, `StageCard`, `PlaybackDock`, `IndexedTextStrip`)
- [x] Task 22: Migrate `src/components/shared/` Batch 2 (`CodePanel`, `ComplexityPanel`, `AdvancedCodeWorkbench`, `EChartsPanelCanvas`) + `src/shared/components/SvgCameraViewport`
- [x] Task 23: Migrate `src/shared/layout/` state & helpers
- [x] Task 24: Migrate `src/shared/layout/` components
- [x] Task 25: Migrate `src/app/`, `src/App.tsx`, `src/main.tsx`, and update `index.html`

### Checkpoint 4B
- [x] `npm run verify` passes

## Phase 5: Feature Vertical Slices
- [x] Task 26: Migrate `src/features/home/` + `src/pages/` (`About`, `courses`)
- [x] Task 27: Migrate `src/features/sorting/` + `Sorting`
- [x] Task 28: Migrate `src/features/searching/` + `Searching`
- [x] Task 29: Migrate `src/features/compare/`
- [x] Task 30: Migrate `src/features/data-structures/`
- [x] Task 31: Migrate `src/features/graphs/`
- [x] Task 32: Migrate `src/features/hashing/`

### Checkpoint 5A
- [x] `npm run verify` passes

- [x] Task 33: Migrate `src/features/trees/`
- [x] Task 34: Migrate `src/features/suffix/`
- [x] Task 35: Migrate `src/features/algorithm-design/`
- [x] Task 36: Migrate `src/features/scheduling/` + `src/components/scheduling/`
- [x] Task 37: Migrate `src/features/compression/`
- [x] Task 38: Migrate `src/features/file-management/`
- [x] Task 39: Migrate `src/features/practice/`

### Checkpoint 5B
- [x] Zero `.js`/`.jsx` files remain under `src/`; `npm run verify` passes

## Phase 6: Strictness Lock-In
- [x] Task 40: Audit and resolve `// TODO: Define strict type` markers and verify zero `any` usages in `src/`
- [x] Task 41a: Convert `src/styles/colorContracts.test.js` → `.ts`, lock `allowJs: false`, enable `alwaysStrict`, `strictBindCallApply`, `strictFunctionTypes`, `useUnknownInCatchVariables`, `noImplicitThis`, and clear all strict errors across core/shared/app/UI layers (`npm run verify` green)
- [ ] Task 41b: Convert remaining JSDoc tags and resolve `strictNullChecks` + `noImplicitAny` diagnostics across `src/features/*` and `src/components/scheduling/*` (4,289 errors in 308 files), then flip `"strict": true` in `tsconfig.json`
