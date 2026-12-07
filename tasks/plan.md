# Implementation Plan: FCAI-Visualizer Strict TypeScript Migration

## Overview
Migrate `birdbox219/FCAI-Visualizer` from React JavaScript (`.js`/`.jsx`) to strict, idiomatic TypeScript (`.ts`/`.tsx`) with zero runtime or logic changes. Existing JSDoc annotations (`@typedef`, `@param`, `@returns`, `@type`, `@template`) will be converted into native TypeScript interfaces/types, redundant JSDoc type tags will be removed while preserving descriptive TSDoc comments, and `any` will be banned. Because `npm run verify` already runs `eslint . && tsc && node scripts/i18n-check.mjs && vitest run && vite build`, we migrate incrementally bottom-up so every task leaves the codebase green.

## Architecture Decisions
- **Incremental interop (`allowJs: true` → `allowJs: false`)**: Allows `.ts`/`.tsx` and `.js`/`.jsx` to coexist during migration so every task can be verified independently.
- **No directory reorganization during migration**: Keep existing paths (`src/pages/Searching.jsx`, `src/store/`, `src/components/shared/` vs. `src/shared/components/`) as-is so diffs remain strictly type-only and easy to audit.
- **Strict typing conventions**: Use `interface [ComponentName]Props` (avoid `React.FC` unless `children` requires it), separate type imports with `import type { ... }`, explicitly type `useState`/`useRef`/`useReducer` when inference is insufficient, use built-in React event types, and use `unknown` + narrowing or `// TODO: Define strict type` whenever JSDoc is incomplete.
- **Task list target**: `tasks/todo.md`.

## Dependency Order
1. Tooling & TS Config (`tsconfig.json`, `eslint.config.js`, `src/vite-env.d.ts`)
2. Pure Foundations (`src/domain/algorithms/`, `src/lib/`, `src/audio/`, `src/shared/styles/`)
3. i18n, Data & Hooks (`src/i18n/`, `src/data/`, `src/hooks/`)
4. Application Engines, Utils & Stores (`src/application/`, `src/algorithms/`, `src/utils/`, `src/store/`)
5. UI Primitives & App Shell (`src/components/ui/`, `src/components/shared/`, `src/shared/components/`, `src/shared/layout/`, `src/app/`, `src/App.tsx`, `src/main.tsx`)
6. Feature Vertical Slices (14 independent feature modules under `src/features/` + remaining `src/pages/` and `src/components/scheduling/`)
7. Strictness Lock-In (resolve `// TODO: Define strict type` markers, set `allowJs: false` + `strict: true`, final `npm run verify`)

## Task List

### Phase 1: Tooling & Pure Foundations
- [ ] Task 1: Configure TypeScript, ESLint TS support, `src/vite-env.d.ts`, and missing `@types/*`
- [ ] Task 2: Migrate `src/domain/algorithms/`
- [ ] Task 3: Migrate `src/lib/`, `src/audio/`, and `src/shared/styles/`

### Checkpoint 1: Foundation
- [ ] `npm run verify` passes with `.ts`/`.tsx` interop verified

### Phase 2: i18n, Data & Hooks
- [ ] Task 4: Migrate `src/i18n/` core
- [ ] Task 5: Migrate `src/i18n/LocaleContext` and `LocaleProvider`
- [ ] Task 6: Migrate `src/data/` core
- [ ] Task 7: Migrate `src/data/` specialized sets
- [ ] Task 8: Migrate `src/hooks/` Batch 1
- [ ] Task 9: Migrate `src/hooks/` Batch 2

### Checkpoint 2: i18n, Data & Hooks
- [ ] `node scripts/i18n-check.mjs`, Vitest, and `npm run verify` pass

### Phase 3: Application Engines, Utils & Stores
- [ ] Task 10: Migrate `src/application/AlgorithmRegistry` and tests
- [ ] Task 11: Migrate `src/application/algorithms/` and `src/application/courses/`
- [ ] Task 12: Migrate legacy `src/algorithms/`
- [ ] Task 13: Migrate `src/utils/` ECharts mappers and helpers
- [ ] Task 14: Migrate `src/store/`

### Checkpoint 3: Engines, Utils & Stores
- [ ] All engine, mapper, and store tests + `npm run verify` pass

### Phase 4: UI Primitives & App Shell
- [ ] Tasks 15–20: Migrate `src/components/ui/` primitives (6 batches)
- [ ] Checkpoint 4A: All UI primitives typed; `npm run verify` green
- [ ] Task 21: Migrate `src/components/shared/` Batch 1
- [ ] Task 22: Migrate `src/components/shared/` Batch 2 + `src/shared/components/`
- [ ] Task 23: Migrate `src/shared/layout/` state & helpers
- [ ] Task 24: Migrate `src/shared/layout/` components
- [ ] Task 25: Migrate `src/app/`, `src/App.tsx`, `src/main.tsx`, and update `index.html`

### Checkpoint 4B: App Shell
- [ ] `npm run verify` passes

### Phase 5: Feature Vertical Slices
- [ ] Tasks 26–32 (Phase 5A): home + About/courses, sorting, searching, compare, data-structures, graphs, hashing
- [ ] Checkpoint 5A: `npm run verify` green
- [ ] Tasks 33–39 (Phase 5B): trees, suffix, algorithm-design, scheduling, compression, file-management, practice
- [ ] Checkpoint 5B: Zero `.js`/`.jsx` files remain under `src/`; `npm run verify` passes

### Phase 6: Strictness Lock-In
- [ ] Task 40: Audit and resolve `// TODO: Define strict type` markers and verify zero `any` usages in `src/`
- [ ] Task 41: Convert `src/styles/colorContracts.test.js` → `.ts`, lock `tsconfig.json` (`strict: true`, `allowJs: false`), and run full `npm run verify`

## Risks and Mitigations
| Risk | Impact | Mitigation |
|------|--------|------------|
| Incomplete JSDoc in older `src/algorithms/` or `src/features/` files | High | Infer strict shapes from call sites/tests; use `unknown` + narrowing or `// TODO: Define strict type` (never `any`), then resolve in Task 40. |
| Features exceeding ~5 files | Med | Split any large feature into (A) engine/store/hooks/styles and (B) components/page/routes. |
| Third-party type gaps (ECharts, Radix/shadcn, i18next, Lucide, Three.js) | Med | Verify/add `@types/*` in Task 1 and use official library types. |
| Active PRs on `main` causing merge conflicts | High | Work on dedicated `refactor/typescript-migration` branch with clean phase commits. |
