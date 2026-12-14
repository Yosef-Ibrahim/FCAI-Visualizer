# AGENTS.md — FCAI-Visualizer (AlgoVs)

Educational algorithm & data-structure visualizer built for FCAI-CU students.
React 19 + Vite 8, plain JavaScript/JSX (**no TypeScript**), SVG and ECharts
rendering, deployed to Vercel. Algorithm logic is deliberately decoupled from React.

## Commands

Node 24.x and 26.x are supported (`engines: ^24 || ^26`); `.node-version`
keeps 24.x as the portable tooling default.

### Choosing a Node setup (developers and AI agents)

- If Node 24.x or 26.x is already available, use ordinary `npm` commands. The
  portable setup is optional.
- If a developer prefers not to install or upgrade Node globally, Windows
  x64/ARM64 users can use the shared **portable, project-local Node** tooling:
  run `powershell -ExecutionPolicy Bypass -File .\scripts\setup-node.ps1` once,
  then use `.\npm.cmd <args>` (for example, `.\npm.cmd install`). The launcher
  selects the local runtime for npm and child scripts without changing the
  system installation or persistent PATH. To install Node 26 and select it,
  run `powershell -ExecutionPolicy Bypass -File .\scripts\setup-node.ps1 -Version 26.14.0`,
  then set `$env:FCAI_NODE_VERSION='26.14.0'` before using `.\npm.cmd`.
- AI agents: respect the developer's chosen setup. When they request a local
  runtime on Windows, use this tooling rather than installing Node globally.
  If `.tools/` already contains the pinned runtime, use `.\npm.cmd` directly.
- `.node-version`, `scripts/setup-node.ps1`, and `npm.cmd` are shared tooling;
  keep them in Git. Downloaded `.tools/` contents and `node_modules/` stay ignored.
  `.node-version` selects the default Node 24 release; CI tests both 24.x and
  26.x. This installer is Windows-only; on macOS/Linux use an existing
  supported Node release or a user-local version manager.

The commands below use the optional Windows launcher; replace `.\npm.cmd` with
`npm` when using your own Node 24.x or 26.x installation.

```powershell
.\npm.cmd run dev        # Vite dev server
.\npm.cmd run lint       # ESLint (flat config) — must pass before finishing work
.\npm.cmd run typecheck  # tsc, scoped to the i18n layer
.\npm.cmd run i18n:check # locale bundles stay in sync with `en`
.\npm.cmd run test       # Vitest — the pure logic layers
.\npm.cmd run test:watch # Vitest in watch mode while you work
.\npm.cmd run test:whitebox # ESLint + Vitest coverage + build + layout smoke
.\npm.cmd run build      # production build (Vercel deploys with this)
.\npm.cmd run preview    # serve the dist/ build
.\npm.cmd run smoke:layout # responsive layout smoke (Playwright, needs dist/)
```

- The white-box validation script in the `package.json` `scripts` object is:
  ```json
  "scripts": {
    "test:whitebox": "node --run lint && node --run test -- --coverage && node --run build && node --run smoke:layout"
  }
  ```
- **Tests live next to the code they cover** (`<name>.test.js`) and run under
  Vitest (`vitest.config.js`, Node environment, no globals — import
  `{ describe, it, expect }` from `'vitest'`). They cover the pure layers
  (`domain`, `application`, `algorithms` engines); React components and the
  canvas visualizers are out of scope. A loop over `AlgorithmRegistry` checks
  the Step contract for every registered algorithm, so a new algorithm is
  covered as soon as it is registered.
- `npm run verify` runs lint + typecheck + i18n:check + test + build in one
  pass and mirrors CI (`.github/workflows/ci.yml`).
- `npm run smoke:layout` serves the built app and loads every visualizer route
  at a phone (390×844) and tablet (768×1024) viewport, failing on page-level
  horizontal overflow, controls clipped outside the viewport, or controls hidden
  under the contact dock. It covers layout only (no clicking). The route list
  is derived from `src/app/routes.js` (every route plus the `samples`/
  `smokePaths` of parameterized entries), so adding a route needs no smoke
  edit; run `npm run build` first locally.
- CI runs on every push to `main` and every pull request: install → lint →
  typecheck → i18n:check → test → build → layout smoke on both Node 24.x and
  26.x. Deployment stays with Vercel's Git integration — the
  workflow only checks the code, it never deploys.
- Do not hand-edit `dist/` (build output) or `package-lock.json`.

## Commit messages

Follow Conventional Commits: `type(scope): subject`.

- Types and when to use each: `feat` (new feature), `fix` (bug fix),
  `refactor` (no behavior change), `chore` (tooling/deps/cleanup),
  `docs` (documentation), `style` (formatting/whitespace only), `perf`,
  `test`, `ci`.
- Scope is optional and names the area: `fix(sidebar): ...`,
  `chore(trees): ...`.
- Subject: imperative mood ("add", not "added/adding"), ≤ 72 characters,
  no trailing period.
- Body (blank line after subject): explain WHY when non-obvious; use
  bullets for multi-part changes.
- One logical change per commit — don't mix unrelated refactors into a
  feature commit.
- NEVER add `Co-Authored-By`, "Generated with ..." or any AI attribution
  footers.

Always follow these commit rules — they bind all contributors and AI agents
working in this repo.

## Architecture (layered — keep it)

