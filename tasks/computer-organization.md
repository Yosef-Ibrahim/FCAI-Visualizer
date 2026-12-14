# Computer Organization — Chapter 4 visualizers

Built on `main` (the TypeScript app), branch `feat/computer-organization-ch4`.

## Source

Fifth Edition, Patterson & Hennessy, *Computer Organization and Design: The
Hardware/Software Interface* (2013). Chapter 4 "The Processor", pp. 242–371.

Section map from 4.3 to the end of the chapter:

| § | Title | Status |
|---|-------|--------|
| 4.3 | Building a Datapath | Visual 1 (geometry table) |
| 4.4 | A Simple Implementation Scheme | Visual 1 (add / lw / sw / beq + control) |
| 4.5 | An Overview of Pipelining | Visual 2 (throughput vs. latency) |
| 4.6 | Pipelined Datapath and Control | Visual 2 (per-cycle occupancy) |
| 4.7 | Data Hazards: Forwarding versus Stalling | Visual 3 |
| 4.8 | Control Hazards | Visual 3 |
| 4.9 | Exceptions | text — the stated assumptions exclude exceptions |
| 4.10 | Parallelism via Instructions | Visual 4 (ideal vs. actual speedup) |
| 4.11 | Real Stuff: ARM Cortex-A8 and Core i7 | text — hardware survey, nothing to step |
| 4.12 | Going Faster: ILP and Matrix Multiply | text — case study, no per-instruction state |
| 4.13 | Hardware Design Language + more pipeline illustrations | text — the body marks it as an online supplement |
| 4.14–4.16 | Fallacies, Concluding Remarks, Historical Perspective | text — prose |

The book numbers 4.14–4.17 inconsistently: the front TOC lists Fallacies as
4.14, the chapter-opener TOC lists it as 4.15, and the body prints one merged
4.13 heading with no 4.14. This build follows the front TOC and treats "and
More Pipelining Illustrations" as part of the 4.13 supplement.

## Module

`src/features/computer-organization/`

- `engine/instructions.ts` — one instruction model grouped by format:
  R (`add`, `sub`, `and`, `or`, `slt`, `sll`), I (`lw`, `sw`, `beq`, `addi`)
  and J (`j`). Holds the control-signal table (nine lines, including `Jump`),
  ALU-control derivation, and a word encoder/decoder.
- `engine/datapath.ts` — `singleCycleSteps()` returns
  `{ stage, activeComponents[], activeWires[], control{}, values{}, msgKey }`.
  Sample state is fixed: `$t2 = 9`, `$t3 = 17`, ALU result 26 into `$t1`.
- `engine/pipeline.ts` — five-stage occupancy, load-use stall, branch flush,
  and `compareImplementations()` returning cycles × period separately.
- `utils/datapathGeometry.ts` — the geometry table and named wire paths, laid
  out like Figure 4.17 with the book's own labels (`Read register 1`,
  `Instruction [31-0]`, `Zero`, `PCSrc`, …). Diagram labels stay English in
  every locale because they are the book's words; page chrome is translated.
- `components/DatapathScene.tsx` — plain `viewBox` SVG (no DOM measurement).
- `components/PipelineGrid.tsx` — occupancy table plus the timing strip.
- `ComputerOrganizationPage.tsx` — one page, four visual tabs, shared
  `PlaybackDock` with `namespace="computerOrganization:visualizer"`.
- `topics.ts` / `routes.ts` — four course routes under
  `/courses/computer-organization/*`.

## Conventions

Tailwind literals in `computerOrganizationStyles.ts`; no feature CSS, no scoped
selectors, so `cssGuard`/`colorContracts` still pass. Copy lives in
`computerOrganization:*` across all four locales; diagram labels stay LTR.

## Verification

- `engine/*.test.ts`: field decode 0/10/11/9/0/32, per-instruction control
  values, ALU result equals the register sum, step order, every step narrated,
  cycles and elapsed time, hazard cases.
- `npm run verify` green; `npm run smoke:layout` covers 68 routes at 390×844
  and 768×1024.
