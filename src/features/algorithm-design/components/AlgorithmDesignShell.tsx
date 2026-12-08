// @ts-check

import { useMemo } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Code2,
  CornerUpLeft,
} from 'lucide-react';
import PlaybackDock from '@/components/shared/PlaybackDock';
import CodePanel from '@/components/shared/CodePanel';
import ComplexityPanel from '@/components/shared/ComplexityPanel';
import { useT } from '@/hooks/useT';
import { stepText } from '@/i18n/stepText';
import { FAMILY_IDS, FAMILY_STRATEGIES } from '../engine/index';
import { DEFAULT_ALGO_BY_FAMILY, DP_COIN_ROUTE } from '../routes';
import { useAlgorithmDesign } from '../hooks/useAlgorithmDesign';
import { useAlgorithmDesignStore } from '../store/algorithmDesignStore';
import {
  ALGO_DESC_ACTIVE_CLASS,
  ALGO_DESC_CLASS,
  ALGO_LIST_CLASS,
  ALGO_TITLE_ACTIVE_CLASS,
  ALGO_TITLE_CLASS,
  CODE_DRAWER_CLASS,
  CODE_TAB_ACCENT_CLASS,
  CODE_TOGGLE_CLASS,
  CODE_TOGGLE_LEFT_CLASS,
  NARRATION_CLASS,
  RAIL_CLASS,
  RAIL_COPY_CLASS,
  RAIL_TITLE_CLASS,
  RELATED_LINKS_CLASS,
  RELATED_LINK_CLASS,
  RELATED_LINK_DESC_CLASS,
  RELATED_LINK_TITLE_CLASS,
  RELATED_STRIP_CLASS,
  RELATED_TITLE_CLASS,
  RESULT_CLASS,
  RECURRENCE_CLASS,
  SECTION_CLASS,
  SECTION_TITLE_CLASS,
  STAGE_CARD_CLASS,
  STAGE_PANE_CLASS,
  TELEMETRY_ALGO_CLASS,
  TELEMETRY_BAR_CLASS,
  TELEMETRY_ITEM_CLASS,
  TELEMETRY_ITEM_WIDE_CLASS,
  TELEMETRY_KEY_CLASS,
  TELEMETRY_METRICS_CLASS,
  TELEMETRY_PAIR_CLASS,
  TELEMETRY_VAL_CLASS,
  TRACEBACK_CLASS,
  WORKBENCH_CLASS,
  algoButtonClass,
  phasePillClass,
} from '../adxStyles';
import AlgorithmForm from './AlgorithmForm';
import DPMatrixView from '../scenes/DPMatrixView';
import CoinChangeView from '../scenes/CoinChangeView';
import IntervalTimelineView from '../scenes/IntervalTimelineView';
import KnapsackFillView from '../scenes/KnapsackFillView';
import type { InspectedCell } from '../engine/types';

/**
 * One workbench for both algorithm-design families. The store owns data and
 * playback; this shell only composes the rail, dock, stage and code drawer.
 *
 * @param {{ family: 'dp' | 'greedy' }} props
 */