```
src/
  app/             routes.js — the single route table every consumer reads
                   (App.jsx, Header title, Sidebar nav, layout smoke list);
                   routeUtils.js holds the shared route typedefs.
  domain/          Pure model layer. No React, no DOM import.
    algorithms/    Algorithm base class, AlgorithmMetadata, Step (playback unit)
  application/     Use cases + strategies + registry
    AlgorithmRegistry.js     ← single source of truth for algorithm discovery
    algorithms/<category>/   Step-generating strategy classes; category base
                             classes: SortingAlgorithm, SearchingAlgorithm,
                             TreeAlgorithm, GraphAlgorithm, DataStructureAlgorithm
                             (all extend domain Algorithm)
  algorithms/      Remaining pure-JS helpers shared by pages and tests
                   (`searching/searchingGenerators.js`, `trees/treeCode.js`)
  features/        Feature modules, each owning its engine, store, hook, UI,
                   tests and `routes.js`. `home/` owns the landing page, course
                   cards/overview, hero visuals and the 404 page;
                   `data-structures/`, `hashing/`, `graphs/`, `trees/`,
                   `suffix/`, `algorithm-design/`, `scheduling/`,
                   `compression/`, `practice/`, `compare/`, `concurrency/`,
                   `sorting/` and `searching/` follow the same feature-module
                   structure. `concurrency/` keeps a React-free `engine/`
                   (`simulate(schedule, protocol, opts) => Snapshot[]`, one file
                   per protocol) with the store, hook and UI layered on top.
  shared/          Cross-feature pieces. `components/` (SvgCameraViewport,
                   CodePanel, PlaybackDock), `layout/` (Layout, Header,
                   Sidebar, LanguageSwitcher, Logo, `layoutStore.js`,
                   `useTheme.js`, `useSidebarMediaQuery.js`, and the tidy tree
                   layout), and `motion/sceneMotion.js`.
  i18n/            Locale layer (en, ar, ja, zh): locales mirror data/dynamic UI
  pages/           Course overview wrappers, About, and the not-yet-moved
                   Sorting/Searching controllers
  components/      sorting/, searching/, scheduling/, shared/, ui/
  hooks/           useLang (persisted code language), useT/useLocale, viewport
  audio/           audioEngine singleton — Web Audio stub, NOT wired to UI yet
  data/            algorithmData.js (complexity, names, explanations, code
                   snippets), courses.js (catalog content only)
  styles/          Design system: `theme.css` (tokens + keyframes),
                   `variants.css` (dark/is-active/hocus), `utilities.css`
                   (the three `@utility` entries) and `base.css` (element
                   defaults); `tailwind.css` only imports them
  *.test.js        Vitest suites, colocated with the code they cover
Red_Black_Tree/    C++ course reference implementation (do not modify)
```

**Key rule:** new algorithm logic goes in the pure layers
(`domain` / `application` / `algorithms` engines). Pages only orchestrate
playback (generate steps → step forward/back → draw). Never put algorithm
logic inside components.

### Adding a new feature module

- Before changing implementation code, survey the entire codebase and read the
  relevant existing feature modules and shared layers. Create and share a short
  implementation plan first: describe the feature boundaries, chosen design
  pattern and why it fits, state/data flow, routes and integrations,
  styling/i18n approach, and tests. Do not start implementation until this plan
  is written.
- Model new visualizers under `src/features/<feature>/`, using
  `data-structures/`, `hashing/`, and `graphs/` as references rather than
  mandatory templates. Choose the design pattern that best fits the feature;
  do not force every module into an identical file layout.
- Organize feature-owned code, state, routes, styles, i18n keys and tests
  within the feature boundary where practical. Create `engine/` for
  framework-free algorithm or command logic when the feature needs it.
- Put state-management modules in `store/` and lifecycle/playback hooks in
  `hooks/` when needed. The number of store and hook files depends on the
  feature plan; neither a store nor a hook is mandatory when the chosen design
  does not need one.
- Use `components/` for props-only React UI and `scenes/` for separate visual
  rendering when the feature needs them. Use SVG through `SvgCameraViewport`
  for shared pan/zoom features; never put algorithm logic in rendering
  components.
- Keep every feature style in markup as Tailwind utilities: full literal
  class strings (Tailwind only scans complete strings), ideally collected in a
  `<feature>Styles.ts` module. Never add a feature CSS file, a scoped selector
  prefix (`dsx-*`, `hx-*`, `cx-*`, …) or a rule in the stylesheet for one
  feature; the four partials in `src/styles/` are closed to feature selectors
  and `src/styles/cssGuard.test.ts` fails if one reappears.
- When the feature has routes, keep their definitions in `routes.js` and let
  `src/app/routes.js` merge them. A route entry carries `{ id, path, load,
  props?, titleKey, nav?, legacy?, samples?, smokePaths? }`; App.jsx, the
  Header title, the Sidebar and the layout smoke list all read the merged
  table, so a new route is one edit in the owning feature.
- `<feature>.test.js` or colocated `<name>.test.js` files test pure engines
  and stores. Parameterized routes declare `samples`/`smokePaths`; the layout
  smoke list is derived from the route table, so nothing else to update.
- Expose registry integration only through a `registryAdapter.js` or the
  existing application registry when the feature must participate in
  `Compare`, practice, catalog or course pages. Do not instantiate visualizer
  classes inside React components.
- Use `useT` and feature i18n namespaces for UI copy. Algorithm steps emit
  `msgKey`/`msgParams` plus legacy `msg` where compatibility is required.
- Keep playback controls on `PlaybackDock` with a feature-specific namespace
  when provided. Pass playback state and callbacks from the feature page/store;
  components must remain props-only.
- For graph-style features, follow `src/features/graphs/`:
  - keep graph models and validation in `utils/`;
  - keep graph algorithms as pure step generators;
  - keep deterministic node/edge geometry out of React state;
  - keep SVG rendering and CSS-variable colors in `components/`;
  - preserve registry-only algorithms separately from algorithms that expose
    routes and interactive scenes.

