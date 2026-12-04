// @ts-check

import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import EChartsPanelCanvas from '@/components/sorting/EChartsPanelCanvas';
import { useT } from '@/hooks/useT';
import { useViewportMode } from '@/hooks/useViewportMode';
import { useVisualizerSearchingStore } from '@/store/useVisualizerSearchingStore';
import {
  mapSearchingStepToEChartsOption,
  resolveSearchingPalette,
} from '@/utils/searchingEchartsMapper';

/**
 * Reads the current `data-theme` attribute from `<html>`.
 *
 * @returns {'light' | 'dark'}
 */
function readDocumentTheme() {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

/**
 * Apache ECharts visualization for the Searching module.
 * Renders the playback frame owned by the searching Zustand store.
 *
 * @returns {import('react').ReactElement}
 */
export default function SearchingVisualizerChart() {
  const t = useT();
  const viewportMode = useViewportMode();
  const [theme, setTheme] = useState(readDocumentTheme);

  const strategyName = useVisualizerSearchingStore((s) => s.strategyName);
  const initialArray = useVisualizerSearchingStore((s) => s.initialArray);
  const speedMs = useVisualizerSearchingStore((s) => s.speedMs);
  const stepIndex = useVisualizerSearchingStore((s) => s.stepIndex);
  const totalSteps = useVisualizerSearchingStore((s) => s.steps.length);
  const activeStep = useVisualizerSearchingStore((s) =>
    s.stepIndex >= 0 && s.steps[s.stepIndex] ? s.steps[s.stepIndex] : null,
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(readDocumentTheme());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  const palette = resolveSearchingPalette(theme);
  const option = mapSearchingStepToEChartsOption(activeStep, {
    initialArray,
    strategyName,
    speedMs,
    theme,
    viewportMode,
  });

  const pointerLegend = strategyName === 'binary-search'
    ? [
        { color: palette.lo, label: 'lo' },
        { color: palette.hi, label: 'hi' },
        { color: palette.mid, label: 'mid' },
      ]
    : strategyName === 'jump-search'
      ? [
          { color: palette.lo, label: 'block start' },
          { color: palette.hi, label: 'block end' },
          { color: palette.scanPtr, label: 'scan ptr' },
        ]
      : [];

  return (
    <Card className="searching-chart-card flex flex-1 flex-col min-h-[280px] sm:min-h-[360px] lg:min-h-[400px] min-w-0">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b pb-3">
        <CardTitle className="text-sm font-medium">{t('searching:canvasAria')}</CardTitle>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline" className="gap-1.5">
            <span className="size-2 rounded-full" style={{ backgroundColor: palette.current }} />
            {t('searching:legend.current')}
          </Badge>
          <Badge variant="outline" className="gap-1.5">
            <span className="size-2 rounded-full" style={{ backgroundColor: palette.found }} />
            {t('searching:legend.found')}
          </Badge>
          <Badge variant="outline" className="gap-1.5">
            <span className="size-2 rounded-full" style={{ backgroundColor: palette.notFound }} />
            {t('searching:legend.notFound')}
          </Badge>
          {pointerLegend.map((pointer) => (
            <Badge key={pointer.label} variant="outline" className="gap-1.5">
              <span className="size-2 rounded-full" style={{ backgroundColor: pointer.color }} />
              ▲ {pointer.label}
            </Badge>
          ))}
          <Badge variant="secondary" className="tabular-nums">
            {stepIndex < 0 ? 0 : stepIndex + 1} / {totalSteps}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col pt-3 min-h-[240px] sm:min-h-[300px]">
        {initialArray.length === 0 ? (
          <div className="searching-empty-state">{t('searching:canvas.emptyState')}</div>
        ) : (
          <EChartsPanelCanvas
            option={option}
            notMerge
            ariaLabel={t('searching:canvasAria')}
            className="h-full min-h-[240px] sm:min-h-[300px] w-full flex-1"
          />
        )}
      </CardContent>
    </Card>
  );
}
