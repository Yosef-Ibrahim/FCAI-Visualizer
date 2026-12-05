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
import { FAMILY_IDS, FAMILY_STRATEGIES } from '../engine/index.js';
import { DEFAULT_ALGO_BY_FAMILY, DP_COIN_ROUTE } from '../routes.js';
import { useAlgorithmDesign } from '../hooks/useAlgorithmDesign.js';
import { useAlgorithmDesignStore } from '../store/algorithmDesignStore.js';
import AlgorithmForm from './AlgorithmForm.jsx';
import DPMatrixView from '../scenes/DPMatrixView.jsx';
import CoinChangeView from '../scenes/CoinChangeView.jsx';
import IntervalTimelineView from '../scenes/IntervalTimelineView.jsx';
import KnapsackFillView from '../scenes/KnapsackFillView.jsx';

/**
 * One workbench for both algorithm-design families. The store owns data and
 * playback; this shell only composes the rail, dock, stage and code drawer.
 *
 * @param {{ family: 'dp' | 'greedy' }} props
 */
export default function AlgorithmDesignShell({ family }) {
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

  const activeCodeLine = currentStep?.codeLines?.[lang] ?? currentStep?.codeLine ?? -1;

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
    <div className="adx-workbench animate-in">
      <aside className="adx-rail" aria-label={t('controls.parameters')}>
        <header className="adx-rail-header">
          <h1>{t('title')}</h1>
          <p>{t('subtitle')}</p>
        </header>

        <section className="adx-section">
          <h2 className="adx-section-label">{t('controls.algorithm')}</h2>
          <div className="adx-algo-list" role="tablist" aria-label={t('controls.algorithm')}>
            {ids.map((id) => {
              const selected = id === algoId;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`adx-algo-btn${selected ? ' is-active' : ''}`}
                  onClick={() => selectAlgo(id)}
                >
                  <span className="adx-algo-btn-title">{t(`algos.${id}.name`)}</span>
                  <span className="adx-algo-btn-desc">{t(`algos.${id}.shortDesc`)}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="adx-section">
          <h2 className="adx-section-label">{t('controls.parameters')}</h2>
          <AlgorithmForm
            algoId={algoId}
            form={form}
            error={error}
            t={t}
            onChange={(field, value) => useAlgorithmDesignStore.getState().setFormField(field, value)}
            onApply={() => useAlgorithmDesignStore.getState().applyForm()}
            onResetDefaults={() => useAlgorithmDesignStore.getState().resetDefaults()}
            onLoadPreset={(preset) => useAlgorithmDesignStore.getState().loadCoinPreset(preset)}
          />
        </section>

        {canJumpTraceback && (
          <Button
            type="button"
            className="adx-traceback-btn"
            onClick={() => useAlgorithmDesignStore.getState().jumpToTraceback()}
          >
            <CornerUpLeft size={14} />
            {t('controls.jumpToTraceback')}
          </Button>
        )}

        <ComplexityPanel complexity={complexity} />
      </aside>

      <main className="adx-stage-pane">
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

        <div className="adx-stage-card">
          <div className="adx-telemetry-bar">
            {family === 'dp' ? (
              <>
                <div className="adx-telemetry-item">
                  <span className="adx-telemetry-key">{t('telemetry.phase')}</span>
                  <span className={`adx-phase-pill adx-phase-pill--${telemetry.phaseKey}`}>
                    {t(`telemetry.phases.${telemetry.phaseKey}`)}
                  </span>
                </div>
                <div className="adx-telemetry-item adx-telemetry-item--recurrence">
                  <span className="adx-telemetry-key">{t('telemetry.recurrence')}</span>
                  <code className="adx-recurrence-code ltr-keep">{telemetry.recurrence}</code>
                </div>
                <div className="adx-telemetry-item">
                  <span className="adx-telemetry-key">{t('telemetry.result')}</span>
                  <span className="adx-result-val ltr-keep">{telemetry.result}</span>
                </div>
              </>
            ) : (
              <>
                <span className="adx-telemetry-algo">{t(`algos.${algoId}.name`)}</span>
                <div className="adx-telemetry-metrics">
                  {(telemetry.pairs ?? []).map((item) => (
                    <span key={item.label} className="adx-telemetry-pair">
                      <span className="adx-telemetry-key">{item.label}:</span>
                      <strong className="adx-telemetry-val ltr-keep">{item.value}</strong>
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="adx-narration" aria-live="polite">
            {stepText(currentStep)}
          </div>

          {family === 'dp' ? (
            <DPMatrixView
              dp={dpState}
              inspectedCell={inspectedCell}
              onInspectCell={(cell) => useAlgorithmDesignStore.getState().setInspectedCell(cell)}
            />
          ) : (
            <>
              {algoId === 'activity-selection' && <IntervalTimelineView greedy={greedyState} />}
              {algoId === 'fractional-knapsack' && <KnapsackFillView greedy={greedyState} />}
              {algoId === 'greedy-coin-change' && <CoinChangeView greedy={greedyState} />}
            </>
          )}
        </div>

        <div className="adx-code-drawer">
          <button
            type="button"
            className="adx-code-toggle"
            aria-expanded={codeOpen}
            aria-controls="adx-code-panel"
            onClick={() => useAlgorithmDesignStore.getState().setCodeOpen(!codeOpen)}
          >
            <span className="adx-code-toggle-left">
              <Code2 size={16} />
              {codeOpen ? t('controls.hideCode') : t('controls.showCode')}
            </span>
            {codeOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          <div id="adx-code-panel" className="adx-code-panel-wrap" hidden={!codeOpen}>
            {codeOpen && (
              <CodePanel
                codeByLang={codeByLang}
                activeLine={activeCodeLine}
                lang={lang}
                setLang={(next) => useAlgorithmDesignStore.getState().setLang(next)}
              />
            )}
          </div>
        </div>

        {family === 'greedy' && (
          <section className="adx-related-strip" aria-label={t('related.title')}>
            <h2 className="adx-related-title">{t('related.title')}</h2>
            <div className="adx-related-links">
              <Link className="adx-related-link" to="/courses/data-structure/graphs/dijkstra">
                <div>
                  <strong>{t('related.dijkstra')}</strong>
                  <span>{t('related.dijkstraDesc')}</span>
                </div>
                <ArrowUpRight size={15} className="rtl-flip" />
              </Link>
              <Link className="adx-related-link" to="/compare">
                <div>
                  <strong>{t('related.mstCompare')}</strong>
                  <span>{t('related.mstCompareDesc')}</span>
                </div>
                <ArrowUpRight size={15} className="rtl-flip" />
              </Link>
              <Link className="adx-related-link" to="/courses/information-theory-compression/lossless">
                <div>
                  <strong>{t('related.huffman')}</strong>
                  <span>{t('related.huffmanDesc')}</span>
                </div>
                <ArrowUpRight size={15} className="rtl-flip" />
              </Link>
              {algoId === 'greedy-coin-change' && (
                <Link className="adx-related-link" to={DP_COIN_ROUTE}>
                  <div>
                    <strong>{t('related.dpCoin')}</strong>
                    <span>{t('related.dpCoinDesc')}</span>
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