### Adding a route

1. Add an entry to the owning feature's `routes.js` with a stable `id`, the
   absolute path (with `:params` when needed), a lazy `load`, the Header
   `titleKey` (a string, or a function returning a key or `null`), optional
   page `props`, and optional `nav` metadata (`group`, `course`, `topic`,
   `heading`, `labelKey`, `icon`, `order`).
2. For parameterized routes, add `samples` so the layout smoke check can build
   a URL (or `smokePaths` for extra variants).
3. Nothing else: `src/app/routes.js` merges it, App.jsx mounts it, the Sidebar
   renders `nav` entries and the Header resolves the title. Course/topic ids
   in `src/data/courses.js` must match `nav.course` / `nav.topic`; run
   `src/app/routes.test.js` to prove the join.

### Refactoring an existing module

- Before changing implementation code, inspect the target module, its callers,
  tests, and related shared layers. Map the behavior and contracts that must
  remain stable, then share a short refactoring plan describing scope,
  dependencies, design choice, expected behavior changes (if any), and tests.
  Do not start implementation until this plan is written.
- Choose the refactoring pattern that best fits the module; preserve its
  intended architecture unless the plan explains why a structural change is
  needed. Do not force a fixed number of files, stores, or hooks. Put state
  modules in `store/` and lifecycle hooks in `hooks/` when appropriate.
- Keep algorithm logic in the pure layers or feature engines, not in React
  components or rendering scenes. Preserve public contracts, routes, registry
  adapters, persisted data, and i18n keys unless changing them is part of the
  approved scope; update dependent callers and documentation together.
- Keep feature styles in markup as literal Tailwind utilities collected in the
  feature's styles module. Do not reintroduce a scoped selector prefix or a
  feature rule in `src/styles/`.
- Add focused regression tests for behavior being fixed or changed. Run the
  narrowest relevant tests first, then `npm run verify`; run
  `npm run smoke:layout` when routes or responsive UI are affected.
- Remove obsolete code only after checking for remaining imports and callers.
  Keep unrelated cleanup out of the refactoring.

### Data-structure visualizer (`src/features/data-structures/`)

- One plain functional engine per structure in `engine/{array,stack,queue,linkedList}.js`.
  A command is `(state, command) => { state, steps }`; each trace step carries
  an immutable `state` snapshot, `line`, `msg`/`msgKey`, and highlight fields.
  The four linked-list variants share `linkedList.js` via `variant`.
- `dataStructuresStore.js` owns structure contents, trace, playback, speed,
  code language, drafts and drawer state. `useDataStructures.js` owns the
  playback timer, mount/unmount reset and route sync; components are props-only.
- `registryAdapter.js` exposes the seven `*-ds` / `*-ll` registry entries as
  plain objects so `Compare` and the Step-contract test keep working without
  classes. `src/application/courses/dataStructure/itemFactories.js` returns
  the same functional engines through `createStructureEngine()`.
- Routes live in `features/data-structures/routes.js` (`DS_ROUTES`) and are
  mapped by `App.jsx`; keep `/courses/data-structure/*` and the
  `/data-structures/:type` aliases in sync there.
- Rendering is SVG in React (`scenes/`), never canvas or `innerHTML`. Styling
  is utilities from `dsStyles.ts`; all copy goes through `useT`
  under the `dataStructures:visualizer.*` keys.

### Hashing visualizer (`src/features/hashing/`)

- `engine/{hash,table,listings,chaining,openAddressing,index}.js` replaces the
  old `HashTable` class. A command is `(table, key) => { table, steps }`; the
  table is a plain `{ strategy, capacity, buckets }` object and commands never
  mutate their input. The three open-addressing strategies share one probe loop
  (`probeIndex`), and `resize` rehashes to the next prime ≥ 2m.
- Code listings are compiled from shared fragments plus a per-strategy diff in
  `engine/listings.js`; `HASH_CODE_SNIPPETS` stays a per-strategy/per-language
  array of lines and `codeLinesFor(strategy, op, marker)` keeps step line
  indexes aligned. The alignment test lives in `engine/hashTable.test.js`.
- `hashingStore.js` owns every piece of state and `useHashing.js` only drives the
  timer and the unmount reset; `components/` are props-only. Rendering is SVG
  (`SlotTable`, `ChainView`) inside `SvgCameraViewport`, styled with the
  utilities in `hxStyles.ts`. Copy uses the new `hashing:visualizer.*` keys alongside the
  existing `hashing:*` keys, which must not be renamed.
- `PlaybackDock` takes a `namespace` prop; hashing passes `hashing:visualizer`.

### Graph visualizer (`src/features/graphs/`)

- `engine/{bfs,dfs,dijkstra,prim,kruskal}.js` are pure step generators
  `(input, options) => Step[]` behind `GRAPH_STRATEGIES` in `engine/index.js`;
  no graph class remains. Input is
  `{ nodes, edges: [from, to, weight][], start, directed }` and every step keeps
  the legacy `graph` payload (`nodes`, `edges` tuples, `visited`, `current`,
  `queue`/`stack`, `distances`, `mstEdges`, `edgeTypes`) so `Compare` and the
  Step-contract test keep working. `registryAdapter.js` exposes the five ids as plain
  registry objects.
- `utils/graphModel.js` is the only graph editor: nodes carry deterministic
  circle positions, edges are validated (no self loops, no duplicates, weight
  1–99), `setDirected` collapses mirrored pairs and `toEngineInput()` projects
  the model for the engines. The SVG scene (`components/GraphScene.jsx`) never
  measures the DOM; it derives geometry from those positions and colours nodes
  and edges from CSS variables only. Graph styles are the utilities in
  `gxStyles.ts` and do not depend on tree visualizer code.
