// Course hero illustrations. Every shape carries its own utilities; the art
// tokens (`--art-*`) are set by the hero art container in CourseOverview.
// Geometry stays as SVG attributes, colour and motion stay on the elements.

const SVG = [
  'block h-full w-full overflow-visible',
  '[&_*]:[vector-effect:non-scaling-stroke]',
].join(' ');

const GUIDE = 'fill-none stroke-border [stroke-width:1] [stroke-dasharray:2_7] opacity-80';

const SURFACE = 'fill-[var(--art-surface)] stroke-[var(--art-line)] [stroke-width:1.2]';

const DETAIL = [
  'fill-none stroke-[var(--art-accent-soft)] [stroke-width:1.2] [stroke-linecap:round]',
].join(' ');

const EDGE = [
  'fill-none stroke-[var(--art-line)] [stroke-width:1.5]',
  '[stroke-linecap:round] [stroke-linejoin:round]',
].join(' ');

const EDGE_FLOW = [
  EDGE,
  'stroke-[var(--art-accent)] [stroke-dasharray:3_6]',
  'animate-[art-flow_2.8s_linear_infinite] motion-reduce:animate-none',
].join(' ');

const NODE = 'fill-[var(--art-surface)] stroke-[var(--art-line)] [stroke-width:1.5]';

const NODE_ACTIVE = [
  'fill-[color-mix(in_srgb,var(--accent)_20%,var(--surface))] stroke-[var(--art-accent)]',
  'animate-[art-node-pulse_2.8s_ease-in-out_infinite] motion-reduce:animate-none',
].join(' ');

const PACKET = [
  'fill-[var(--art-accent)]',
  '[filter:drop-shadow(0_0_4px_color-mix(in_srgb,var(--accent)_60%,transparent))]',
].join(' ');

const PACKET_DATA = 'animate-[art-data-packet_3.2s_ease-in-out_infinite] motion-reduce:animate-none';

const GLOW = [
  'fill-[var(--art-accent)] opacity-[0.045] transition-opacity duration-250',
  'group-hover:opacity-[0.12]',
].join(' ');

const GLOW_TREE = 'opacity-[0.08]';
const GLOW_ALGORITHM = 'opacity-[0.08]';
const GLOW_CPU = 'opacity-[0.06]';
const GLOW_SIGNAL = 'opacity-[0.07]';

const TREE_EDGE = [
  'fill-none stroke-[var(--art-line)] [stroke-width:1.5] [stroke-linecap:round]',
].join(' ');

const TREE_FLOW = [
  'fill-none stroke-[var(--art-accent)] [stroke-width:2] [stroke-dasharray:5_5]',
  'animate-[art-flow_3.4s_linear_infinite] motion-reduce:animate-none',
].join(' ');

const TREE_NODE = NODE;
const TREE_NODE_ROOT = [
  'fill-[color-mix(in_srgb,var(--accent)_15%,var(--surface))] stroke-[var(--art-accent)]',
].join(' ');
const TREE_NODE_VISITED = 'fill-[var(--accent)] stroke-[var(--accent)]';

const TRAVERSAL_DOT = [
  'fill-[var(--art-accent)]',
  '[filter:drop-shadow(0_0_4px_color-mix(in_srgb,var(--accent)_70%,transparent))]',
  '[transform-box:view-box] origin-top-left',
  'animate-[art-tree-traversal_3.4s_ease-in-out_infinite] motion-reduce:animate-none',
].join(' ');

const ALGORITHM_PATH = [
  'fill-none stroke-[var(--art-line)] [stroke-width:1] [stroke-dasharray:2_6]',
].join(' ');

const BAR = [
  'fill-[color-mix(in_srgb,var(--accent)_28%,var(--surface))]',
  '[transform-box:fill-box] origin-bottom',
  'animate-[art-sort-bars_3s_ease-in-out_infinite]',
  '[animation-delay:var(--art-delay,0ms)] motion-reduce:animate-none',
].join(' ');

const BAR_ACTIVE = 'fill-[var(--art-accent)]';

const SEARCH_LINE = [
  'fill-none stroke-[var(--art-line)] [stroke-width:1] [stroke-dasharray:3_6]',
].join(' ');

const SEARCH_DOT = [
  'fill-[var(--art-accent)]',
  '[filter:drop-shadow(0_0_4px_color-mix(in_srgb,var(--accent)_70%,transparent))]',
  '[transform-box:view-box] origin-top-left',
  'animate-[art-search-scan_3.6s_ease-in-out_infinite] motion-reduce:animate-none',
].join(' ');

