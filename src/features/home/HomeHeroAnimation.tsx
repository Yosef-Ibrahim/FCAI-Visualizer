import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion, subscribeReducedMotion } from '../../shared/motion/motionPreference';
import {
  Binary,
  Code2,
  Cpu,
  GitBranch,
  Grid3x3,
  Layers,
  Search,
} from 'lucide-react';
import { useT } from '../../hooks/useT';

const SCENE_DURATION = 6600;

const SCENES = [
  { id: 'data-structure', icon: Layers, stat: 'NODES · 07', meta: 'O(log n)' },
  { id: 'algorithms', icon: Grid3x3, stat: 'ARRAY · 09', meta: 'O(n log n)' },
  { id: 'graph-algorithms', icon: GitBranch, stat: 'A → F', meta: 'BFS / DFS' },
  { id: 'searching-algorithms', icon: Search, stat: 'KEY = 31', meta: 'O(log n)' },
  { id: 'algorithm-execution', icon: Code2, stat: 'TRACE · 04', meta: 'STEP / STEP' },
  { id: 'operating-systems', icon: Cpu, stat: 'P1–P4', meta: 'FCFS / RR' },
  { id: 'information-theory-compression', icon: Binary, stat: 'BITS · 14', meta: '−38%' },
  { id: 'computer-organization', icon: Cpu, stat: 'MIPS · 5-STAGE', meta: 'IF → WB' },
];

const TREE_NODES = [
  [142, 49, 8],
  [83, 106, 4],
  [201, 106, 12],
  [52, 164, 2],
  [113, 164, 6],
  [171, 164, 10],
  [232, 164, 14],
];

/* ── Miniature scene classes ─────────────────────────────────────────────── */

const MONO = '[font-family:var(--font-mono)]';

const SVG_SCENE = [
  'block h-auto w-full max-h-[288px] overflow-visible',
  'max-sm:max-h-[215px] max-[420px]:max-h-[190px]',
].join(' ');

const SCENE_LABEL = `fill-[var(--text-muted)] text-[10px] font-[750] tracking-[0.12em] ${MONO}`;

const STRUCTURE_EDGE = [
  'fill-none stroke-[color-mix(in_srgb,var(--accent)_56%,var(--border))]',
  '[stroke-dasharray:100] [stroke-dashoffset:100] [stroke-linecap:round] [stroke-width:2]',
  'animate-[edgeDraw_5.2s_ease-in-out_both]',
  'motion-reduce:animate-none motion-reduce:[stroke-dashoffset:0]',
].join(' ');

const STRUCTURE_NODE = [
  '[transform-box:fill-box] origin-center',
  'animate-[nodePop_4.8s_ease-in-out_both] [animation-delay:calc(var(--i)*0.11s)]',
  'motion-reduce:animate-none',
  '[&>circle]:fill-[color-mix(in_srgb,var(--accent)_13%,var(--surface))]',
  '[&>circle]:stroke-[var(--accent)] [&>circle]:[stroke-width:1.6]',
  `[&>text]:fill-[var(--text)] [&>text]:text-[10px] [&>text]:font-[750] [&>text]:${MONO}`,
].join(' ');

const STRUCTURE_NODE_ROOT = '[&>circle]:fill-[var(--accent)] [&>text]:fill-[var(--accent-ink)]';

const STACK_LAYER = [
  'animate-[stackSettle_4.7s_ease-in-out_both]',
  '[animation-delay:calc(0.18s_+_var(--i)*0.18s)]',
  'motion-reduce:animate-none',
  '[&:first-of-type>rect]:fill-[color-mix(in_srgb,var(--accent)_25%,var(--surface))]',
  '[&>rect]:fill-[color-mix(in_srgb,var(--accent)_11%,var(--surface))]',
  '[&>rect]:stroke-[color-mix(in_srgb,var(--accent)_50%,var(--border))] [&>rect]:[stroke-width:1.3]',
  `[&>text]:fill-[var(--text)] [&>text]:text-[8px] [&>text]:font-[700] [&>text]:tracking-[0.1em] [&>text]:${MONO}`,
].join(' ');

const LINKED_LIST = [
  '[&>path]:fill-none [&>path]:stroke-[color-mix(in_srgb,var(--accent)_50%,var(--border))]',
  '[&>path]:[stroke-dasharray:5_6] [&>path]:[stroke-width:1.5]',
].join(' ');

const LINKED_NODE = [
  '[transform-box:fill-box] origin-center',
  'animate-[nodePop_4.2s_ease-in-out_both] [animation-delay:calc(0.5s_+_var(--i)*0.2s)]',
  'motion-reduce:animate-none',
  '[&>circle:first-child]:fill-[var(--surface)]',
  '[&>circle:first-child]:stroke-[var(--accent)] [&>circle:first-child]:[stroke-width:1.4]',
].join(' ');

