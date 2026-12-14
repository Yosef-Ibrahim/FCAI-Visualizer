import { useId } from 'react';
import { useT } from '@/hooks/useT';
import { waitEdges, type Scenario, type Snapshot } from './engine/simulation';
import { processLabel } from './lessonText';

const size = 280;
const center = size / 2;

function point(index: number, count: number, radius: number) {
  const angle = (index / count - 0.25) * 2 * Math.PI;
  return { x: center + radius * Math.cos(angle), y: center + radius * Math.sin(angle) };
}

function edgePath(start: ReturnType<typeof point>, end: ReturnType<typeof point>, bend = 0, inset = 20) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy) || 1;
  return `M ${start.x + dx / length * inset} ${start.y + dy / length * inset} Q ${(start.x + end.x) / 2 - dy / length * bend} ${(start.y + end.y) / 2 + dx / length * bend} ${end.x - dx / length * inset} ${end.y - dy / length * inset}`;
}

export default function ProcessGraph({ scenario, snapshot, cycle }: { scenario: Scenario; snapshot: Snapshot; cycle: number[] }) {
  const t = useT('osProcesses');
  const id = useId();
  const count = snapshot.actors.length;
  const actors = snapshot.actors.map((_, index) => point(index, count, scenario.ring ? 110 : 85));
  const waits = waitEdges(scenario, snapshot);
  const forks = scenario.ring ? Object.entries(snapshot.resources) : [];

  return (
    <figure className="m-0 min-w-0 rounded-lg border border-border bg-muted/35 p-3">
      <figcaption className="text-sm font-semibold">{t(scenario.ring ? 'table' : 'waitGraph')}</figcaption>
      <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto block aspect-square w-full max-w-[290px] [direction:ltr]" role="img" aria-label={t(scenario.ring ? 'table' : 'waitGraph')}>
        <defs>
          <marker id={id} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="context-stroke" />
          </marker>
        </defs>
        {scenario.ring ? (
          <>
            <circle cx={center} cy={center} r="79" className="fill-surface stroke-border" />
            {forks.map(([key, fork], index) => {
              const position = point(index + 0.5, count, 72);
              const holder = fork.owners[0];
              return (
                <g key={key}>
                  {holder !== undefined && <path d={edgePath(position, actors[holder], 0, 14)} className="fill-none stroke-accent stroke-2" markerEnd={`url(#${id})`} />}
                  <rect x={position.x - 12} y={position.y - 11} width="24" height="22" rx="5" className="fill-background stroke-border" />
                  <text x={position.x} y={position.y} dy=".35em" textAnchor="middle" className="fill-foreground font-mono text-[11px]">{key}</text>
                </g>
              );
            })}
            {waits.map(({ from, to, resource }) => {
              const index = forks.findIndex(([key]) => key === resource);
              return <path key={`${from}-${to}`} d={edgePath(actors[from], point(index + 0.5, count, 72), 3, 14)} className="fill-none stroke-destructive stroke-2 [stroke-dasharray:4_3]" markerEnd={`url(#${id})`} />;
            })}
          </>
        ) : waits.map(({ from, to, resource }) => (
          <path key={`${from}-${to}-${resource}`} d={edgePath(actors[from], actors[to], 25)} markerEnd={`url(#${id})`} className={cycle.includes(from) && cycle.includes(to) ? 'fill-none stroke-destructive stroke-2' : 'fill-none stroke-accent stroke-2'} />
        ))}
        {actors.map((position, index) => (
          <g key={index}>
            <circle cx={position.x} cy={position.y} r="19" className={cycle.includes(index) ? 'fill-destructive/15 stroke-destructive stroke-2' : 'fill-background stroke-border stroke-2'} />
            <text x={position.x} y={position.y} dy=".35em" textAnchor="middle" className="fill-foreground font-mono text-xs">{processLabel(index)}</text>
          </g>
        ))}
      </svg>
      <ul className="m-0 list-none space-y-1 p-0 text-xs text-text-subtle">
        {waits.length ? waits.map(({ from, to, resource }) => (
          <li key={`${from}-${to}-${resource}`}>{t('waitingOn', { from: processLabel(from), to: processLabel(to), resource })}</li>
        )) : <li>{t('noWaiting')}</li>}
      </ul>
    </figure>
  );
}
