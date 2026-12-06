export function DataStructuresVisual() {
  return (
    <svg className="course-art-visual course-art-visual--data" viewBox="0 0 240 180" focusable="false">
      <path className="art-guide" d="M18 146h204M28 34h184" />
      <g className="art-stack">
        <rect className="art-surface" x="30" y="58" width="62" height="19" rx="5" />
        <rect className="art-surface" x="36" y="82" width="62" height="19" rx="5" />
        <rect className="art-surface art-surface--highlight" x="42" y="106" width="62" height="19" rx="5" />
        <path className="art-detail" d="M41 67h38M47 91h38M53 115h38" />
      </g>
      <path className="art-edge art-edge--flow" d="M111 91h17m0 0 12-20m-12 20 12 20m0-20h17" />
      <g className="art-chain">
        <circle className="art-node" cx="168" cy="71" r="10" />
        <circle className="art-node art-node--active" cx="192" cy="91" r="10" />
        <circle className="art-node" cx="168" cy="111" r="10" />
        <path className="art-edge" d="m176 78 9 8m-9 13-9 8" />
      </g>
      <circle className="art-packet art-packet--data" cx="47" cy="67" r="3" />
      <circle className="art-glow" cx="192" cy="91" r="18" />
    </svg>
  );
}

export function AdvancedStructuresVisual() {
  return (
    <svg className="course-art-visual course-art-visual--advanced" viewBox="0 0 240 180" focusable="false">
      <path className="art-guide" d="M24 147h192" />
      <path className="art-tree-edge" d="m120 48-43 35m43-35 43 35M77 83l-27 35m27-35 27 35m59-35-27 35m27-35 27 35" />
      <path className="art-tree-flow" d="M120 48 77 83 50 118" />
      <circle className="art-tree-node art-tree-node--root" cx="120" cy="45" r="13" />
      <circle className="art-tree-node" cx="77" cy="83" r="11" />
      <circle className="art-tree-node" cx="163" cy="83" r="11" />
      <circle className="art-tree-node" cx="50" cy="120" r="9" />
      <circle className="art-tree-node art-tree-node--visited" cx="104" cy="120" r="9" />
      <circle className="art-tree-node" cx="136" cy="120" r="9" />
      <circle className="art-tree-node" cx="190" cy="120" r="9" />
      <circle className="art-glow art-glow--tree" cx="50" cy="120" r="18" />
      <circle className="art-traversal-dot" cx="120" cy="48" r="3.5" />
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
    <svg className="course-art-visual course-art-visual--algorithms" viewBox="0 0 240 180" focusable="false">
      <path className="art-guide" d="M24 133h194M24 46h194" />
      <path className="art-algorithm-path" d="M29 145h174" />
      {bars.map(({ x, y, height }, index) => (
        <rect
          key={x}
          className={`art-bar${index === 3 ? ' art-bar--active' : ''}`}
          x={x}
          y={y}
          width="13"
          height={height}
          rx="4"
          style={{ '--art-delay': `${index * 110}ms` }}
        />
      ))}
      <path className="art-search-line" d="M40 43h167" />
      <circle className="art-search-dot" cx="40" cy="43" r="4" />
      <circle className="art-glow art-glow--algorithm" cx="106" cy="92" r="18" />
    </svg>
  );
}

export function OperatingSystemsVisual() {
  return (
    <svg className="course-art-visual course-art-visual--systems" viewBox="0 0 240 180" focusable="false">
      <path className="art-guide" d="M18 145h204" />
      <g className="art-process-queue">
        <g className="art-process art-process--one">
          <rect x="25" y="55" width="24" height="16" rx="4" />
          <path d="M31 63h12" />
        </g>
        <g className="art-process art-process--two">
          <rect x="25" y="79" width="24" height="16" rx="4" />
          <path d="M31 87h12" />
        </g>
        <g className="art-process art-process--three">
          <rect x="25" y="103" width="24" height="16" rx="4" />
          <path d="M31 111h12" />
        </g>
      </g>
      <path className="art-schedule-line" d="M60 87h30m62 0h24" />
      <path className="art-schedule-arrow" d="m82 82 8 5-8 5" />
      <g className="art-cpu">
        <rect className="art-cpu-shell" x="93" y="57" width="60" height="60" rx="11" />
        <rect className="art-cpu-core" x="108" y="72" width="30" height="30" rx="7" />
        <path className="art-cpu-pin" d="M108 49v8m15-8v8m15-8v8m-30 60v8m15-8v8m15-8v8M85 72h8m-8 15h8m-8 15h8m60-30h8m-8 15h8m-8 15h8" />
        <circle className="art-cpu-pulse" cx="123" cy="87" r="4" />
      </g>
      <g className="art-memory">
        <rect className="art-memory-slot" x="184" y="57" width="30" height="12" rx="3" />
        <rect className="art-memory-slot art-memory-slot--active" x="184" y="77" width="30" height="12" rx="3" />
        <rect className="art-memory-slot" x="184" y="97" width="30" height="12" rx="3" />
        <path className="art-detail" d="M190 63h18m-18 20h18m-18 20h18" />
      </g>
      <circle className="art-glow art-glow--cpu" cx="123" cy="87" r="27" />
    </svg>
  );
}