const LINKED_CORE = [
  'fill-accent animate-[nodePop_2.2s_ease-in-out_2]',
  '[animation-delay:calc(0.8s_+_var(--i)*0.2s)] motion-reduce:animate-none',
].join(' ');

const SORT_BASELINE = 'fill-none stroke-border [stroke-width:1.5]';

const SORT_BAR = [
  '[transform-box:view-box] origin-bottom',
  'animate-[sortBarPass_5.7s_cubic-bezier(0.22,0.72,0.25,1)_both]',
  '[animation-delay:calc(0.15s_+_var(--i)*0.1s)] motion-reduce:animate-none',
  '[&>rect]:stroke-[color-mix(in_srgb,var(--text-muted)_38%,transparent)] [&>rect]:[stroke-width:1]',
  `[&>text]:fill-[var(--text-muted)] [&>text]:text-[9px] [&>text]:font-[650] [&>text]:${MONO}`,
].join(' ');

const SORT_BAR_IDLE = '[&>rect]:fill-[color-mix(in_srgb,var(--text-muted)_46%,var(--surface))]';

const SORT_BAR_COMPARE = [
  '[&>rect]:fill-[color-mix(in_srgb,var(--accent)_80%,var(--surface))]',
  '[&>rect]:stroke-[var(--accent)]',
].join(' ');

const GRAPH_EDGE = [
  'fill-none stroke-[color-mix(in_srgb,var(--text-muted)_36%,var(--border))]',
  '[stroke-dasharray:125] [stroke-dashoffset:125] [stroke-width:2]',
  'animate-[edgeDraw_4.2s_ease-in-out_both]',
  '[animation-delay:calc(0.1s_+_var(--edge-index,0)*0.4s)]',
  'motion-reduce:animate-none motion-reduce:[stroke-dashoffset:0]',
].join(' ');

const GRAPH_EDGE_PATH = [
  'stroke-[color-mix(in_srgb,var(--accent)_74%,var(--border))] [stroke-width:2.4]',
].join(' ');

const GRAPH_NODE = [
  '[transform-box:fill-box] origin-center',
  'animate-[nodePop_3.8s_ease-in-out_both] [animation-delay:calc(0.18s_+_var(--i)*0.35s)]',
  'motion-reduce:animate-none',
  `[&>text]:fill-[var(--text)] [&>text]:text-[11px] [&>text]:font-[750] [&>text]:${MONO}`,
].join(' ');

const GRAPH_HALO = [
  'fill-[color-mix(in_srgb,var(--accent)_12%,transparent)]',
  'stroke-[color-mix(in_srgb,var(--accent)_22%,transparent)] [stroke-width:1]',
].join(' ');

const GRAPH_CORE = [
  'fill-surface stroke-[color-mix(in_srgb,var(--text-muted)_50%,var(--border))]',
  '[stroke-width:1.6]',
].join(' ');

const GRAPH_CORE_ACCENT = [
  'fill-[color-mix(in_srgb,var(--accent)_21%,var(--surface))] stroke-[var(--accent)]',
].join(' ');

const SEARCH_TRACK = 'stroke-border [stroke-width:2]';

const SEARCH_SWEEP = [
  'fill-none stroke-[color-mix(in_srgb,var(--accent)_52%,transparent)]',
  '[stroke-dasharray:5_8] [stroke-width:3]',
  'animate-[searchTrace_5.5s_linear_both]',
  'motion-reduce:animate-none motion-reduce:[stroke-dashoffset:0]',
].join(' ');

const SEARCH_POINTER = [
  'fill-accent [filter:drop-shadow(0_0_6px_var(--accent-glow))]',
  'animate-[searchPointer_5.5s_cubic-bezier(0.2,0.68,0.2,1)_both] motion-reduce:animate-none',
].join(' ');

const SEARCH_CELL = [
  '[&>rect]:fill-[var(--surface)] [&>rect]:stroke-border [&>rect]:[stroke-width:1.4]',
  '[&>rect]:[animation-delay:calc(0.2s_+_var(--i)*0.54s)]',
  `[&>text]:fill-[var(--text-muted)] [&>text]:text-xs [&>text]:font-[700] [&>text]:${MONO}`,
  'max-[420px]:[&>text]:text-[11px]',
].join(' ');

const SEARCH_CELL_SCAN = '[&>rect]:animate-[searchCell_5.4s_ease_both] motion-reduce:[&>rect]:animate-none';