const PROCESS = [
  '[transform-box:view-box] origin-top-left',
  'animate-[art-process-run_3s_ease-in-out_infinite] motion-reduce:animate-none',
].join(' ');

const PROCESS_RECT = 'fill-[var(--art-surface)] stroke-[var(--art-line)] [stroke-width:1.2]';

const PROCESS_PATH = [
  'fill-none stroke-[var(--art-accent-soft)] [stroke-width:1.2] [stroke-linecap:round]',
].join(' ');

const SCHEDULE_LINE = [
  'fill-none stroke-[var(--art-line)] [stroke-width:1.5] [stroke-dasharray:3_5]',
].join(' ');

const SCHEDULE_ARROW = [
  'fill-none stroke-[var(--art-accent)] [stroke-width:1.5]',
  '[stroke-linecap:round] [stroke-linejoin:round]',
].join(' ');

const CPU_SHELL = 'fill-[var(--art-surface)] stroke-[var(--art-line)] [stroke-width:1.5]';

const CPU_CORE = [
  'fill-[color-mix(in_srgb,var(--accent)_13%,var(--surface))]',
  'stroke-[var(--art-accent)] [stroke-width:1.2]',
].join(' ');

const CPU_PIN = 'fill-none stroke-[var(--art-line)] [stroke-width:2] [stroke-linecap:round]';

const CPU_PULSE = [
  'fill-[var(--art-accent)]',
  'animate-[art-cpu-pulse_2s_ease-in-out_infinite] motion-reduce:animate-none',
].join(' ');

const MEMORY_SLOT = 'fill-[var(--art-surface)] stroke-[var(--art-line)] [stroke-width:1]';

const MEMORY_SLOT_ACTIVE = [
  'fill-[color-mix(in_srgb,var(--accent)_17%,var(--surface))] stroke-[var(--art-accent)]',
].join(' ');

const WAVE = 'fill-none [stroke-linecap:round] [stroke-linejoin:round]';

const WAVE_INPUT = [
  'stroke-[var(--art-accent-soft)] [stroke-width:1.5] [stroke-dasharray:3_7]',
  'animate-[art-signal-flow_4s_linear_infinite] motion-reduce:animate-none',
].join(' ');

const WAVE_QUANTIZED = 'stroke-[var(--art-accent)] [stroke-width:1.8]';

const CODE_CELL = [
  'fill-[color-mix(in_srgb,var(--accent)_22%,var(--surface))]',
  'stroke-[var(--art-line)] [stroke-width:1]',
  '[transform-box:fill-box] origin-center',
  'animate-[art-code-encode_2.5s_ease-in-out_infinite] motion-reduce:animate-none',
].join(' ');

const CODE_DELAY = [
  'animate-[art-code-encode_2.5s_ease-in-out_infinite] motion-reduce:animate-none',
  '[animation-delay:0.35s]',
].join(' ');

const SIGNAL_POINT = [
  'fill-[var(--art-accent)]',
  '[filter:drop-shadow(0_0_4px_color-mix(in_srgb,var(--accent)_70%,transparent))]',
  '[transform-box:view-box] origin-top-left',
  'animate-[art-signal-scan_4s_ease-in-out_infinite] motion-reduce:animate-none',
].join(' ');

export function DataStructuresVisual() {
  return (
    <svg className={SVG} viewBox="0 0 240 180" focusable="false">
      <path className={GUIDE} d="M18 146h204M28 34h184" />
      <g>
        <rect className={SURFACE} x="30" y="58" width="62" height="19" rx="5" />
        <rect className={SURFACE} x="36" y="82" width="62" height="19" rx="5" />
        <rect
          className={`${SURFACE} fill-[color-mix(in_srgb,var(--accent)_12%,var(--surface))] stroke-[var(--art-accent)]`}
          x="42"
          y="106"
          width="62"
          height="19"
          rx="5"
        />
        <path className={DETAIL} d="M41 67h38M47 91h38M53 115h38" />
      </g>
      <path className={EDGE_FLOW} d="M111 91h17m0 0 12-20m-12 20 12 20m0-20h17" />
      <g>
        <circle className={NODE} cx="168" cy="71" r="10" />
        <circle className={NODE_ACTIVE} cx="192" cy="91" r="10" />
        <circle className={NODE} cx="168" cy="111" r="10" />
        <path className={EDGE} d="m176 78 9 8m-9 13-9 8" />
      </g>
      <circle className={`${PACKET} ${PACKET_DATA}`} cx="47" cy="67" r="3" />
      <circle className={GLOW} cx="192" cy="91" r="18" />
    </svg>
  );
}

