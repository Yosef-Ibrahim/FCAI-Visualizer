import { useEffect, useMemo, useState } from 'react';
import PlaybackDock from '@/components/shared/PlaybackDock';
import { useT } from '../../../hooks/useT';
import {
  INTERVAL_PRESETS,
  buildIntervalSegmentTree,
  canonicalIntervalCover,
  formatInterval,
  parseHalfOpenIntervals,
  parseHalfOpenQuery,
} from '../engine/intervalSegmentTree';
import type { IntervalBuild, IntervalNode } from '../engine/intervalSegmentTree';

interface IntervalSegmentModeProps {
  hidden: boolean;
  onPageModeChange: (mode: 'interval' | 'array') => void;
}

const DEFAULT_PRESET = INTERVAL_PRESETS[0];

function collectNodes(node: IntervalNode, nodes: IntervalNode[] = []): IntervalNode[] {
  nodes.push(node);
  if (node.left) collectNodes(node.left, nodes);
  if (node.right) collectNodes(node.right, nodes);
  return nodes;
}

export default function IntervalSegmentMode({ hidden, onPageModeChange: _onPageModeChange }: IntervalSegmentModeProps) {
  const tt = useT('segmentTree');
  const [intervalDraft, setIntervalDraft] = useState<string>(DEFAULT_PRESET.intervals);
  const [queryDraft, setQueryDraft] = useState<string>(DEFAULT_PRESET.queries[0]);
  const [notice, setNotice] = useState('');
  const [built, setBuilt] = useState<IntervalBuild>(() => {
    const parsed = parseHalfOpenIntervals(DEFAULT_PRESET.intervals);
    return parsed.ok ? buildIntervalSegmentTree(parsed.intervals) : buildIntervalSegmentTree([{ lo: 2, hi: 7 }]);
  });
  const [canonical, setCanonical] = useState(() => canonicalIntervalCover(
    buildIntervalSegmentTree(parseHalfOpenIntervals(DEFAULT_PRESET.intervals).ok
      ? (parseHalfOpenIntervals(DEFAULT_PRESET.intervals) as { ok: true; intervals: { lo: number; hi: number }[] }).intervals
      : [{ lo: 2, hi: 7 }]),
    { lo: 9, hi: 13 },
  ));
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [paperLeaves, setPaperLeaves] = useState<string>(DEFAULT_PRESET.leaves);

  const steps = canonical.steps;
  const activeStep = steps[stepIdx] ?? null;

  useEffect(() => {
    if (!playing || stepIdx >= steps.length - 1) return;
    const timer = window.setTimeout(() => {
      setStepIdx((index) => Math.min(index + 1, steps.length - 1));
      if (stepIdx + 1 >= steps.length - 1) setPlaying(false);
    }, speed === 2 ? 280 : speed === 0.5 ? 900 : 550);
    return () => window.clearTimeout(timer);
  }, [playing, stepIdx, steps.length, speed]);

  useEffect(() => {
    if (hidden) return;
    const url = new URL(window.location.href);
    url.searchParams.set('pageMode', 'interval');
    url.searchParams.set('mode', 'interval');
    url.searchParams.set('intervals', intervalDraft);
    const query = parseHalfOpenQuery(queryDraft);
    if (query.ok) url.searchParams.set('query', formatInterval(query.interval));
    url.searchParams.set('step', String(stepIdx));
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  }, [hidden, intervalDraft, queryDraft, stepIdx]);

  useEffect(() => {
    if (hidden) return;
    const params = new URL(window.location.href).searchParams;
    if (params.get('pageMode') !== 'interval') return;
    const intervalsParam = params.get('intervals');
    const queryParam = params.get('query');
    const stepParam = Number(params.get('step') ?? 0);
    if (intervalsParam) {
      const parsed = parseHalfOpenIntervals(intervalsParam);
      if (parsed.ok) {
        const timer = window.setTimeout(() => {
          const nextBuild = buildIntervalSegmentTree(parsed.intervals);
          setBuilt(nextBuild);
          setIntervalDraft(intervalsParam);
          if (queryParam) {
            const query = parseHalfOpenQuery(queryParam);
            if (query.ok) {
              setQueryDraft(queryParam);
              setCanonical(canonicalIntervalCover(nextBuild, query.interval));
            }
          }
          if (Number.isSafeInteger(stepParam) && stepParam >= 0) setStepIdx(stepParam);
        }, 0);
        return () => window.clearTimeout(timer);
      }
    }
  }, [hidden]);

  const endpointIndex = useMemo(() => new Map(built.endpoints.map((endpoint, index) => [endpoint, index])), [built]);
  const nodes = collectNodes(built.root);
  const width = 900;
  const leafCount = built.leaves.length;
  const endpointStep = built.endpoints.length > 1 ? width / (built.endpoints.length - 1) : width;
  const nodePositions = new Map<number, { x: number; y: number }>();
  const nodeDepth = new Map<number, number>();
  const assign = (node: IntervalNode, depth: number) => {
    const loIndex = endpointIndex.get(node.lo) ?? 0;
    const hiIndex = endpointIndex.get(node.hi) ?? built.endpoints.length - 1;
    nodePositions.set(node.id, { x: ((loIndex + hiIndex) / 2) * endpointStep, y: 28 + depth * 68 });
    nodeDepth.set(node.id, depth);
    if (node.left) assign(node.left, depth + 1);
    if (node.right) assign(node.right, depth + 1);
  };
  assign(built.root, 0);
  const takenIds = new Set(activeStep?.takenIds ?? []);
  if (activeStep?.kind === 'take') takenIds.add(activeStep.nodeId ?? -1);
  const finalIds = new Set(canonical.nodeIds);

  const buildFromDraft = () => {
    const parsed = parseHalfOpenIntervals(intervalDraft);
    if (!parsed.ok) {
      setNotice(parsed.message);
      return;
    }
    const nextBuild = buildIntervalSegmentTree(parsed.intervals);
    setBuilt(nextBuild);
    setNotice('');
    runQuery(nextBuild);
  };

  const runQuery = (nextBuild: IntervalBuild = built) => {
    const parsed = parseHalfOpenQuery(queryDraft);
    if (!parsed.ok) {
      setNotice(parsed.message);
      return;
    }
    setCanonical(canonicalIntervalCover(nextBuild, parsed.interval));
    setStepIdx(0);
    setPlaying(false);
    setNotice('');
  };

  const loadPreset = (preset: typeof INTERVAL_PRESETS[number]) => {
    const parsed = parseHalfOpenIntervals(preset.intervals);
    if (!parsed.ok) return;
    const nextBuild = buildIntervalSegmentTree(parsed.intervals);
    setIntervalDraft(preset.intervals);
    setQueryDraft(preset.queries[0]);
    setBuilt(nextBuild);
    setPaperLeaves(preset.leaves);
    const query = parseHalfOpenQuery(preset.queries[0]);
    if (query.ok) {
      setCanonical(canonicalIntervalCover(nextBuild, query.interval));
      setStepIdx(0);
      setNotice('');
    }
  };

  const why = activeStep
    ? `${tt(`visualizer.interval.why.${activeStep.whyKey}`, activeStep.whyParams ?? {})}`
    : tt('visualizer.interval.walkIdle');

  return (
    <div hidden={hidden} className="flex w-full min-w-0 max-w-full flex-col gap-4 overflow-hidden">
      <div className="flex flex-wrap gap-2" role="group" aria-label={tt('visualizer.interval.presets')}>
        {INTERVAL_PRESETS.map((preset) => (
          <button key={preset.id} type="button" onClick={() => loadPreset(preset)} className="rounded-sm border border-border bg-surface px-3 py-2 text-left text-[12px] font-semibold text-foreground">
            {preset.label}
          </button>
        ))}
      </div>

      <section className="grid min-w-0 gap-3 rounded-md border border-border bg-surface p-3 max-[640px]:grid-cols-1 md:grid-cols-[1fr_1fr_auto]">
        <label className="flex min-w-0 flex-col gap-1 text-[11px] font-bold uppercase tracking-[0.08em] text-text-muted">
          {tt('visualizer.interval.inputIntervals')}
          <input value={intervalDraft} onChange={(event) => setIntervalDraft(event.target.value)} className="min-h-9 w-full rounded-sm border border-[var(--input-border)] bg-[var(--input-bg)] px-2 text-[13px] normal-case text-foreground" />
        </label>
        <label className="flex min-w-0 flex-col gap-1 text-[11px] font-bold uppercase tracking-[0.08em] text-text-muted">
          {tt('visualizer.interval.query')}
          <input value={queryDraft} onChange={(event) => setQueryDraft(event.target.value)} className="min-h-9 w-full rounded-sm border border-[var(--input-border)] bg-[var(--input-bg)] px-2 text-[13px] normal-case text-foreground" />
        </label>
        <div className="flex items-end gap-2">
          <button type="button" onClick={buildFromDraft} className="min-h-9 rounded-sm border border-accent bg-accent px-3 text-[12px] font-bold text-accent-ink">{tt('visualizer.interval.build')}</button>
          <button type="button" onClick={() => runQuery()} className="min-h-9 rounded-sm border border-border bg-[var(--button-secondary)] px-3 text-[12px] font-bold text-foreground">{tt('visualizer.interval.runQuery')}</button>
        </div>
        {notice && <p role="alert" className="text-[12px] font-semibold text-destructive-text md:col-span-3">{notice}</p>}
      </section>

      <PlaybackDock
        namespace="segmentTree:visualizer.interval"
        stepIndex={stepIdx}
        totalSteps={steps.length}
        isPlaying={playing}
        speed={speed}
        onToggle={() => setPlaying((value) => !value)}
        onPrev={() => setStepIdx((index) => Math.max(0, index - 1))}
        onNext={() => setStepIdx((index) => Math.min(steps.length - 1, index + 1))}
        onSeek={setStepIdx}
        onReset={() => setStepIdx(0)}
        onSpeedChange={setSpeed}
      />

      <section className="min-w-0 max-w-full rounded-md border border-border bg-surface p-3">
        <h2 className="mb-2 text-[16px] font-bold text-foreground">{tt('visualizer.interval.tree')}</h2>
        <div className="max-w-full overflow-x-auto">
          <svg viewBox={`0 0 ${width} ${(Math.max(...nodeDepth.values()) + 1) * 68 + 20}`} className="min-w-[620px] w-full" role="img" aria-label={tt('visualizer.interval.treeAria')}>
            {nodes.map((node) => node.left ? (
              <line key={`l-${node.id}`} x1={nodePositions.get(node.id)?.x} y1={nodePositions.get(node.id)?.y} x2={nodePositions.get(node.left.id)?.x} y2={nodePositions.get(node.left.id)?.y} stroke="var(--edgeCol)" strokeWidth="2" />
            ) : null)}
            {nodes.map((node) => node.right ? (
              <line key={`r-${node.id}`} x1={nodePositions.get(node.id)?.x} y1={nodePositions.get(node.id)?.y} x2={nodePositions.get(node.right.id)?.x} y2={nodePositions.get(node.right.id)?.y} stroke="var(--edgeCol)" strokeWidth="2" />
            ) : null)}
            {nodes.map((node) => {
              const position = nodePositions.get(node.id)!;
              const highlighted = takenIds.has(node.id) || finalIds.has(node.id);
              const current = activeStep?.nodeId === node.id;
              return (
                <g key={node.id} transform={`translate(${position.x} ${position.y})`}>
                  <rect x="-47" y="-17" width="94" height="34" rx="8" fill={current ? 'var(--accent)' : highlighted ? 'color-mix(in srgb, var(--accent) 30%, var(--surface))' : 'var(--surface-2)'} stroke={current ? 'var(--accent)' : 'var(--border)'} />
                  <text textAnchor="middle" dominantBaseline="middle" fill="var(--foreground)" fontSize="12" fontWeight="700">{`[${node.lo},${node.hi}[`}</text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="mt-2 max-w-full overflow-x-auto" aria-label={tt('visualizer.interval.leaves')}>
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${leafCount}, minmax(55px, 55px))`, width: `${Math.max(leafCount * 56 - 1, 0)}px` }}>
            {built.leaves.map((leaf) => (
              <div key={`${leaf.lo}-${leaf.hi}`} className="rounded-sm border border-border bg-surface-2 px-1 py-1 text-center font-mono text-[11px] text-foreground">{formatInterval(leaf)}</div>
            ))}
          </div>
        </div>
        <p className="mt-2 text-[11.5px] text-text-muted"><b>{tt('visualizer.interval.paperLeaves')}:</b> {paperLeaves}</p>
      </section>

      <section className="grid min-w-0 gap-3 rounded-md border border-border bg-surface p-3 md:grid-cols-[1fr_auto]">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-text-muted">{tt('visualizer.status')}</span>
          <p className="m-0 mt-1 text-[13px] text-foreground">{why}</p>
        </div>
        <div className="text-right max-[640px]:text-left">
          <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-text-muted">{tt('visualizer.interval.canonicalCount')}</span>
          <p className="m-0 mt-1 text-[20px] font-bold text-accent">{canonical.cover.length}</p>
        </div>
        <div className="md:col-span-2">
          <b>{tt('visualizer.interval.canonicalSet')}:</b>{' '}
          <span className="font-mono">{canonical.cover.map(formatInterval).join('  ')}</span>
        </div>
      </section>
    </div>
  );
}
