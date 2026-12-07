// @ts-check

import { useT } from '../../../hooks/useT';
import { useLocale } from '../../../hooks/useLocale';
import { stepText } from '../../../i18n/stepText';
import { formatNumber } from '../../../i18n/format';
import CodePanel from '../../../components/shared/CodePanel';
import SortingCompareChart from '../../sorting/components/SortingCompareChart';
import CompareSearchingChart from '../scenes/CompareSearchingChart';
import CompareGraphScene from '../scenes/CompareGraphScene';
import CompareTreeScene from '../scenes/CompareTreeScene';
import CompareDsScene from '../scenes/CompareDsScene';
import { EYEBROW_CLASS, NOTE_CLASS } from '../compareStyles';

/**
 * One side of the comparison: scene, narration, result, complexity and code.
 * Props only.
 */
export interface ComparePanelProps {
  run: import('../compareStore').CompareRun;
  tick: number;
  side: 'A' | 'B';
}

export default function ComparePanel({ run, tick, side }: ComparePanelProps) {
  const t = useT('compare');
  const { locale } = useLocale();
  const index = Math.min(tick - 1, run.steps.length - 1);
  interface ComparePanelStep {
    msgKey?: string;
    msgParams?: Record<string, unknown>;
    msg?: string;
    label?: string;
    found?: boolean;
    foundIdx?: number;
    graph?: { mstEdges?: Array<{ from: string | number; to: string | number; weight: number }>; order?: Array<string | number> };
    data?: { values?: Array<string | number> };
    height?: number | string;
    nodeCount?: number;
    inOrder?: Array<string | number>;
    outputArr?: Array<number | null>;
    arr?: number[];
    codeLines?: { js?: number };
    codeLine?: number;
    [key: string]: unknown;
  }
  const step = run.steps[index] as ComparePanelStep | undefined;
  const message = step ? (step.msgKey ? stepText(step) : String(step.msg || step.label || '')) : undefined;
  const done = tick >= run.steps.length;
  const category = run.algorithm.category;
  const isSorting = category === 'sorting';
  const isSearching = category === 'searching';
  const isGraph = category === 'graphs';
  const isDataStructure = category === 'data-structures';
  const isTrees = category === 'trees';
  const algorithmName = t(`algorithms:${run.algorithm.id}.name`, { defaultValue: run.algorithm.name });
  const sceneLabel = t('panel.aria.canvas', { name: algorithmName, message: message || t('panel.aria.original') });

  const complexity = run.algorithm.complexity;
  const snippet = run.algorithm.codeSnippets?.js;
  const graph = step?.graph;
  const result = isSearching
    ? step?.found === true
      ? t('result.searchFound', {
          value: formatNumber(run.target ?? 0, locale),
          index: formatNumber(step.foundIdx ?? 0, locale),
        })
      : t('result.searchNotFound', { value: formatNumber(run.target ?? 0, locale) })
    : isGraph
      ? graph?.mstEdges?.length
        ? t('result.mstEdges', {
            edges: graph.mstEdges
              .map((edge: { from: string | number; to: string | number; weight: number }) => `${edge.from}—${edge.to} (${formatNumber(edge.weight, locale)})`)
              .join(', '),
          })
        : graph?.order?.length
          ? t('result.visitOrder', { order: graph.order.join(' → ') })
          : (step?.msgKey ? stepText(step) : (step?.msg || ''))
      : isDataStructure
        ? t('result.remainingValues', { values: step?.data?.values?.join(', ') ?? '' })
        : isTrees
          ? t('result.treeSummary', {
              height: step?.height ?? '—',
              count: step?.nodeCount ?? 0,
              nodeWord: t('result.treeNodes', { count: step?.nodeCount ?? 0 }),
              order: step?.inOrder?.join(' → ') || '',
            })
          : (step?.outputArr ?? step?.arr)?.join(', ') || t('result.finalOutput');
  const metrics = isGraph
    ? [
        { labelKey: 'panel.metrics.time', value: complexity?.access || complexity?.avg || '—' },
        { labelKey: 'panel.metrics.space', value: complexity?.space || '—' },
      ]
    : isDataStructure
      ? [
          { labelKey: 'panel.metrics.insert', value: complexity?.insert || '—' },
          { labelKey: 'panel.metrics.delete', value: complexity?.delete || '—' },
          { labelKey: 'panel.metrics.space', value: complexity?.space || '—' },
        ]
      : isTrees
        ? [
            { labelKey: 'panel.metrics.insert', value: complexity?.insert || '—' },
            { labelKey: 'panel.metrics.search', value: complexity?.search || '—' },
            { labelKey: 'panel.metrics.space', value: complexity?.space || '—' },
          ]
        : [
            { labelKey: 'panel.metrics.avgTime', value: complexity?.avg || '—' },
            { labelKey: 'panel.metrics.worstTime', value: complexity?.worst || '—' },
            { labelKey: 'panel.metrics.extraSpace', value: complexity?.space || '—' },
          ];

  return (
    <section className="min-w-0 overflow-hidden rounded-[14px] border border-border bg-surface" aria-label={t('panel.aria.panel', { side, name: algorithmName })}>
      <header className="flex items-center justify-between gap-3 p-[18px]">
        <div><span className={EYEBROW_CLASS}>{t('setup.algorithmSide', { side })}</span><h2 className="mt-[5px] text-xl">{algorithmName}</h2></div>
        <span
          className={`rounded-[20px] border border-border bg-background px-2.5 py-1.5 text-xs whitespace-nowrap${done ? ' text-accent-3' : ''}`}
        >
          {done ? t('panel.badge.finished') : tick === 0 ? t('panel.badge.ready') : t('panel.badge.inProgress')}
        </span>
      </header>
      <div className="h-[360px] overflow-auto border-y border-border bg-background max-[600px]:h-[300px]">
        {isSorting ? (
          <SortingCompareChart
            steps={run.steps as Array<import('../../../utils/sortingEchartsMapper').SortingStep>}
            stepIndex={index}
            initialArray={run.input as number[]}
            strategyName={run.algorithm.id}
            ariaLabel={sceneLabel}
          />
        ) : isSearching ? (
          <CompareSearchingChart
            steps={run.steps as Array<import('../../../application/algorithms/searching/strategies/index').SearchingStep>}
            stepIndex={index}
            initialArray={run.input as number[]}
            strategyName={run.algorithm.id}
            ariaLabel={sceneLabel}
          />
        ) : isGraph ? (
          <CompareGraphScene input={run.input as import('../utils/parsing').ParsedGraph} step={step} />
        ) : isDataStructure ? (
          <CompareDsScene algorithmId={run.algorithm.id} step={step} />
        ) : isTrees ? (
          <CompareTreeScene step={step} type={run.algorithm.id} ariaLabel={sceneLabel} />
        ) : null}
      </div>
      <div>
        <div className="flex justify-between text-xs">
          <span>{t('panel.recordedSteps')}</span>
          <strong>{formatNumber(Math.min(tick, run.steps.length), locale)} / {formatNumber(run.steps.length, locale)}</strong>
        </div>
        <progress
          className="my-2 h-2 w-full accent-[var(--accent)]"
          max={run.steps.length}
          value={Math.min(tick, run.steps.length)}
          aria-label={t('panel.aria.progress', { name: algorithmName })}
        />
        <p
          className="my-3 min-h-12 text-sm leading-[1.6]"
          aria-live="polite"
        >
          {message || t('panel.narrationStart')}
        </p>
        {done && <p className="font-mono text-xs [overflow-wrap:anywhere]">{t('panel.resultLabel')}{result}</p>}
        <dl className="m-0 grid grid-cols-3 gap-2">
          {metrics.map((metric) => (
            <div key={metric.labelKey} className="rounded-[8px] bg-background p-2.5">
              <dt className="text-[11px] text-muted-foreground">{t(metric.labelKey)}</dt>
              <dd className="mt-1.5 font-mono text-[13px]">{String(metric.value)}</dd>
            </div>
          ))}
        </dl>
        <p className={NOTE_CLASS}>
          {complexity?.note
            ? t(`algorithms:${run.algorithm.id}.complexityNote`, { defaultValue: complexity.note })
            : ''}
        </p>
        {snippet && (
          <details className="mt-4">
            <summary className="cursor-pointer text-[13px]">{t('panel.viewCode')}</summary>
            <CodePanel codeSnippet={Array.isArray(snippet) ? snippet.join('\n') : snippet} activeLine={step?.codeLines?.js ?? step?.codeLine ?? -1} />
          </details>
        )}
      </div>
    </section>
  );
}