export function AdvancedStructuresVisual() {
  return (
    <svg className={SVG} viewBox="0 0 240 180" focusable="false">
      <path className={GUIDE} d="M24 147h192" />
      <path
        className={TREE_EDGE}
        d="m120 48-43 35m43-35 43 35M77 83l-27 35m27-35 27 35m59-35-27 35m27-35 27 35"
      />
      <path className={TREE_FLOW} d="M120 48 77 83 50 118" />
      <circle className={`${TREE_NODE} ${TREE_NODE_ROOT}`} cx="120" cy="45" r="13" />
      <circle className={TREE_NODE} cx="77" cy="83" r="11" />
      <circle className={TREE_NODE} cx="163" cy="83" r="11" />
      <circle className={TREE_NODE} cx="50" cy="120" r="9" />
      <circle className={`${TREE_NODE} ${TREE_NODE_VISITED}`} cx="104" cy="120" r="9" />
      <circle className={TREE_NODE} cx="136" cy="120" r="9" />
      <circle className={TREE_NODE} cx="190" cy="120" r="9" />
      <circle className={`${GLOW} ${GLOW_TREE}`} cx="50" cy="120" r="18" />
      <circle className={TRAVERSAL_DOT} cx="120" cy="48" r="3.5" />
    </svg>
  );
}

export function AlgorithmsVisual() {
  const bars = [
    { x: 34, y: 100, height: 32 },
    { x: 56, y: 73, height: 59 },
    { x: 78, y: 88, height: 44 },
    { x: 100, y: 54, height: 78 },
    { x: 122, y: 81, height: 51 },
    { x: 144, y: 64, height: 68 },
    { x: 166, y: 94, height: 38 },
    { x: 188, y: 47, height: 85 },
  ];

  return (
    <svg className={SVG} viewBox="0 0 240 180" focusable="false">
      <path className={GUIDE} d="M24 133h194M24 46h194" />
      <path className={ALGORITHM_PATH} d="M29 145h174" />
      {bars.map(({ x, y, height }, index) => (
        <rect
          key={x}
          className={index === 3 ? `${BAR} ${BAR_ACTIVE}` : BAR}
          x={x}
          y={y}
          width="13"
          height={height}
          rx="4"
          style={{ '--art-delay': `${index * 110}ms` }}
        />
      ))}
      <path className={SEARCH_LINE} d="M40 43h167" />
      <circle className={SEARCH_DOT} cx="40" cy="43" r="4" />
      <circle className={`${GLOW} ${GLOW_ALGORITHM}`} cx="106" cy="92" r="18" />
    </svg>
  );
}

export function OperatingSystemsVisual() {
  return (
    <svg className={SVG} viewBox="0 0 240 180" focusable="false">
      <path className={GUIDE} d="M18 145h204" />
      <g>
        <g className={PROCESS}>
          <rect className={PROCESS_RECT} x="25" y="55" width="24" height="16" rx="4" />
          <path className={PROCESS_PATH} d="M31 63h12" />
        </g>
        <g className={`${PROCESS} [animation-delay:0.65s]`}>
          <rect className={PROCESS_RECT} x="25" y="79" width="24" height="16" rx="4" />
          <path className={PROCESS_PATH} d="M31 87h12" />
        </g>
        <g className={`${PROCESS} [animation-delay:1.3s]`}>
          <rect className={PROCESS_RECT} x="25" y="103" width="24" height="16" rx="4" />
          <path className={PROCESS_PATH} d="M31 111h12" />
        </g>
      </g>
      <path className={SCHEDULE_LINE} d="M60 87h30m62 0h24" />
      <path className={SCHEDULE_ARROW} d="m82 82 8 5-8 5" />
      <g>
        <rect className={CPU_SHELL} x="93" y="57" width="60" height="60" rx="11" />
        <rect className={CPU_CORE} x="108" y="72" width="30" height="30" rx="7" />
        <path
          className={CPU_PIN}
          d="M108 49v8m15-8v8m15-8v8m-30 60v8m15-8v8m15-8v8M85 72h8m-8 15h8m-8 15h8m60-30h8m-8 15h8m-8 15h8"
        />
        <circle className={CPU_PULSE} cx="123" cy="87" r="4" />
      </g>
      <g>
        <rect className={MEMORY_SLOT} x="184" y="57" width="30" height="12" rx="3" />
        <rect
          className={`${MEMORY_SLOT} ${MEMORY_SLOT_ACTIVE}`}
          x="184"
          y="77"
          width="30"
          height="12"
          rx="3"
        />
        <rect className={MEMORY_SLOT} x="184" y="97" width="30" height="12" rx="3" />
        <path className={DETAIL} d="M190 63h18m-18 20h18m-18 20h18" />
      </g>
      <circle className={`${GLOW} ${GLOW_CPU}`} cx="123" cy="87" r="27" />
    </svg>
  );
}