const SEARCH_CELL_TARGET = [
  '[&>rect]:animate-[searchFound_5.5s_ease_both] [&>text]:fill-accent',
  'motion-reduce:[&>rect]:animate-none',
  'motion-reduce:[&>rect]:fill-[color-mix(in_srgb,var(--accent)_24%,var(--surface))]',
].join(' ');

const SEARCH_BRACKET = [
  'fill-none stroke-accent [stroke-linecap:round] [stroke-width:2]',
  '[stroke-dasharray:90] [stroke-dashoffset:90]',
  'animate-[edgeDraw_1.1s_4.3s_ease-out_both]',
  'motion-reduce:animate-none motion-reduce:[stroke-dashoffset:0]',
].join(' ');

const SEARCH_FOUND = [
  'fill-accent text-[17px] font-[800] [font-family:var(--font-head)] opacity-0',
  'animate-[searchFoundLabel_0.5s_4.8s_ease-out_both]',
  'motion-reduce:animate-none motion-reduce:opacity-100',
].join(' ');

const EXECUTION = [
  'grid w-[min(100%,490px)] grid-cols-[1.3fr_0.7fr] items-center gap-5',
  'max-sm:grid-cols-[1.25fr_0.75fr] max-sm:gap-[9px] max-[420px]:gap-1.5',
].join(' ');

const CODE_CARD = [
  'overflow-hidden rounded-[13px] border border-border',
  'bg-[color-mix(in_srgb,var(--surface)_88%,var(--surface2))] shadow-soft',
].join(' ');

const CODE_HEAD = [
  'flex items-center gap-[5px] border-b border-border px-3 py-2.5',
  '[&>span]:size-1.5 [&>span]:rounded-full [&>span]:bg-accent-2',
  '[&>span:nth-child(2)]:bg-accent-4 [&>span:nth-child(3)]:bg-accent-3',
  `[&>b]:ms-auto [&>b]:text-[8px] [&>b]:font-[650] [&>b]:text-muted-foreground [&>b]:${MONO}`,
].join(' ');

const CODE_LINES_CLASS = 'grid gap-[5px] p-3 max-sm:p-2';

const CODE_LINE = [
  'relative flex min-h-[25px] items-center gap-[9px] overflow-hidden',
  `text-[8px] font-[600] text-muted-foreground ${MONO}`,
  '[&>i]:not-italic [&>i]:text-text-subtle',
  '[&>b]:relative [&>b]:z-[1] [&>b]:font-[600]',
  '[&>em]:absolute [&>em]:inset-0 [&>em]:rounded-[5px] [&>em]:opacity-0',
  '[&>em]:bg-[color-mix(in_srgb,var(--accent)_13%,transparent)]',
  '[&>em]:animate-[codeLineRun_0.78s_calc(0.55s_+_var(--i)*0.7s)_ease_both]',
  'max-sm:gap-1.5 max-sm:text-[7px]',
].join(' ');

const EXECUTION_FLOW = 'grid justify-items-center gap-3';

const FLOW_LABEL = [
  `text-[8px] font-[750] tracking-[0.15em] text-text-subtle ${MONO}`,
  'max-[420px]:text-[7px]',
].join(' ');

const FLOW_NODES = 'grid gap-2';

const FLOW_NODE = [
  'grid size-[35px] place-items-center rounded-[11px] border border-border',
  'bg-surface text-[10px] font-[750] text-muted-foreground opacity-[0.45]',
  'animate-[flowNodeRun_0.8s_calc(0.7s_+_var(--i)*0.58s)_ease-out_both]',
  'motion-reduce:animate-none motion-reduce:opacity-100',
  `max-sm:size-[29px] max-sm:rounded-[9px] ${MONO}`,
].join(' ');

const EXECUTION_METER =
  'h-1 w-[72px] overflow-hidden rounded-full bg-[var(--surface3)] [&>i]:block [&>i]:h-full [&>i]:w-full [&>i]:rounded-[inherit] [&>i]:bg-accent [&>i]:origin-left [&>i]:[transform:scaleX(0)] [&>i]:animate-[meterRun_4.7s_ease-in-out_both] motion-reduce:[&>i]:animate-none motion-reduce:[&>i]:[transform:scaleX(0.72)]';

const OS_CLASS = 'w-[min(100%,500px)] max-sm:w-[94%]';

const OS_LABELS = [
  `flex justify-between text-[8px] font-[700] tracking-[0.1em] text-text-subtle ${MONO}`,
].join(' ');