- DFS additionally classifies edges as tree/back/forward/cross and Dijkstra
  reports unreachable destinations instead of inventing a path. Prim and
  Kruskal are registry-only (no route, no scene); BFS/DFS/Dijkstra share one
  page, one rail, one playback path and the `graphs` i18n namespace.
- Routes live in `features/graphs/routes.js` (`GRAPH_ROUTES`) and are mapped by
  `App.jsx`; switching the algorithm keeps the current route family.

### Tree visualizer (`src/features/trees/`)

- `engine/{bst,avl,redBlack,bTree,trie}.js` are pure immutable commands
  `(tree, value) => { tree, steps, inserted|deleted|found }`; every step carries
  a `tree` snapshot plus `kind`, `roles`, `msg`/`msgKey` and (for B-tree/trie)
  `codeTrace`. Binary snapshots are `{ root }`, the B-tree snapshot is
  `{ root, nextId, order }`, and trie steps carry a
  `{ nodes, edges, words, alphabetSize }` snapshot. `common.js` owns the shared
  binary node helpers and `binarySearchWithSteps`, which every binary engine
  re-exports as `searchWithSteps`.
- `utils/treeLayouts.js` is the only layout adapter: it projects each snapshot
  into `shared/layout/treeLayout.js` (tidy binary layout with optional per-node
  widths for B-tree key bars) and keeps geometry out of React state.
  `utils/treeStats.js` derives display metrics and traversal chips.
- `treesStore.js` owns type, tree, trace, playback, speed, language, B-tree
  order, traversal, drawer and notice state; `useTrees.js` only drives the
  timer (reduced motion = delay 0) and resets the store on unmount. Components
  are props-only.
- Scenes (`components/{Binary,BTree,Trie}Scene.jsx`) are SVG inside
  `SvgCameraViewport`; motion springs come from `framer-motion` through
  `shared/motion/sceneMotion.js` and `useReducedMotion()`. Nodes are `motion.g` keyed by
  identity and moved with `x`/`y` plus `transformBox: 'fill-box'`, so insert
  enter, rotation and split motion all spring; `springFor(speed)` scales the
  spring per dock speed and `motionFor(speed, reduceMotion)` returns a
  zero-duration transition when motion is reduced. Styles are the utilities in
  `txStyles.ts`, copy lives under `trees:visualizer.*` in all four
  locales.
- Routes live in `features/trees/routes.js` (`TREE_ROUTES`) and are mapped by
  `App.jsx`: course routes pass `fixedType`, while `/trees` and `/trees/:type`
  switch type in place. `registryAdapter.js` exposes `bst`, `avl` and
  `heap-tree` as plain registry objects for `Compare` and the Step-contract
  test.

### Suffix visualizer (`src/features/suffix/`)

- Suffix Trie, Suffix Tree and Suffix Array are one feature module. The pure
  engines `engine/{SuffixTrie,SuffixTree,SuffixArray,suffixUtils}.js` moved from
  `src/algorithms/suffix/` unchanged; steps carry `msgKey`/`msgParams` under the
  `suffix:*` namespace, and the array steps also carry `order`, `lcp`/Kasai
  data and `search` spans.
- `suffixStore.js` is the single owner of
  `structure,text,draft,pattern,mode,build,search,steps,stepIdx,playing,speed,
  error,patternError,codeOpen,compactLabels`. `SUFFIX_STRUCTURES` holds each
  structure's limits (`MAX_SUFFIX_TRIE_LEN = 10`, `MAX_SUFFIX_TREE_LEN = 16`,
  `MAX_SUFFIX_ARRAY_LEN = 24`), presets (`banana, ababa, mississippi, gattaca`)
  and engine bindings (trie presets are filtered by length). Invalid input keeps
  the previous build and reports an error key instead of resetting.
- `useSuffix.js` is the only hook: it hydrates once from `?text=`, writes the
  search param with `replace: true`, drives the shared `STEP_DELAYS` timer
  (reduced motion = delay 0) and resets the store on unmount.
- `components/SuffixShell.jsx` composes the one rail (`SuffixRail`), the one
  stage (`SuffixStage`) and the shared `AdvancedCodeWorkbench`; they are
  props-only. `PlaybackDock` sits above the scene
  (`namespace="suffix:visualizer"`). `SuffixStage` renders `IndexedTextStrip`,
  the structure switch links (keeping `?text=`) and the code drawer toggle.
- Layout lives in `utils/layout.js` (`layoutSuffixTrie`/`layoutSuffixTree` on
  top of `shared/layout/treeLayout.js`; tree labels switch between slice text
  and compact `[start,end]`), and `utils/outline.js` feeds
  `components/AccessibleOutline.jsx`. Scenes in `scenes/` are SVG-only and
  reuse `shared/motion/sceneMotion.js` for enter/split motion.
- Suffix controls fill the one active item with `var(--accent)` through the
  `is-active:` variant on their own utility strings (`suffixStyles.ts`); no
  unlayered selector block remains in the stylesheet.
- Routes live in `features/suffix/routes.js` (`SUFFIX_ROUTES`) and are mapped
  by `App.jsx`; copy lives under `suffix:*` in all four locales.

### CPU scheduling visualizer (`src/features/scheduling/`)

- Seven schedulers are plain objects in `engine/index.js` (`SCHEDULERS` map:
  `{ id, defaultInput, generateSteps, strategy }`); nothing is instantiated.
  `engine/simulationCore.js` holds the one simulation loop, and each strategy
  only declares its selection rule and code-line table. Golden tests in
  `engine/schedulers.golden.test.js` pin the legacy traces step for step.