export function CompressionVisual() {
  return (
    <svg className={SVG} viewBox="0 0 240 180" focusable="false">
      <path className={GUIDE} d="M22 142h196M22 45h196" />
      <path
        className={`${WAVE} ${WAVE_INPUT}`}
        d="M27 86c8 0 8-27 16-27s8 52 16 52 8-43 16-43 8 27 16 27 8-37 16-37 8 54 16 54 8-26 16-26 8 17 16 17 8-37 16-37 8 20 16 20"
      />
      <path
        className={`${WAVE} ${WAVE_QUANTIZED}`}
        d="M27 113h22V91h24v22h22V75h24v38h23V91h22v22h29"
      />
      <g>
        <rect className={CODE_CELL} x="38" y="127" width="25" height="10" rx="3" />
        <rect className={CODE_DELAY} x="69" y="127" width="16" height="10" rx="3" />
        <rect
          className={`${CODE_CELL} [animation-delay:0.7s]`}
          x="91"
          y="127"
          width="31"
          height="10"
          rx="3"
        />
        <rect
          className={`${CODE_CELL} [animation-delay:1.05s]`}
          x="128"
          y="127"
          width="20"
          height="10"
          rx="3"
        />
        <rect
          className={`${CODE_CELL} [animation-delay:1.4s]`}
          x="154"
          y="127"
          width="36"
          height="10"
          rx="3"
        />
      </g>
      <circle className={SIGNAL_POINT} cx="27" cy="86" r="3.5" />
      <circle className={`${GLOW} ${GLOW_SIGNAL}`} cx="123" cy="94" r="22" />
    </svg>
  );
}

export function FileManagementVisual() {
  return (
    <svg className={SVG} viewBox="0 0 240 180" focusable="false">
      <path className={GUIDE} d="M18 146h204M24 36h192" />
      <g>
        <rect className={SURFACE} x="28" y="48" width="84" height="18" rx="4" />
        <rect
          className={`${SURFACE} fill-[color-mix(in_srgb,var(--accent)_12%,var(--surface))] stroke-[var(--art-accent)]`}
          x="28"
          y="72"
          width="84"
          height="18"
          rx="4"
        />
        <rect className={SURFACE} x="28" y="96" width="84" height="18" rx="4" />
        <path className={DETAIL} d="M38 57h52M38 81h42M38 105h58" />
      </g>
      <path className={EDGE_FLOW} d="M28 81C14 81 14 105 28 105" />
      <path className={EDGE_FLOW} d="M150 62C132 62 132 57 112 57" />
      <path className={EDGE} d="M150 96C132 96 132 105 112 105" />
      <g>
        <rect
          className={`${MEMORY_SLOT} ${MEMORY_SLOT_ACTIVE}`}
          x="150"
          y="53"
          width="60"
          height="18"
          rx="4"
        />
        <rect className={MEMORY_SLOT} x="150" y="87" width="60" height="18" rx="4" />
        <path className={DETAIL} d="M158 62h38M158 96h34" />
      </g>
      <g>
        <rect className={CODE_CELL} x="28" y="126" width="24" height="10" rx="3" />
        <rect className={CODE_DELAY} x="56" y="126" width="18" height="10" rx="3" />
        <rect
          className={`${CODE_CELL} [animation-delay:0.7s]`}
          x="78"
          y="126"
          width="32"
          height="10"
          rx="3"
        />
        <rect
          className={`${CODE_CELL} [animation-delay:1.05s]`}
          x="114"
          y="126"
          width="22"
          height="10"
          rx="3"
        />
        <rect
          className={`${CODE_CELL} [animation-delay:1.4s]`}
          x="140"
          y="126"
          width="36"
          height="10"
          rx="3"
        />
      </g>
      <circle className={`${PACKET} ${PACKET_DATA}`} cx="150" cy="62" r="3" />
      <circle className={GLOW} cx="180" cy="62" r="18" />
    </svg>
  );
}