const OS_QUEUE = [
  'mt-[14px] mb-[19px] flex gap-[9px] max-sm:gap-1.5',
  '[&>span]:grid [&>span]:h-8 [&>span]:w-[38px] [&>span]:place-items-center',
  '[&>span]:rounded-lg [&>span]:border [&>span]:border-border [&>span]:bg-surface',
  `[&>span]:text-[9px] [&>span]:font-[700] [&>span]:text-muted-foreground [&>span]:${MONO}`,
  '[&>span]:animate-[queueProcess_4.8s_ease-in-out_both]',
  '[&>span]:[animation-delay:calc(0.2s_+_var(--i)*0.48s)]',
  'motion-reduce:[&>span]:animate-none',
  'max-sm:[&>span]:h-7 max-sm:[&>span]:w-[33px]',
].join(' ');

const GANTT = [
  'relative flex h-[70px] w-full gap-1 rounded-xl border border-border p-[5px]',
  'bg-[color-mix(in_srgb,var(--surface2)_72%,var(--surface))]',
  '[&>span]:h-full [&>span]:min-w-0 [&>span]:rounded-[7px] [&>span]:opacity-[0.86]',
  '[&>span]:origin-left [&>span]:flex-[var(--w)_1_0] [&>span]:bg-[var(--c)]',
  '[&>span]:animate-[blockGrow_1.5s_cubic-bezier(0.2,0.7,0.3,1)_both]',
  '[&>span]:[animation-delay:calc(var(--i)*0.14s_+_0.12s)]',
  'motion-reduce:[&>span]:animate-none',
  'max-sm:h-14',
].join(' ');

const PLAYHEAD = [
  'absolute -top-[5px] -bottom-[5px] left-0 w-0.5 rounded-[4px] bg-accent',
  'shadow-[0_0_0_3px_var(--accent-glow)]',
  'animate-[playheadSweep_5.5s_linear_both] motion-reduce:animate-none motion-reduce:left-[72%]',
].join(' ');

const OS_TICKS = `mt-2 flex justify-between text-[8px] font-[700] tracking-normal text-text-subtle ${MONO}`;

const COMPRESS = [
  'flex w-[min(100%,500px)] flex-col gap-5 max-sm:gap-4',
].join(' ');

const COMPRESSION_LABELS = [
  `flex justify-between text-[8px] font-[700] tracking-[0.13em] text-text-subtle ${MONO}`,
].join(' ');

const BITS = [
  'flex justify-between gap-[5px] text-accent',
  `text-[clamp(11px,1.3vw,16px)] font-[750] ${MONO}`,
  '[&>span]:animate-[bitBlink_3.8s_ease-in-out_both]',
  '[&>span]:[animation-delay:calc(var(--i)*0.12s)] motion-reduce:[&>span]:animate-none',
  'max-sm:gap-0.5 max-sm:text-[10px]',
].join(' ');

const COMPRESS_FLOW = [
  'flex items-center justify-between gap-[9px]',
  '[&>i]:h-px [&>i]:w-full [&>i]:origin-left',
  '[&>i]:bg-[color-mix(in_srgb,var(--accent)_30%,var(--border))]',
  '[&>i]:animate-[flowLine_3s_ease_both] motion-reduce:[&>i]:animate-none',
  '[&>i:nth-child(2)]:[animation-delay:0.2s] [&>i:nth-child(3)]:[animation-delay:0.4s]',
  '[&>i:nth-child(4)]:[animation-delay:0.6s] [&>i:nth-child(5)]:[animation-delay:0.8s]',
].join(' ');

const METER = [
  'h-2.5 overflow-hidden rounded-full bg-[var(--surface3)]',
  '[&>span]:block [&>span]:h-full [&>span]:w-full [&>span]:rounded-[inherit]',
  '[&>span]:bg-[linear-gradient(90deg,var(--accent),var(--accent-4))]',
  '[&>span]:origin-left [&>span]:[transform:scaleX(0)]',
  '[&>span]:animate-[compressBar_5.4s_cubic-bezier(0.2,0.7,0.3,1)_both]',
  'motion-reduce:[&>span]:animate-none motion-reduce:[&>span]:[transform:scaleX(0.62)]',
].join(' ');

const COMPRESSION_CAPTION = [
  `flex justify-between text-[8px] font-[700] tracking-[0.04em] text-text-subtle ${MONO}`,
  '[&>b]:font-[800] [&>b]:text-accent',
].join(' ');

/* ── Scenes ──────────────────────────────────────────────────────────────── */