- `schedulingStore.js` owns inputs/drafts/traces per algorithm, playback,
  selection, language, info tab and the 2D/3D choice; `useScheduling.js` only
  drives the timer, honours reduced motion and syncs `/:algo`. Components are
  props-only, and `SchedulingPage.jsx` is composition.
- Playback sits above the stage through `PlaybackDock`
  (`namespace="scheduling:visualizer"`), matching the Sorting page.
- The 2D Gantt, ready queue and trace stay mounted in every mode. The 3D
  "scheduler bench" is lazy (`components/scene3d/SchedulerScene.jsx`, its own
  chunk) and is the default view. A browser without WebGL falls back to 2D
  with a dismissible notice. The user choice persists in
  `fcai_scheduler_view`; a context loss takes the same 2D fallback.
- `utils/toSceneModel.js` is pure and produces the plain scene model consumed
  by the 3D components; keep three.js imports out of it. 3D text uses canvas
  sprite labels (`scene3d/Label.jsx`) — drei's `Text` would fetch a remote font
  and break offline/CI runs. Keep `frameloop="demand"`, instancing and
  `dpr={[1, 1.5]}`; stop rendering when the stage is off-screen or hidden.
- Routes `/courses/operating-systems/cpu-scheduling` and `/:algo` map to the
  feature page in `App.jsx`. Copy lives under the `scheduling` namespace
  (`visualizer.*` for the stage chrome) in all four locales.

### Algorithm design visualizer (`src/features/algorithm-design/`)

- Dynamic programming (Fibonacci tabulation, 0/1 Knapsack, LCS, coin change)
  and greedy (activity selection, fractional knapsack, coin change) share one
  module: one page, one shell, one Zustand store and one playback hook. No
  algorithm class remains; `engine/dp/*.js` and `engine/greedy/*.js` export
  plain `{ id, defaultInput, generateSteps, meta }` strategies collected by
  `engine/index.js` (`DP_STRATEGIES`, `GREEDY_STRATEGIES`, `FAMILY_STRATEGIES`).
  `meta` is resolved by id from `src/data/algorithmDesignData.js`
  (`dpGreedyComplexity`, `dpGreedyAlgoNames`, `dpGreedyExplanations`,
  `dpGreedyCodeSnippets`).
- Steps keep the legacy payloads (`dp` with phase/recurrence/traceback and
  `greedy` with accepted/rejected/metrics/`optimalComparison`) so `Compare`
  and the Step-contract test keep working. `registryAdapter.js` exposes the
  seven ids as plain registry objects.
- `algorithmDesignStore.js` owns family, algorithm, per-algorithm form and
  inputs, trace, playback, speed, language, error and code-drawer state;
  `useAlgorithmDesign.js` only drives the timer (reduced motion = delay 0),
  syncs `/:algo` and resets on unmount. Components are props-only.
- `AlgorithmDesignShell.jsx` composes the rail, the form, `ComplexityPanel`, the
  shared `PlaybackDock` above the stage card (`namespace="dp:visualizer"` or
  `"greedy:visualizer"`), the telemetry strip, the narration and the code
  drawer; `AlgorithmDesignPage.jsx` is composition. Scenes live in `scenes/`
  (`DPMatrixView`, `CoinChangeView`, `IntervalTimelineView`,
  `KnapsackFillView`) and use their own utility strings.
- Layout styles are the utilities in `adxStyles.ts`; the single
  active item in the algorithm tabs, dock speed group and code-language tabs is
  accent-filled with the `is-active:` variant.
- Copy lives under the existing `dp:*` and `greedy:*` namespaces in all four
  locales; the failing coin preset (`coins [1,3,4]`, amount 6) stays wired to
  `FAILING_COIN_PRESET` so greedy can be compared against the DP optimum.
- Routes live in `features/algorithm-design/routes.js`
  (`ALGORITHM_DESIGN_ROUTES`) and are mapped by `App.jsx`; `AlgorithmDesignHome`
  remains the catalog page reading `data/courses.js`.

### Compression visualizer (`src/features/compression/`)

- One module covers Information Theory and Data Compression. `engine/index.js`
  holds the `ALGORITHMS` table (`{ id, family, medium, run, decode, limits,
  Scene, inputKind }`) for `lz77,lz78,lzw,huffman,modifiedHuffman,
  adaptiveHuffman,arithmetic,dpcm,linear,dct`; `engine/{huffman,dictionary,
  arithmetic,lz77,lossy,dctImage,signalPipeline}.js` are the pure engines
  (`compressHuffman`, `compressArithmetic`, `compressLZ77`, `compressDPCM`,
  `compressDCT`, `forwardDCT`, …). Signals longer than 128 samples are chunked
  by `signalPipeline.js` without changing the engines.
- `engine/media/` generates seeded deterministic media (`makeTestImage`,
  `makeTestWaveform`) with no network or upload. Presets stay inside the signed
  8-bit range so "original size = 8 bits × samples" stays truthful.
  `engine/limits.js` owns the caps (64×64 image, 2048 samples, 12 frames).
- `compressionStore.js` owns part/algorithm/input/params/result/steps/playback/
  speed/lang/error/media/reduced-motion; `useCompression.js` only debounces
  runs, drives the dock timer, follows `prefers-reduced-motion` (final step
  immediately, play is a no-op) and resets on unmount. Components are
  props-only; `CompressionShell.jsx` composes the rail, scene, dock above the
  stage and code panel.
