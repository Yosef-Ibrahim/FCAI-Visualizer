import { useEffect, useRef, useState } from 'react';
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

function DataStructureScene() {
  return (
    <svg className="pv-structures" viewBox="0 0 560 280" aria-hidden="true">
      <g className="pv-structure-tree">
        <path className="pv-structure-edge" d="M142 49 L83 106" />
        <path className="pv-structure-edge" d="M142 49 L201 106" />
        <path className="pv-structure-edge" d="M83 106 L52 164" />
        <path className="pv-structure-edge" d="M83 106 L113 164" />
        <path className="pv-structure-edge" d="M201 106 L171 164" />
        <path className="pv-structure-edge" d="M201 106 L232 164" />
        {TREE_NODES.map(([cx, cy, value], index) => (
          <g
            key={value}
            className={`pv-structure-node${index === 0 ? ' pv-structure-node--root' : ''}`}
            style={{ '--i': index }}
          >
            <circle cx={cx} cy={cy} r="17" />
            <text x={cx} y={cy} dominantBaseline="central" textAnchor="middle">{value}</text>
          </g>
        ))}
      </g>
      <g className="pv-structure-stack">
        <text className="pv-scene-label" x="328" y="42">LIFO</text>
        {[0, 1, 2].map((index) => (
          <g key={index} className="pv-stack-layer" style={{ '--i': index }}>
            <rect x="333" y={59 + index * 36} width="174" height="27" rx="8" />
            <text x="420" y={77 + index * 36} textAnchor="middle">{['TOP · 03', '02', '01'][index]}</text>
          </g>
        ))}
      </g>
      <g className="pv-linked-list">
        <path d="M348 239 H488" />
        {[0, 1, 2, 3].map((index) => (
          <g key={index} className="pv-linked-node" style={{ '--i': index }}>
            <circle cx={354 + index * 45} cy="239" r="13" />
            <circle className="pv-linked-core" cx={354 + index * 45} cy="239" r="3" />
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
    .reduce((positions, item, targetIndex) => {
      positions[item.index] = targetIndex;
      return positions;
    }, []);

  return (
    <svg className="pv-sort-bars" viewBox="0 0 560 280" aria-hidden="true">
      <path className="pv-sort-baseline" d="M47 236 H513" />
      {values.map((height, index) => (
        <g
          key={`${height}-${index}`}
          className={`pv-sort-bar${index < 2 ? ' pv-sort-bar--compare' : ''}`}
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

function GraphScene() {
  return (
    <svg className="pv-graph" viewBox="0 0 560 280" aria-hidden="true">
      <path className="pv-graph-edge" d="M90 90 L226 54" />
      <path className="pv-graph-edge pv-graph-edge--path" d="M90 90 L224 172" />
      <path className="pv-graph-edge" d="M226 54 L370 89" />
      <path className="pv-graph-edge" d="M224 172 L370 89" />
      <path className="pv-graph-edge pv-graph-edge--path" d="M224 172 L362 226" />
      <path className="pv-graph-edge" d="M370 89 L476 159" />
      <path className="pv-graph-edge pv-graph-edge--path" d="M362 226 L476 159" />
      {GRAPH_NODES.map(([cx, cy, label], index) => (
        <g key={label} className="pv-graph-node" style={{ '--i': index }}>
          <circle className="pv-graph-node-halo" cx={cx} cy={cy} r="27" />
          <circle className="pv-graph-node-core" cx={cx} cy={cy} r="19" />
          <text x={cx} y={cy} dominantBaseline="central" textAnchor="middle">{label}</text>
        </g>
      ))}
    </svg>
  );
}

function SearchScene() {
  const values = [8, 14, 19, 23, 27, 31, 42];

  return (
    <svg className="pv-search" viewBox="0 0 560 280" aria-hidden="true">
      <text className="pv-scene-label" x="70" y="55">O(log n)</text>
      <line className="pv-search-track" x1="86" y1="111" x2="458" y2="111" />
      <path className="pv-search-sweep" d="M86 111 H458" />
      <circle className="pv-search-pointer" cx="86" cy="111" r="7" />
      {values.map((value, index) => (
        <g
          key={value}
          className={`pv-search-cell${index === 5 ? ' pv-search-cell--target' : ''}`}
          style={{ '--i': index }}
        >
          <rect x={70 + index * 62} y="142" width="48" height="57" rx="10" />
          <text x={94 + index * 62} y="174" dominantBaseline="central" textAnchor="middle">{value}</text>
        </g>
      ))}
      <path className="pv-search-bracket" d="M379 211 V222 H427 V211" />
      <text className="pv-search-found" x="403" y="247" textAnchor="middle">✓</text>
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
    <div className="pv-execution" aria-hidden="true">
      <div className="pv-code-card">
        <div className="pv-code-head">
          <span /><span /><span />
          <b>breadthFirstSearch()</b>
        </div>
        <div className="pv-code-lines">
          {CODE_LINES.map((line, index) => (
            <span className="pv-code-line" key={line} style={{ '--i': index }}>
              <i>{String(index + 1).padStart(2, '0')}</i>
              <b>{line}</b>
              <em />
            </span>
          ))}
        </div>
      </div>
      <div className="pv-execution-flow">
        <span className="pv-flow-label">INPUT</span>
        <div className="pv-flow-nodes">
          {[0, 1, 2, 3].map((index) => (
            <span className="pv-flow-node" key={index} style={{ '--i': index }}>
              {['A', 'B', 'D', 'F'][index]}
            </span>
          ))}
        </div>
        <span className="pv-flow-label">OUTPUT</span>
        <div className="pv-execution-meter"><i /></div>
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
    <div className="pv-os" aria-hidden="true">
      <div className="pv-os-labels"><span>R_QUEUE</span><span>CPU · CORE 01</span></div>
      <div className="pv-os-queue">
        {['P1', 'P2', 'P3', 'P4'].map((process, index) => (
          <span key={process} style={{ '--i': index }}>{process}</span>
        ))}
      </div>
      <div className="pv-gantt">
        {processes.map((block, index) => (
          <span
            key={block.color}
            style={{ '--w': block.grow, '--c': block.color, '--i': index }}
          />
        ))}
        <i className="pv-playhead" />
      </div>
      <div className="pv-os-ticks"><span>0 ms</span><span>12 ms</span><span>24 ms</span><span>36 ms</span></div>
    </div>
  );
}

function CompressionScene() {
  const bits = ['1', '0', '1', '1', '0', '1', '0', '0', '1', '0', '1', '1', '0', '1'];

  return (
    <div className="pv-compress" aria-hidden="true">
      <div className="pv-compression-labels"><span>RAW BITS</span><span>ENCODED</span></div>
      <div className="pv-bits">
        {bits.map((bit, index) => (
          <span key={`${bit}-${index}`} style={{ '--i': index }}>{bit}</span>
        ))}
      </div>
      <div className="pv-compress-flow"><i /><i /><i /><i /><i /></div>
      <div className="pv-meter"><span /></div>
      <div className="pv-compression-caption"><span>INPUT SIZE</span><b>−38%</b></div>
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
};

export default function HomeHeroAnimation() {
  const t = useT();
  const visualRef = useRef(null);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [isInView, setIsInView] = useState(true);
  const [isPageVisible, setIsPageVisible] = useState(
    () => document.visibilityState === 'visible',
  );
  const activeScene = SCENES[sceneIndex];
  const Scene = SCENE_COMPONENTS[activeScene.id];
  const Icon = activeScene.icon;
  const shouldAnimate = !reducedMotion && isInView && isPageVisible;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => setReducedMotion(event.matches);
    preference.addEventListener('change', handleChange);
    return () => preference.removeEventListener('change', handleChange);
  }, []);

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
    observer?.observe(visual);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!shouldAnimate) return undefined;
    const timer = window.setTimeout(() => {
      setSceneIndex((current) => (current + 1) % SCENES.length);
    }, SCENE_DURATION);
    return () => window.clearTimeout(timer);
  }, [sceneIndex, shouldAnimate]);

  return (
    <div
      ref={visualRef}
      className={`home-hero-visual${shouldAnimate ? '' : ' home-hero-visual--paused'}`}
    >
      <span className="hero-aurora hero-aurora--one" aria-hidden="true" />
      <span className="hero-aurora hero-aurora--two" aria-hidden="true" />
      <span className="hero-orbit hero-orbit--one" aria-hidden="true" />
      <span className="hero-orbit hero-orbit--two" aria-hidden="true" />

      <div className="hero-stage">
        <div className="hero-stage-head">
          <span className="hero-stage-dot" aria-hidden="true" />
          <span className="hero-stage-dot" aria-hidden="true" />
          <span className="hero-stage-dot" aria-hidden="true" />
          <span className="hero-stage-title">
            <Icon size={15} aria-hidden="true" />
            <span>{t(`home:hero.previews.${activeScene.id}`)}</span>
          </span>
          <span className="hero-stage-count" aria-hidden="true">
            {String(sceneIndex + 1).padStart(2, '0')} / {String(SCENES.length).padStart(2, '0')}
          </span>
        </div>

        <div className="hero-scene-shell" key={activeScene.id} aria-hidden="true">
          <Scene />
        </div>

        <div className="hero-stage-foot" aria-hidden="true">
          <span>{activeScene.stat}</span>
          <span>{activeScene.meta}</span>
        </div>

        <div className="hero-sequence-track" aria-hidden="true">
          {SCENES.map((scene, index) => (
            <span
              key={scene.id}
              className={`hero-sequence-segment${index < sceneIndex ? ' is-complete' : ''}${index === sceneIndex ? ' is-active' : ''}`}
            >
              <i style={{ '--scene-duration': `${SCENE_DURATION}ms` }} />
            </span>
          ))}
        </div>
      </div>

    </div>
  );
}