function DataStructureScene() {
  return (
    <svg className={SVG_SCENE} viewBox="0 0 560 280" aria-hidden="true">
      <g>
        <path className={STRUCTURE_EDGE} d="M142 49 L83 106" />
        <path className={STRUCTURE_EDGE} d="M142 49 L201 106" />
        <path className={STRUCTURE_EDGE} d="M83 106 L52 164" />
        <path className={STRUCTURE_EDGE} d="M83 106 L113 164" />
        <path className={STRUCTURE_EDGE} d="M201 106 L171 164" />
        <path className={STRUCTURE_EDGE} d="M201 106 L232 164" />
        {TREE_NODES.map(([cx, cy, value], index) => (
          <g
            key={value}
            className={index === 0 ? `${STRUCTURE_NODE} ${STRUCTURE_NODE_ROOT}` : STRUCTURE_NODE}
            style={{ '--i': index }}
          >
            <circle cx={cx} cy={cy} r="17" />
            <text x={cx} y={cy} dominantBaseline="central" textAnchor="middle">{value}</text>
          </g>
        ))}
      </g>
      <g>
        <text className={SCENE_LABEL} x="328" y="42">LIFO</text>
        {[0, 1, 2].map((index) => (
          <g key={index} className={STACK_LAYER} style={{ '--i': index }}>
            <rect x="333" y={59 + index * 36} width="174" height="27" rx="8" />
            <text x="420" y={77 + index * 36} textAnchor="middle">{['TOP · 03', '02', '01'][index]}</text>
          </g>
        ))}
      </g>
      <g className={LINKED_LIST}>
        <path d="M348 239 H488" />
        {[0, 1, 2, 3].map((index) => (
          <g key={index} className={LINKED_NODE} style={{ '--i': index }}>
            <circle cx={354 + index * 45} cy="239" r="13" />
            <circle className={LINKED_CORE} cx={354 + index * 45} cy="239" r="3" />
          </g>
        ))}
      </g>
    </svg>
  );
}

function SortingScene() {
  const values = [44, 66, 36, 82, 58, 72, 30];
  const targetPositions = values
    .map((height, index) => ({ height, index }))
    .sort((left, right) => left.height - right.height)
    .reduce<number[]>((positions, item, targetIndex) => {
      positions[item.index] = targetIndex;
      return positions;
    }, []);

  return (
    <svg className={`${SVG_SCENE} max-h-[270px]`} viewBox="0 0 560 280" aria-hidden="true">
      <path className={SORT_BASELINE} d="M47 236 H513" />
      {values.map((height, index) => (
        <g
          key={`${height}-${index}`}
          className={`${SORT_BAR} ${index < 2 ? SORT_BAR_COMPARE : SORT_BAR_IDLE}`}
          style={{
            '--i': index,
            '--shift': `${(targetPositions[index] - index) * 65}px`,
          }}
        >
          <rect x={55 + index * 65} y={236 - height * 1.55} width="42" height={height * 1.55} rx="7" />
          <text x={76 + index * 65} y="260" textAnchor="middle">{height}</text>
        </g>
      ))}
    </svg>
  );
}

const GRAPH_NODES = [
  [90, 90, 'A'],
  [226, 54, 'B'],
  [224, 172, 'C'],
  [370, 89, 'D'],
  [476, 159, 'E'],
  [362, 226, 'F'],
];

const GRAPH_EDGES = [
  { d: 'M90 90 L226 54', path: false },
  { d: 'M90 90 L224 172', path: true },
  { d: 'M226 54 L370 89', path: false },
  { d: 'M224 172 L370 89', path: false },
  { d: 'M224 172 L362 226', path: true },
  { d: 'M370 89 L476 159', path: false },
  { d: 'M362 226 L476 159', path: true },
];

function GraphScene() {
  return (
    <svg className={SVG_SCENE} viewBox="0 0 560 280" aria-hidden="true">
      {GRAPH_EDGES.map((edge, index) => (
        <path
          key={edge.d}
          className={edge.path ? `${GRAPH_EDGE} ${GRAPH_EDGE_PATH}` : GRAPH_EDGE}
          style={{ '--edge-index': Math.max(0, index - 2) }}
          d={edge.d}
        />
      ))}
      {GRAPH_NODES.map(([cx, cy, label], index) => (
        <g key={label} className={GRAPH_NODE} style={{ '--i': index }}>
          <circle className={GRAPH_HALO} cx={cx} cy={cy} r="27" />
          <circle
            className={index % 3 === 1 ? `${GRAPH_CORE} ${GRAPH_CORE_ACCENT}` : GRAPH_CORE}
            cx={cx}
            cy={cy}
            r="19"
          />
          <text x={cx} y={cy} dominantBaseline="central" textAnchor="middle">{label}</text>
        </g>
      ))}
    </svg>
  );
}

