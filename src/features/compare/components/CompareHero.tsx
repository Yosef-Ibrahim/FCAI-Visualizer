// @ts-check

const FIRST_BARS = [28, 44, 35, 58, 48, 73];
const SECOND_BARS = [38, 31, 56, 42, 68, 51];

const HERO_CLASS = [
  'group relative isolate grid min-h-[176px] min-w-0 grid-cols-[1fr_1fr] items-center gap-3',
  'overflow-hidden rounded-[18px] border p-4 shadow-soft',
  'border-[color-mix(in_srgb,var(--accent)_25%,var(--border))]',
  'bg-[radial-gradient(ellipse_at_50%_50%,color-mix(in_srgb,var(--accent)_9%,transparent),transparent_62%),linear-gradient(145deg,var(--surface),var(--surface2))]',
  'max-[800px]:w-[min(100%,380px)] max-[800px]:min-h-[164px]',
].join(' ');

const CHART_CLASS = [
  'flex h-[136px] min-w-0 flex-col justify-between rounded-[12px] border border-border px-[11px] py-2.5',
  'bg-[color-mix(in_srgb,var(--surface)_92%,transparent)]',
  'transition-[transform,border-color,box-shadow] duration-[240ms]',
].join(' ');

const CHART_FIRST_CLASS = [
  '[--demo-color:var(--accent)]',
  'group-hover:-translate-y-[3px]',
  'group-hover:border-[color-mix(in_srgb,var(--accent)_52%,var(--border))]',
  'group-hover:shadow-[0_8px_18px_color-mix(in_srgb,var(--accent)_10%,transparent)]',
].join(' ');

const CHART_SECOND_CLASS = '[--demo-color:var(--text-muted)] group-hover:translate-y-[2px]';

const HEAD_CLASS = 'flex h-4 items-center gap-1';

const HEAD_KEY_CLASS = [
  'me-auto grid size-[17px] flex-[0_0_17px] place-items-center rounded-[6px] border',
  'border-[color-mix(in_srgb,var(--demo-color)_45%,var(--border))]',
  'bg-[color-mix(in_srgb,var(--demo-color)_11%,var(--surface))]',
  'font-mono text-[8px]/1 font-extrabold text-[var(--demo-color)]',
].join(' ');

const HEAD_DOT_CLASS = 'size-1 rounded-full bg-[color-mix(in_srgb,var(--text-muted)_24%,var(--surface))]';

const BARS_CLASS = 'flex h-14 items-end justify-between gap-1 border-b border-border px-[3px] pb-1';

const BAR_CLASS = [
  'block h-[var(--bar-height)] w-[9px] max-w-[18%] flex-1 origin-bottom scale-y-[0.78]',
  'rounded-t-[3px] rounded-b-[1px]',
  'bg-[color-mix(in_srgb,var(--demo-color)_68%,var(--surface))]',
  '[&:nth-child(3n+1)]:bg-[var(--demo-color)]',
  'motion-reduce:scale-y-100 motion-reduce:animate-none',
].join(' ');

const BAR_FIRST_ANIMATION = 'animate-[cmp-demo-bar-run_2.2s_ease-in-out_infinite_alternate]';
const BAR_SECOND_ANIMATION = 'animate-[cmp-demo-bar-run_2.8s_ease-in-out_infinite_alternate]';

const METER_CLASS = 'h-[5px] overflow-hidden rounded-full bg-surface2';

const METER_FILL_CLASS = [
  'block size-full origin-left scale-x-[0.48] rounded-[inherit] bg-[var(--demo-color)]',
  'animate-[cmp-demo-meter-run_3.4s_ease-in-out_infinite_alternate]',
  'motion-reduce:scale-x-[0.68] motion-reduce:animate-none',
].join(' ');

const METER_FILL_SECOND_CLASS = 'delay-[400ms] duration-[4.1s]';

const METRIC_CLASS = 'flex h-[5px] items-center gap-[5px]';

const METRIC_DOT_CLASS = [
  'size-[5px] flex-[0_0_5px] rounded-full bg-[var(--demo-color)]',
  'animate-[cmp-demo-pulse_1.8s_ease-in-out_infinite] motion-reduce:animate-none',
].join(' ');

const METRIC_LINE_CLASS = 'h-[3px] w-[38%] rounded-full bg-[color-mix(in_srgb,var(--text-muted)_24%,var(--surface))]';

const VS_CLASS = [
  'absolute top-1/2 left-1/2 z-[1] grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center',
  'rounded-full border border-[color-mix(in_srgb,var(--accent)_42%,var(--border))] bg-surface',
  'font-mono text-[7px]/1 font-extrabold text-accent shadow-soft',
].join(' ');

/**
 * @param {{ label: string, bars: number[], chartClass: string, barAnimation: string, fillClass?: string }} props
 */
function DemoChart({ label, bars, chartClass, barAnimation, fillClass }: { label: string; bars: number[]; chartClass: string; barAnimation: string; fillClass?: string }) {
  return (
    <div className={`${CHART_CLASS} ${chartClass}`}>
      <div className={HEAD_CLASS}>
        <span className={HEAD_KEY_CLASS}>{label}</span>
        <i className={HEAD_DOT_CLASS} />
        <i className={HEAD_DOT_CLASS} />
        <i className={HEAD_DOT_CLASS} />
      </div>
      <div className={BARS_CLASS}>
        {bars.map((height, index) => (
          <span
            key={height}
            className={`${BAR_CLASS} ${barAnimation}`}
            style={{ '--bar-height': `${height}%`, animationDelay: `${index * 90}ms` }}
          />
        ))}
      </div>
      <div className={METER_CLASS}>
        <span className={`${METER_FILL_CLASS} ${fillClass ?? ''}`} />
      </div>
      <div className={METRIC_CLASS}>
        <i className={METRIC_DOT_CLASS} /> <span className={METRIC_LINE_CLASS} />
      </div>
    </div>
  );
}

/** Decorative header visual; hidden from assistive technology. */
export default function CompareHero() {
  return (
    <div className={HERO_CLASS} aria-hidden="true">
      <DemoChart label="A" bars={FIRST_BARS} chartClass={CHART_FIRST_CLASS} barAnimation={BAR_FIRST_ANIMATION} />
      <span className={VS_CLASS}>VS</span>
      <DemoChart
        label="B"
        bars={SECOND_BARS}
        chartClass={CHART_SECOND_CLASS}
        barAnimation={BAR_SECOND_ANIMATION}
        fillClass={METER_FILL_SECOND_CLASS}
      />
    </div>
  );
}