- Scenes show their own medium: SVG for LZ77 windows, Huffman trees, arithmetic
  intervals, dictionaries and waveforms; canvases paint DCT pixels with
  `ImageData`/`putImageData` + `image-rendering: pixelated` through
  `PixelCanvas.jsx`. Painters are pure `(ctx, data)` functions in `utils/canvas.js`
  and tested with a fake context. Every step highlight comes from step data,
  never local state; numeric tables are collapsed `<details>` alternatives.
- The DCT cosine table is precomputed so a 64×64 image stays under ~14 ms;
  waveform steps carry scalar fields only (scenes read result arrays), keeping
  2048 samples around ~4 ms.
- Styles are the utilities in `cxStyles.ts`; the active tab,
  segmented control, quick chip, dock speed and code-language item are
  accent-filled with the `is-active:` variant. Copy lives in `compression:*`
  (stage chrome) and keeps the existing `catalog:compression.*` algorithm
  descriptions and `catalog:compression.lossy.steps.*` narration keys.
- Routes are `features/compression/routes.js` (`COMPRESSION_ROUTES`) mapped by
  `App.jsx`: `/courses/information-theory-compression`, `/lossless`, `/lossy`.
  Both parts share one page; the media demos are extra tabs inside `/lossy`.

**i18n rule:** UI chrome uses `useT`; algorithms emit data-only
`msgKey`/`msgParams` next to legacy `msg` and consume `stepText()` for display.
Plural strings use the i18next suffix form (`key_one` / `key_other`) — the
nested object form (`{ one, other }`) does not resolve to a string in i18next
v26. See `docs/i18n.md`.

### Practice mode (`src/features/practice/`)

- One canonical question bank lives in `data/` (`core.js`, `index.js`,
  `topics/*.js`, `training.js`). `training.js` owns the 116 questions migrated
  from the retired `src/data/questionBank.js` and
  `src/data/dataStructureQuestionBank.js`; `data/bankReport.test.js` pins the
  per-topic counts, the training counts and the unique ids so content cannot be
  dropped silently.
- `engine/question.js` replaces the old `Question` class: `createQuestion(raw)`
  returns a frozen plain object with defaults (`type: 'mcq'`, `difficulty:
  'easy'`, `subTopic` falling back to `topic`, `questionMode: 'general'`,
  `explanation: ''`, `algorithm: null`, `language: null`). Answer checking is a
  `{ type: checkAnswer }` map behind `checkAnswer(question, answer)`.
- `engine/levels.js` and `engine/scoring.js` are pure: stage selection, XP,
  streak, difficulty ladder, seen-id cap and achievements. No class remains.
- `practiceStore.js` owns `view, filter, topic, level, length, session, answers,
  score, streak, progress, showTrace, savedQuestions, resetArmed` and persists
  through `utils/progressStorage.js` under the unchanged
  `fcai_visualizer_training_progress` key. `usePractice.js` only hydrates,
  syncs cross-tab `storage` events, binds the 1–4/Enter shortcuts, drives the
  two-step reset and resets the session on unmount.
- `PracticePage.jsx` is composition; `PracticeHub`, `PracticeSetup`,
  `PracticeSaved`, `PracticeResults`, `PracticeSession`, `QuizPanel`,
  `ScoreBoard` and `TracePanel` are props-only. Copy uses the `practice`
  namespace; the hub accent states are unlayered `html[data-theme]` rules.
- Route `/practice` is unchanged (`App.jsx` imports the feature page lazily).

### Compare (`src/features/compare/`)

- `compareStore.js` owns `groupKey, algoA, algoB, input, target, graphInput,
  graphStart, operations, session, tick, playing, speed, error` plus `setGroup`,
  `setAlgorithm`, `setField`, `prepare`, `preset`, `seek`, `togglePlay`,
  `advance`, `setSpeed` and `reset`. Validation failures are stored as
  `{ key, params, message }` and translated at render time.
- `utils/config.js` keeps the six groups, preset rows and initial inputs;
  `utils/parsing.js` is the only graph/operations/tree/array/target parser and
  preserves every legacy error key. `utils/adapters.js` projects registry graph
  steps (string node names) onto the numeric `GraphModel` the shared
  `GraphScene` needs, and exposes the tree/DS step helpers.
- `useCompare.js` only drives the `1000 / speed` timer and resets the store on
  unmount. Panels are props-only: `CompareSetup`, `ComparePlayback`,
  `ComparePanel`, the decorative `aria-hidden` `CompareHero`, and the
  `scenes/` adapters (`SortingCompareChart`, searching ECharts mapper,
  `GraphScene interactive={false}`, `BinaryScene`, `StackScene`/`QueueScene`).
  Playback controls sit above the panels, exactly as before.
- The six canvas renderer classes, `infrastructure/canvas/`, the searching
  canvas visualizer and `touchGestures` are deleted. Routes `/compare` and all
  groups/inputs/presets are unchanged; copy stays in the `compare` namespace.

## The Step contract

`generateSteps()` returns an array of `Step` objects
(`src/domain/algorithms/Step.js`):
`{ arr, compare, swap, sorted, current, found, msg, codeLine, codeLines }`.

- `codeLine` is a single legacy line index; prefer `codeLines` keyed by
  language (`'js' | 'python' | 'cpp' | 'java' | 'csharp'` — see `useLang`).
- When adding/editing `codeSnippets` in `src/data/algorithmData.js`, line
  numbers stored in steps must stay aligned (snippets are stored as line
  arrays and joined by pages).
- Every step should carry a human-readable `msg` — it drives narration and
  screen readers. Translated builds read `msgKey`/`msgParams` instead
  (`stepText()` prefers `msgKey`), so a step needs at least one of the two;
  the Step-contract test in `src/application/AlgorithmRegistry.test.js`
  enforces that.