function SearchScene() {
  const values = [8, 14, 19, 23, 27, 31, 42];

  return (
    <svg className={SVG_SCENE} viewBox="0 0 560 280" aria-hidden="true">
      <text className={SCENE_LABEL} x="70" y="55">O(log n)</text>
      <line className={SEARCH_TRACK} x1="86" y1="111" x2="458" y2="111" />
      <path className={SEARCH_SWEEP} d="M86 111 H458" />
      <circle className={SEARCH_POINTER} cx="86" cy="111" r="7" />
      {values.map((value, index) => (
        <g
          key={value}
          className={`${SEARCH_CELL} ${index === 5 ? SEARCH_CELL_TARGET : SEARCH_CELL_SCAN}`}
          style={{ '--i': index }}
        >
          <rect x={70 + index * 62} y="142" width="48" height="57" rx="10" />
          <text x={94 + index * 62} y="174" dominantBaseline="central" textAnchor="middle">{value}</text>
        </g>
      ))}
      <path className={SEARCH_BRACKET} d="M379 211 V222 H427 V211" />
      <text className={SEARCH_FOUND} x="403" y="247" textAnchor="middle">✓</text>
    </svg>
  );
}

const CODE_LINES = [
  'for each neighbor in graph',
  'if not visited[neighbor]',
  '    queue.push(neighbor)',
  'return traversal',
];

function ExecutionScene() {
  return (
    <div className={EXECUTION} aria-hidden="true">
      <div className={CODE_CARD}>
        <div className={CODE_HEAD}>
          <span /><span /><span />
          <b>breadthFirstSearch()</b>
        </div>
        <div className={CODE_LINES_CLASS}>
          {CODE_LINES.map((line, index) => (
            <span className={CODE_LINE} key={line} style={{ '--i': index }}>
              <i>{String(index + 1).padStart(2, '0')}</i>
              <b>{line}</b>
              <em />
            </span>
          ))}
        </div>
      </div>
      <div className={EXECUTION_FLOW}>
        <span className={FLOW_LABEL}>INPUT</span>
        <div className={FLOW_NODES}>
          {[0, 1, 2, 3].map((index) => (
            <span className={FLOW_NODE} key={index} style={{ '--i': index }}>
              {['A', 'B', 'D', 'F'][index]}
            </span>
          ))}
        </div>
        <span className={FLOW_LABEL}>OUTPUT</span>
        <div className={EXECUTION_METER}><i /></div>
      </div>
    </div>
  );
}

function OperatingSystemScene() {
  const processes = [
    { grow: 27, color: 'var(--accent)' },
    { grow: 19, color: 'var(--accent3)' },
    { grow: 31, color: 'var(--accent4)' },
    { grow: 23, color: 'var(--accent2)' },
  ];

  return (
    <div className={OS_CLASS} aria-hidden="true">
      <div className={OS_LABELS}><span>R_QUEUE</span><span>CPU · CORE 01</span></div>
      <div className={OS_QUEUE}>
        {['P1', 'P2', 'P3', 'P4'].map((process, index) => (
          <span key={process} style={{ '--i': index }}>{process}</span>
        ))}
      </div>
      <div className={GANTT}>
        {processes.map((block, index) => (
          <span
            key={block.color}
            style={{ '--w': block.grow, '--c': block.color, '--i': index }}
          />
        ))}
        <i className={PLAYHEAD} />
      </div>
      <div className={OS_TICKS}>
        <span>0 ms</span><span>12 ms</span><span>24 ms</span><span>36 ms</span>
      </div>
    </div>
  );
}

function CompressionScene() {
  const bits = ['1', '0', '1', '1', '0', '1', '0', '0', '1', '0', '1', '1', '0', '1'];

  return (
    <div className={COMPRESS} aria-hidden="true">
      <div className={COMPRESSION_LABELS}><span>RAW BITS</span><span>ENCODED</span></div>
      <div className={BITS}>
        {bits.map((bit, index) => (
          <span key={`${bit}-${index}`} style={{ '--i': index }}>{bit}</span>
        ))}
      </div>
      <div className={COMPRESS_FLOW}><i /><i /><i /><i /><i /></div>
      <div className={METER}><span /></div>
      <div className={COMPRESSION_CAPTION}><span>INPUT SIZE</span><b>−38%</b></div>
    </div>
  );
}