export function CompressionVisual() {
  return (
    <svg className="course-art-visual course-art-visual--compression" viewBox="0 0 240 180" focusable="false">
      <path className="art-guide" d="M22 142h196M22 45h196" />
      <path className="art-wave art-wave--input" d="M27 86c8 0 8-27 16-27s8 52 16 52 8-43 16-43 8 27 16 27 8-37 16-37 8 54 16 54 8-26 16-26 8 17 16 17 8-37 16-37 8 20 16 20" />
      <path className="art-wave art-wave--quantized" d="M27 113h22V91h24v22h22V75h24v38h23V91h22v22h29" />
      <g className="art-code-blocks">
        <rect className="art-code-cell art-code-cell--one" x="38" y="127" width="25" height="10" rx="3" />
        <rect className="art-code-cell art-code-cell--two" x="69" y="127" width="16" height="10" rx="3" />
        <rect className="art-code-cell art-code-cell--three" x="91" y="127" width="31" height="10" rx="3" />
        <rect className="art-code-cell art-code-cell--four" x="128" y="127" width="20" height="10" rx="3" />
        <rect className="art-code-cell art-code-cell--five" x="154" y="127" width="36" height="10" rx="3" />
      </g>
      <circle className="art-signal-point" cx="27" cy="86" r="3.5" />
      <circle className="art-glow art-glow--signal" cx="123" cy="94" r="22" />
    </svg>
  );
}

export function FileManagementVisual() {
  return (
    <svg className="course-art-visual course-art-visual--files" viewBox="0 0 240 180" focusable="false">
      <path className="art-guide" d="M18 146h204M24 36h192" />
      <g className="art-stack">
        <rect className="art-surface" x="28" y="48" width="84" height="18" rx="4" />
        <rect className="art-surface art-surface--highlight" x="28" y="72" width="84" height="18" rx="4" />
        <rect className="art-surface" x="28" y="96" width="84" height="18" rx="4" />
        <path className="art-detail" d="M38 57h52M38 81h42M38 105h58" />
      </g>
      <path className="art-edge art-edge--flow" d="M28 81C14 81 14 105 28 105" />
      <path className="art-edge art-edge--flow" d="M150 62C132 62 132 57 112 57" />
      <path className="art-edge" d="M150 96C132 96 132 105 112 105" />
      <g className="art-memory">
        <rect className="art-memory-slot art-memory-slot--active" x="150" y="53" width="60" height="18" rx="4" />
        <rect className="art-memory-slot" x="150" y="87" width="60" height="18" rx="4" />
        <path className="art-detail" d="M158 62h38M158 96h34" />
      </g>
      <g className="art-code-blocks">
        <rect className="art-code-cell art-code-cell--one" x="28" y="126" width="24" height="10" rx="3" />
        <rect className="art-code-cell art-code-cell--two" x="56" y="126" width="18" height="10" rx="3" />
        <rect className="art-code-cell art-code-cell--three" x="78" y="126" width="32" height="10" rx="3" />
        <rect className="art-code-cell art-code-cell--four" x="114" y="126" width="22" height="10" rx="3" />
        <rect className="art-code-cell art-code-cell--five" x="140" y="126" width="36" height="10" rx="3" />
      </g>
      <circle className="art-packet art-packet--data" cx="150" cy="62" r="3" />
      <circle className="art-glow" cx="180" cy="62" r="18" />
    </svg>
  );
}