## Adding an algorithm (registry pattern)

1. Create a class in `src/application/algorithms/<category>/` extending the
   category base class; implement `generateSteps()` and (if needed)
   `getDefaultInput()`.
2. Export it from the category's `index.js`.
3. Register it in the array at `src/application/AlgorithmRegistry.js`
   (fourth/fifth step matters — it is the only place pages look up algorithms).
4. Add metadata to `src/data/algorithmData.js`: `complexity`, `explanations`,
   `algoNames`, `codeSnippets` (multi-language, per language arrays of lines).
5. Add URL slug handling in the owning feature's `routes.js`: the list route
   and the `/:algo` route, the Header `titleKey` (use `algorithmTitleKey()`
   with the known slugs so an unknown slug keeps the 404 title), and any
   sidebar `nav` metadata. `src/app/routes.js` merges it; do not edit
   `App.jsx`, `Header.jsx` or `Sidebar.jsx` for a new route.
6. Deep-link conventions: list route + `/<category>/<algo-slug>` route both
   render the same page (sync state from `useParams`). A course page
   (`/courses/...`) wraps the same component and needs its own
   `/courses/.../<algo-slug>` route — keep the algorithm switch inside the
   current route so the sidebar highlight survives.

## Testing conventions

- Suites live next to the code they cover (`<name>.test.js`) and run under
  Vitest in Node (`vitest.config.js`). Import `{ describe, it, expect }`
  from `'vitest'` — no globals.
- Test the pure layers (`domain`, `application`, `algorithms` engines), not
  React components or canvas drawing. A loop over `AlgorithmRegistry` checks
  the Step contract for every registered algorithm, so a new algorithm is
  covered as soon as it is registered — add cases there instead of a new
  file.
- Assert behaviour, not wording: check that `msg`/`msgKey` exist, never the
  exact sentence.
- A known limitation is tracked with `it.fails(...)` — the suite stays green
  and the day someone fixes it, the test asks to be updated.

## Canvas drawing conventions

Imperative canvas visualizers are gone. The only direct 2D canvases left are
feature-scoped: `compression/components/PixelCanvas.jsx` (DCT pixels through
`ImageData`/`putImageData`, painters are pure functions in
`compression/utils/canvas.js`) and the canvas sprite labels in
`scheduling/components/scene3d/Label.jsx`. ECharts owns its own canvases.
Keep those painters pure and theme colours as CSS variables in the surrounding
scene; do not reintroduce renderer classes.

## Advanced data-structure code walkthroughs

The eight supported targets are Binary Search Tree (BST), AVL Tree, Red-Black
Tree, B-Tree, Trie, Suffix Trie, Suffix Tree, and Suffix Array. Each offers a
**Visualizer** walkthrough and a **Full Implementation** view in JavaScript,
Python, C++, C#, and Java. Implementations must be complete, standalone
versions of the selected structure; C++ examples include their standard
headers.

- BST, AVL, Red-Black Tree, B-Tree, and Trie are one feature module:
  `src/features/trees/`. Pure functional engines live in
  `engine/{bst,avl,redBlack,bTree,trie}.js` (no tree classes); the binary
  snapshots are `{ root }`, the B-tree snapshot is
  `{ root, nextId, order }`, and the trie snapshot is
  `{ nodes, edges, words, alphabetSize }`. `treesStore.js` owns contents, trace,
  playback, speed, language and UI state; `useTrees.js` only drives the timer,
  honours reduced motion and resets on unmount. `utils/treeLayouts.js` projects
  every snapshot into the shared tidy layout (`shared/layout/treeLayout.js`)
  and the SVG scenes in `components/` render from those deterministic
  positions — no DOM measurement, no canvas. The standalone five-language
  implementations live in `src/data/treeImplementations.js`; the helper
  snippets and event-to-function/semantic-line mappings live in
  `src/algorithms/trees/treeCode.js`. All three listing modules share
  `src/data/listingFragments.js` (language list, line splitting, function
  extraction, line-range lookup); `features/trees/engine/codeAlignment.test.js`
  checks every semantic and `codeTrace` line lands inside its listing. Motion
  comes from `framer-motion` through `shared/motion/sceneMotion.js`, and
  `useReducedMotion()` turns it off.
  On wide layouts the binary code walkthrough is a third grid column so opening
  it does not resize the tree.
- B-Tree, Trie, and suffix structures expose a `codeTrace` object on every
  playback step, containing a semantic `stepId` and the active `functionKey`;
  the React code workbench consumes those fields and does not own algorithm
  behavior.
- B-Tree examples take maximum-child order as their constructor argument and
  preserve the visualizer's `m - 1` maximum-key and
  `floor((m - 1) / 2)` minimum-key limits. Deletion replaces internal keys with
  predecessors and repairs underflow through sibling borrowing or merging.
- Keep B-Tree, Trie, and suffix-structure implementation text and helper
  extraction in `src/data/advancedStructureCode.js`. The shared React
  workbench is `src/components/shared/AdvancedCodeWorkbench.jsx`; it owns only
  code-view selection, not algorithm or playback state.
- The tree feature places the code panel in its own grid column on wide layouts
  (binary trees) or below the stage (B-tree and Trie); it stacks below the
  visualization on narrow screens. Language and helper selection must not
  restart execution; a language change preserves the current step, and helper
  selection during playback immediately displays the selected function with
  its mapped line. Full Implementation mode displays the standalone source and
  changes presentation only.
- Keep all language controls keyboard accessible with an exposed selected
  state, and provide a copy-to-clipboard action for the currently displayed
  code.

## Persistence & state