function ComputerOrganizationScene() {
  const stages = ['IF', 'ID', 'EX', 'MEM', 'WB'];
  return (
    <div className={`${OS_CLASS} grid justify-items-center gap-4`}>
      <span className={FLOW_LABEL}>MIPS 5-STAGE PIPELINE</span>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {stages.map((stage, index) => (
          <div className="flex items-center gap-2" key={stage}>
            <span className={FLOW_NODE} style={{ '--i': index }}>{stage}</span>
            {index < stages.length - 1 && (
              <span className="h-[2px] w-4 rounded-full bg-border" aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
      <div className={EXECUTION_METER}><i /></div>
      <div className={COMPRESSION_CAPTION}><span>DATAPATH PIPELINE</span><b>CPI ≈ 1.0</b></div>
    </div>
  );
}

const SCENE_COMPONENTS = {
  'data-structure': DataStructureScene,
  algorithms: SortingScene,
  'graph-algorithms': GraphScene,
  'searching-algorithms': SearchScene,
  'algorithm-execution': ExecutionScene,
  'operating-systems': OperatingSystemScene,
  'information-theory-compression': CompressionScene,
  'computer-organization': ComputerOrganizationScene,
};

/* ── Hero chrome ─────────────────────────────────────────────────────────── */

const VISUAL_CLASS = [
  'relative isolate z-[1] grid min-h-[430px] min-w-0 place-items-center',
  'max-[900px]:min-h-[390px]',
  'max-[820px]:mt-2 max-[820px]:min-h-[400px] max-[820px]:w-full',
  'max-sm:mx-0 max-sm:mt-2 max-sm:min-h-[330px]',
  'max-[420px]:min-h-[300px]',
].join(' ');

const PAUSED_CLASS = '[&_*]:[animation-play-state:paused]';

const AURORA_CLASS = [
  'absolute z-0 size-[330px] rounded-full bg-accent opacity-[0.11] blur-[64px]',
  'animate-[auroraDrift_18s_ease-in-out_infinite_alternate] motion-reduce:animate-none',
].join(' ');

const AURORA_ONE = '-top-[30px] right-[4%]';

const AURORA_TWO = [
  '-bottom-12 left-[-3%] bg-accent-4 opacity-[0.12]',
  '[animation-duration:23s] [animation-delay:-6s]',
].join(' ');

const ORBIT_CLASS = [
  'pointer-events-none absolute z-0 aspect-square w-[min(94%,490px)] rounded-full',
  'border border-[color-mix(in_srgb,var(--accent)_13%,transparent)]',
  'motion-reduce:opacity-[0.55]',
].join(' ');

const ORBIT_ONE = '[transform:rotate(-18deg)_scaleY(0.55)]';

const ORBIT_TWO = 'w-[min(76%,390px)] opacity-[0.62] [transform:rotate(38deg)_scaleY(0.58)]';

const STAGE_CLASS = [
  'relative z-[2] flex w-[min(100%,570px)] min-h-[385px] flex-col gap-0',
  'overflow-hidden rounded-[22px] border',
  'border-[color-mix(in_srgb,var(--accent)_22%,var(--border))] p-[18px_20px_16px]',
  'bg-[linear-gradient(145deg,color-mix(in_srgb,var(--surface)_96%,transparent),color-mix(in_srgb,var(--surface2)_88%,transparent))]',
  'shadow-[0_24px_70px_color-mix(in_srgb,var(--text)_9%,transparent),0_3px_14px_var(--accent-glow)]',
  'backdrop-blur-[14px]',
  'animate-[heroFloat_8.5s_ease-in-out_infinite] motion-reduce:animate-none',
  'before:absolute before:inset-x-[12%] before:top-0 before:h-px before:content-[""]',
  'before:bg-[linear-gradient(90deg,transparent,color-mix(in_srgb,var(--accent)_55%,transparent),transparent)]',
  'max-[900px]:min-h-[360px] max-[900px]:p-4',
  'max-[820px]:w-[min(100%,620px)] max-[820px]:min-h-[380px]',
  'max-sm:min-h-[330px] max-sm:rounded-[17px] max-sm:p-[13px_12px_12px]',
  'max-[420px]:min-h-[306px] max-[420px]:p-[12px_10px_11px]',
].join(' ');

const STAGE_HEAD_CLASS = 'flex min-h-7 items-center gap-1.5';

const STAGE_DOT_CLASS = 'size-[7px] rounded-full max-[420px]:size-1.5';

const STAGE_TITLE_CLASS = [
  'ms-auto flex items-center gap-[7px] text-[11px] font-[750] tracking-[0.02em] text-accent',
  '[font-family:var(--font-head)] [&_svg]:text-accent',
  'max-sm:text-[10px] max-[420px]:gap-[5px]',
].join(' ');

const STAGE_COUNT_CLASS = [
  'ms-2.5 text-[9px] font-[650] tracking-[0.08em] text-text-subtle',
  '[font-family:var(--font-mono)]',
  'max-sm:ms-1 max-sm:text-[8px]',
].join(' ');

const SCENE_SHELL_CLASS = [
  'grid min-h-[300px] w-full flex-1 place-items-center overflow-hidden',
  'animate-[sceneReveal_0.72s_cubic-bezier(0.2,0.75,0.3,1)_both] motion-reduce:animate-none',
  'max-[900px]:min-h-[275px] max-[820px]:min-h-[295px]',
  'max-sm:min-h-[242px] max-[420px]:min-h-[218px]',
].join(' ');

const STAGE_FOOT_CLASS = [
  'flex items-center justify-between border-t border-border pt-[9px]',
  'text-[9px] font-[650] tracking-[0.07em] text-muted-foreground',
  '[font-family:var(--font-mono)] [&>span:last-child]:text-accent',
  'max-sm:text-[8px]',
].join(' ');

const SEQUENCE_TRACK_CLASS = 'mt-3 flex gap-[5px] max-sm:mt-2.5 max-sm:gap-1';

const SEGMENT_CLASS = 'relative block h-[3px] flex-1 overflow-hidden rounded-full bg-border';

const SEGMENT_FILL_CLASS =
  'absolute inset-0 block origin-left rounded-[inherit] bg-accent will-change-transform';

export default function HomeHeroAnimation() {
  const t = useT();
  const visualRef = useRef(null);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [sceneProgress, setSceneProgress] = useState(0);
  const elapsedRef = useRef(0);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);
  const [isInView, setIsInView] = useState(true);
  const [isPageVisible, setIsPageVisible] = useState(
    () => document.visibilityState === 'visible',
  );
  const activeScene = SCENES[sceneIndex];
  const Scene = SCENE_COMPONENTS[activeScene.id as keyof typeof SCENE_COMPONENTS];
  const Icon = activeScene.icon;
  const shouldAnimate = !reducedMotion && isInView && isPageVisible;

  useEffect(() => subscribeReducedMotion(setReducedMotion), []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsPageVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const visual = visualRef.current;
    const observer = visual && 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting), {
        threshold: 0.1,
      })
      : null;
    if (visual) observer?.observe(visual);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!shouldAnimate) return undefined;
    let frameId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const delta = Math.min(100, Math.max(0, now - lastTime));
      lastTime = now;
      elapsedRef.current += delta;

      if (elapsedRef.current >= SCENE_DURATION) {
        elapsedRef.current = 0;
        setSceneProgress(0);
        setSceneIndex((current) => (current + 1) % SCENES.length);
        return;
      }

      setSceneProgress(elapsedRef.current / SCENE_DURATION);
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [sceneIndex, shouldAnimate]);

  return (
    <div
      ref={visualRef}
      className={shouldAnimate ? VISUAL_CLASS : `${VISUAL_CLASS} ${PAUSED_CLASS}`}
    >
      <span className={`${AURORA_CLASS} ${AURORA_ONE}`} aria-hidden="true" />
      <span className={`${AURORA_CLASS} ${AURORA_TWO}`} aria-hidden="true" />
      <span className={`${ORBIT_CLASS} ${ORBIT_ONE}`} aria-hidden="true" />
      <span className={`${ORBIT_CLASS} ${ORBIT_TWO}`} aria-hidden="true" />

      <div className={STAGE_CLASS}>
        <div className={STAGE_HEAD_CLASS}>
          <span className={`${STAGE_DOT_CLASS} bg-accent-2`} aria-hidden="true" />
          <span className={`${STAGE_DOT_CLASS} bg-accent-4`} aria-hidden="true" />
          <span className={`${STAGE_DOT_CLASS} bg-accent-3`} aria-hidden="true" />
          <span className={STAGE_TITLE_CLASS}>
            <Icon size={15} aria-hidden="true" />
            <span>{t(`home:hero.previews.${activeScene.id}`)}</span>
          </span>
          <span className={STAGE_COUNT_CLASS} aria-hidden="true">
            {String(sceneIndex + 1).padStart(2, '0')} / {String(SCENES.length).padStart(2, '0')}
          </span>
        </div>

        <div className={SCENE_SHELL_CLASS} key={activeScene.id} aria-hidden="true">
          <Scene />
        </div>

        <div className={STAGE_FOOT_CLASS} aria-hidden="true">
          <span>{activeScene.stat}</span>
          <span>{activeScene.meta}</span>
        </div>

        <div className={SEQUENCE_TRACK_CLASS} aria-hidden="true">
          {SCENES.map((scene, index) => {
            const isComplete = index < sceneIndex;
            const isActive = index === sceneIndex;
            const scale = isComplete ? 1 : isActive ? (reducedMotion ? 1 : sceneProgress) : 0;
            return (
              <span key={scene.id} className={SEGMENT_CLASS}>
                <i
                  className={SEGMENT_FILL_CLASS}
                  style={{ transform: `scaleX(${scale})` }}
                />
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