export default function AlgorithmDesignShell({ family }: { family: 'dp' | 'greedy' }) {
  const t = useT(family);
  const { selectAlgo } = useAlgorithmDesign(family);

  const algoId = useAlgorithmDesignStore((state) => state.algoId);
  const storeFamily = useAlgorithmDesignStore((state) => state.family);
  const form = useAlgorithmDesignStore((state) => state.formByAlgo[state.algoId] ?? {});
  const steps = useAlgorithmDesignStore((state) => state.steps);
  const stepIdx = useAlgorithmDesignStore((state) => state.stepIdx);
  const playing = useAlgorithmDesignStore((state) => state.playing);
  const speed = useAlgorithmDesignStore((state) => state.speed);
  const lang = useAlgorithmDesignStore((state) => state.lang);
  const error = useAlgorithmDesignStore((state) => state.error);
  const codeOpen = useAlgorithmDesignStore((state) => state.codeOpen);
  const inspectedCell = useAlgorithmDesignStore((state) => state.inspectedCell);

  // The hook hydrates the requested family after mount; fall back to that
  // family's default strategy so the first render never reads stale data.
  const strategy = FAMILY_STRATEGIES[family][algoId]
    ?? FAMILY_STRATEGIES[family][DEFAULT_ALGO_BY_FAMILY[family]];
  const ids = FAMILY_IDS[family];
  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const currentStep = steps[safeIdx] ?? steps[0];
  const dpState = currentStep?.dp;
  const greedyState = currentStep?.greedy;

  const codeByLang = useMemo(() => {
    const raw = strategy.meta.codeSnippets ?? {};
    return Object.fromEntries(
      Object.entries(raw).map(([key, lines]) => [
        key,
        Array.isArray(lines) ? lines.join('\n') : String(lines),
      ]),
    );
  }, [strategy]);

  const activeCodeLine = (currentStep?.codeLines as Record<string, number> | undefined)?.[lang] ?? currentStep?.codeLine ?? -1;

  const complexity = useMemo(() => ({
    ...strategy.meta.complexity,
    note: t(`algos.${algoId}.complexityNote`, {
      defaultValue: /** @type {any} */ (strategy.meta.complexity)?.note ?? '',
    }),
  }), [strategy, algoId, t]);

  const telemetry = useMemo(() => {
    if (family === 'dp') {
      const phaseKey = dpState?.phase ?? 'init';
      return {
        phaseKey,
        recurrence: dpState?.recurrenceText || t('telemetry.pending'),
        result: dpState?.summary || t('telemetry.pending'),
      };
    }

    if (!greedyState) return { pairs: [] };
    const m = greedyState.metrics ?? {};
    if (greedyState.kind === 'activity') {
      return {
        pairs: [
          { label: t('views.activity.selectedCount'), value: `${m.selectedCount ?? 0} / ${m.totalCount ?? 0}` },
          {
            label: t('views.activity.lastFinish'),
            value: m.lastEnd !== null && m.lastEnd !== undefined ? String(m.lastEnd) : t('views.activity.noneYet'),
          },
        ],
      };
    }
    if (greedyState.kind === 'fractional-knapsack') {
      return {
        pairs: [
          { label: t('views.knapsack.capacityUsed'), value: `${m.usedWeight ?? 0} / ${m.capacity ?? 0}` },
          { label: t('views.knapsack.totalValue'), value: String(m.totalValue ?? 0) },
        ],
      };
    }
    return {
      pairs: [
        { label: t('views.coin.remaining'), value: `${m.remaining ?? 0} / ${m.target ?? 0}` },
        { label: t('views.coin.coinsUsed'), value: String(m.coinCount ?? 0) },
      ],
    };
  }, [family, dpState, greedyState, t]);

  // Render nothing for one frame until `load(family)` swaps in the right trace.
  if (storeFamily !== family) return null;

  const canJumpTraceback = family === 'dp'
    && steps.some((step) => step.dp?.phase === 'traceback');

  return (
    <div className={`${WORKBENCH_CLASS} animate-in`}>
      <aside className={RAIL_CLASS} aria-label={t('controls.parameters')}>
        <header>
          <h1 className={RAIL_TITLE_CLASS}>{t('title')}</h1>
          <p className={RAIL_COPY_CLASS}>{t('subtitle')}</p>
        </header>

        <section className={SECTION_CLASS}>
          <h2 className={SECTION_TITLE_CLASS}>{t('controls.algorithm')}</h2>
          <div className={ALGO_LIST_CLASS} role="tablist" aria-label={t('controls.algorithm')}>
            {ids.map((id) => {
              const selected = id === algoId;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={algoButtonClass(selected)}
                  onClick={() => selectAlgo(id)}
                >
                  <span className={selected ? ALGO_TITLE_ACTIVE_CLASS : ALGO_TITLE_CLASS}>
                    {t(`algos.${id}.name`)}
                  </span>
                  <span className={selected ? ALGO_DESC_ACTIVE_CLASS : ALGO_DESC_CLASS}>
                    {t(`algos.${id}.shortDesc`)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className={SECTION_CLASS}>
          <h2 className={SECTION_TITLE_CLASS}>{t('controls.parameters')}</h2>
          <AlgorithmForm
            algoId={algoId}
            form={form}
            error={error}
            t={t}
            onChange={(field: string, value: string) => useAlgorithmDesignStore.getState().setFormField(field, value)}
            onApply={() => useAlgorithmDesignStore.getState().applyForm()}
            onResetDefaults={() => useAlgorithmDesignStore.getState().resetDefaults()}
            onLoadPreset={(preset: { coins: readonly number[]; amount: number }) => useAlgorithmDesignStore.getState().loadCoinPreset(preset)}
          />
        </section>

        {canJumpTraceback && (
          <Button
            type="button"
            className={TRACEBACK_CLASS}
            onClick={() => useAlgorithmDesignStore.getState().jumpToTraceback()}
          >
            <CornerUpLeft size={14} />
            {t('controls.jumpToTraceback')}
          </Button>
        )}

        <ComplexityPanel complexity={complexity} compact />
      </aside>

      <main className={STAGE_PANE_CLASS}>
        <PlaybackDock
          namespace={`${family}:visualizer`}
          stepIndex={safeIdx}
          totalSteps={steps.length}
          isPlaying={playing}
          speed={speed}
          onToggle={() => useAlgorithmDesignStore.getState().togglePlay()}
          onPrev={() => useAlgorithmDesignStore.getState().prev()}
          onNext={() => useAlgorithmDesignStore.getState().next()}
          onSeek={(index) => useAlgorithmDesignStore.getState().seek(index)}
          onReset={() => useAlgorithmDesignStore.getState().resetPlayback()}
          onSpeedChange={(next) => useAlgorithmDesignStore.getState().setSpeed(next)}
        />

        <div className={STAGE_CARD_CLASS}>
          <div className={TELEMETRY_BAR_CLASS}>
            {family === 'dp' ? (
              <>
                <div className={TELEMETRY_ITEM_CLASS}>
                  <span className={TELEMETRY_KEY_CLASS}>{t('telemetry.phase')}</span>
                  <span className={phasePillClass(telemetry.phaseKey ?? 'init')}>
                    {t(`telemetry.phases.${telemetry.phaseKey}`)}
                  </span>
                </div>
                <div className={TELEMETRY_ITEM_WIDE_CLASS}>
                  <span className={TELEMETRY_KEY_CLASS}>{t('telemetry.recurrence')}</span>
                  <code className={`${RECURRENCE_CLASS} ltr-keep`}>{telemetry.recurrence}</code>
                </div>
                <div className={TELEMETRY_ITEM_CLASS}>
                  <span className={TELEMETRY_KEY_CLASS}>{t('telemetry.result')}</span>
                  <span className={`${RESULT_CLASS} ltr-keep`}>{telemetry.result}</span>
                </div>
              </>
            ) : (
              <>
                <span className={TELEMETRY_ALGO_CLASS}>{t(`algos.${algoId}.name`)}</span>
                <div className={TELEMETRY_METRICS_CLASS}>
                  {(telemetry.pairs ?? []).map((item) => (
                    <span key={item.label} className={TELEMETRY_PAIR_CLASS}>
                      <span className={TELEMETRY_KEY_CLASS}>{item.label}:</span>
                      <strong className={`${TELEMETRY_VAL_CLASS} ltr-keep`}>{item.value}</strong>
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className={NARRATION_CLASS} aria-live="polite">
            {stepText(currentStep)}
          </div>

          {family === 'dp' ? (
            <DPMatrixView
              dp={dpState}
              inspectedCell={inspectedCell}
              onInspectCell={(cell: InspectedCell | null) => useAlgorithmDesignStore.getState().setInspectedCell(cell)}
            />
          ) : (
            <>
              {algoId === 'activity-selection' && <IntervalTimelineView greedy={greedyState as Parameters<typeof IntervalTimelineView>[0]['greedy']} />}
              {algoId === 'fractional-knapsack' && <KnapsackFillView greedy={greedyState as Parameters<typeof KnapsackFillView>[0]['greedy']} />}
              {algoId === 'greedy-coin-change' && <CoinChangeView greedy={greedyState as Parameters<typeof CoinChangeView>[0]['greedy']} />}
            </>
          )}
        </div>

        <div className={CODE_DRAWER_CLASS}>
          <button
            type="button"
            className={CODE_TOGGLE_CLASS}
            aria-expanded={codeOpen}
            aria-controls="adx-code-panel"
            onClick={() => useAlgorithmDesignStore.getState().setCodeOpen(!codeOpen)}
          >
            <span className={CODE_TOGGLE_LEFT_CLASS}>
              <Code2 size={16} />
              {codeOpen ? t('controls.hideCode') : t('controls.showCode')}
            </span>
            {codeOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          <div id="adx-code-panel" hidden={!codeOpen}>
            {codeOpen && (
              <CodePanel
                codeByLang={codeByLang}
                activeLine={typeof activeCodeLine === "number" ? activeCodeLine : -1}
                lang={lang}
                tabClassName={CODE_TAB_ACCENT_CLASS}
                setLang={(next) => useAlgorithmDesignStore.getState().setLang(next)}
              />
            )}
          </div>
        </div>

        {family === 'greedy' && (
          <section className={RELATED_STRIP_CLASS} aria-label={t('related.title')}>
            <h2 className={RELATED_TITLE_CLASS}>{t('related.title')}</h2>
            <div className={RELATED_LINKS_CLASS}>
              <Link className={RELATED_LINK_CLASS} to="/courses/data-structure/graphs/dijkstra">
                <div>
                  <strong className={RELATED_LINK_TITLE_CLASS}>{t('related.dijkstra')}</strong>
                  <span className={RELATED_LINK_DESC_CLASS}>{t('related.dijkstraDesc')}</span>
                </div>
                <ArrowUpRight size={15} className="rtl-flip" />
              </Link>
              <Link className={RELATED_LINK_CLASS} to="/compare">
                <div>
                  <strong className={RELATED_LINK_TITLE_CLASS}>{t('related.mstCompare')}</strong>
                  <span className={RELATED_LINK_DESC_CLASS}>{t('related.mstCompareDesc')}</span>
                </div>
                <ArrowUpRight size={15} className="rtl-flip" />
              </Link>
              <Link className={RELATED_LINK_CLASS} to="/courses/information-theory-compression/lossless">
                <div>
                  <strong className={RELATED_LINK_TITLE_CLASS}>{t('related.huffman')}</strong>
                  <span className={RELATED_LINK_DESC_CLASS}>{t('related.huffmanDesc')}</span>
                </div>
                <ArrowUpRight size={15} className="rtl-flip" />
              </Link>
              {algoId === 'greedy-coin-change' && (
                <Link className={RELATED_LINK_CLASS} to={DP_COIN_ROUTE}>
                  <div>
                    <strong className={RELATED_LINK_TITLE_CLASS}>{t('related.dpCoin')}</strong>
                    <span className={RELATED_LINK_DESC_CLASS}>{t('related.dpCoinDesc')}</span>
                  </div>
                  <ArrowUpRight size={15} className="rtl-flip" />
                </Link>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