- All `localStorage` keys are prefixed `fcai_visualizer_`
  (`_lang`, `_theme`, `_training_progress`).
  Wrap reads/writes in try/catch — Safari/private mode can block localStorage.

## AI features & secrets

- AI question generation and user AI-key management were removed (Phase 0);
  the app is fully offline for questions/plans (built-in question banks).
- No `VITE_*` build-time env vars are currently required (`.env.example`).
- `BROWSERLESS_TOKEN` is optional and read only by `npm run browserless:check`
  (`docs/browserless.md`); it is declared empty in `.env.example` and is
  never a build-time variable or committed value.
- **Never commit real API keys.** If secrets are ever needed again, they
  belong in server-side stores such as Vercel env vars, never in source.
- `vercel.json` rewrites everything except `/api/*` to `index.html` (SPA).

## Style & code conventions

- ES modules (`"type": "module"`). Import style is mixed: extension-less in
  React code, with explicit `.js` inside some engine files — match the file
  you are editing.
- ESLint flat config (`eslint.config.js`) extends `react-hooks` +
  `react-refresh/vite`; run `npm run lint`.
- UI icons come from `lucide-react`. Styling is Tailwind utilities in
  markup: features and pages write full literal class strings (Tailwind only
  scans complete strings), collected in a `<feature>Styles.ts` module when they
  repeat. `src/styles/` holds only the closed set of partials — `theme.css`
  (tokens and keyframes), `variants.css` (`dark`/`theme-light`/`is-active`/
  `hocus` plus the theme-wide element defaults), `utilities.css` (the three
  `@utility` entries: `scrollbar-app`, `rtl-flip`, `ltr-keep`) and `base.css`
  (element defaults markup cannot reach) — all imported by `tailwind.css`, which
  declares the cascade order. Add a feature rule, a scope prefix, `@apply`,
  `!important`, an unlayered override or a literal colour outside `theme.css`
  and `src/styles/cssGuard.test.ts` fails. Reach for a new `@utility` only when
  plain utilities cannot express the behaviour (pseudo-elements, OS-painted
  popups) and keep it feature-agnostic.
- React 19 + React Router v7 (imported from `react-router-dom`).
- Clickable cards and list items must be real `<button>` elements (or carry
  `role` + `tabIndex` and handle Enter/Space) — never `<div onClick>`. A
  control that is not usable yet stays focusable through `aria-disabled`
  rather than the `disabled` attribute.
- Step-generation and engine code should be framework-free pure JS

## One-off reference

- `Red_Black_Tree/` (C++) is course reference material; the functional
  `src/features/trees/engine/redBlack.js` follows the left-leaning variant —
  keep semantics in sync if you change either.
- No data-structure, tree or algorithm-design engine is class-based any more:
  the array/stack/queue/linked-list classes, `dsVisualizer.js`, the old
  `HashTable.js`, the `TreeBase`/BST/AVL/Red-Black/B-Tree/Trie classes and the
  `DPAlgorithm`/`GreedyAlgorithm` families were replaced by the functional
  engines in `features/data-structures/`, `features/hashing/`,
  `features/trees/` and `features/algorithm-design/`. Compression follows the
  same shape: the old `LosslessCompression`, `LossyCompression`,
  `LosslessAlgorithmVisualizer` and `LZ77Visualizer` pages and their
  `.compression-*`/`.lz77-*`/`.lossy-*` markup/selectors are gone, replaced by
  `features/compression/` and its `cxStyles.ts` utility strings.
- `npm.cmd` and `scripts/setup-node.ps1` are maintained optional portable-Node
  tooling; keep their behavior aligned with `.node-version`.


## Input validation and tree invariants

- Tree node values are finite numbers in the supported range; parse with
  `Number`, never `parseInt`, so decimal values are preserved. An empty
  input is invalid and must never silently become node value `0`. An explicit
  `0` remains a valid value.
- Array insertion accepts only integer indexes in the inclusive range
  `0..length`. A blank index means append; a supplied negative, fractional,
  or greater-than-length index must be rejected, never clamped to append.
  Array value inputs must be non-empty; the string `"0"` is a valid value.
- Clear a successfully submitted tree/array value input after the operation
  is accepted. Enter and the visible Insert button must use the same handler.
- AVL height convention is: empty subtree = -1, leaf = 0. Keep
  `AVLNode.height`, `AVLTree._height`, and `_updateHeight` consistent.
  Balanced insertions must not emit rotations; test LL, RR, LR, and RL cases.
- Tree relationship lines must use the theme's `edgeCol`, not the node
  outline color. Preserve sufficient contrast in both light and dark themes.
- Before changing these behaviours, add/update colocated Vitest regression
  tests. Run `npm run verify` (lint, typecheck, i18n, tests, production build)
  and confirm the GitHub Actions CI workflow is green before reporting success.


## Data-structure code walkthrough languages and responsive UI

- Every operation in ArrayDS, LinkedListDS, StackDS, and QueueDS must expose
  JavaScript, Python, and C++ snippets to the imperative code walkthrough.
- C++ examples must be idiomatic educational snippets, include required
  standard headers, and match the operation being traced. Never fall back to
  JavaScript or Python text under a selected C++ tab.
- Keep language controls keyboard accessible and synchronize their pressed
  state with the selected language.
- Responsive visualizers must keep controls scrollable, canvas usable on
  narrow screens, and code panels within the canvas bounds. Avoid horizontal
  page overflow. Use ResizeObserver for canvas layout changes, reset the
  canvas transform on resize, and disconnect observers/listeners in destroy().
- Run npm run verify and inspect desktop, tablet, and mobile layouts before
  claiming responsive behaviour is verified.
